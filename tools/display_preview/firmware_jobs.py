"""Finite, single-flight local firmware builds with verified download artifacts."""
# SPDX-License-Identifier: GPL-3.0-or-later
from datetime import datetime, timezone
import json
import os
from pathlib import Path
import re
import shutil
import signal
import subprocess
import sys
import threading

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'tools'))
from firmware_configuration import validate, identifier, prepare
from firmware_inputs import source_records, sha
from uf2 import FLASH_END, image_end

OUTPUT = ROOT / 'build/firmware-configurations'


def files(keyboard):
    """What a verified build offers, named by its size: flan42-left.uf2, ..."""
    return {f'{keyboard}-left.uf2', f'{keyboard}-right.uf2', f'{keyboard}-firmware.zip', 'configuration.json', 'verification.json'}


STAGES = {'queued': 'Preparando', 'left': 'Compilando la izquierda', 'right': 'Compilando la derecha',
          'checking': 'Verificando ambos UF2', 'preview': 'Compilando la previsualización',
          'verifying': 'Comprobando píxeles y recursos', 'ready': 'Firmware verificado',
          'failed': 'La compilación no terminó', 'interrupted': 'La compilación se interrumpió'}


KEEP = 16


class BusyError(ValueError):
    pass


class TooLarge(RuntimeError):
    pass


def make_room(job_id):
    """Keep the newest builds complete. Older ones keep what was delivered (export/, the
    configuration, receipts and log) and lose only the compiler's working trees."""
    def used(path):
        status = path / 'status.json'
        return (status if status.exists() else path).stat().st_mtime
    others = sorted((p for p in OUTPUT.glob('[0-9a-f]' * 64) if p.name != job_id), key=used, reverse=True)
    for old in others[KEEP - 1:]:
        for name in ('firmware', 'preview', 'attestation'):
            shutil.rmtree(old / name, ignore_errors=True)


def root_for(job_id):
    if not isinstance(job_id, str) or not re.fullmatch(r'[0-9a-f]{64}', job_id):
        raise ValueError('Invalid build ID')
    return OUTPUT / job_id


def verified_files(job_id):
    root = root_for(job_id)
    manifest = json.loads((root / 'download-manifest.json').read_text())
    config = validate(manifest['configuration'])
    if manifest['id'] != job_id or identifier(config) != job_id or set(manifest['files']) != files(config['keyboard']):
        raise ValueError('Stale build')
    for name, digest in manifest['files'].items():
        if sha(root / 'export' / name) != digest:
            raise ValueError('Artifact changed')
    report = json.loads((root / 'export/verification.json').read_text())
    if report.get('pass') is not True or report['configuration'] != config or report['id'] != job_id:
        raise ValueError('Unverified build')
    for side in ('left', 'right'):
        build = root / 'firmware' / side
        attested = json.loads((build / 'build-attestation.json').read_text())
        if attested['inputs']['sources'] != source_records('configured') or attested['inputs']['configuration'] != config:
            raise ValueError('Stale inputs')
        if not attested.get('inputs_unchanged_after_build') or attested.get('profile') != 'configured' or attested['variant'] != side:
            raise ValueError('Invalid attestation')
        for name, digest in attested['outputs'].items():
            if name not in ('zmk.uf2', 'zmk.elf', 'zephyr.dts', '.config') or sha(build / 'zephyr' / name) != digest:
                raise ValueError('Build output changed')
        if manifest['files'][f'{config["keyboard"]}-{side}.uf2'] != attested['outputs']['zmk.uf2']:
            raise ValueError('Download differs from build')
    return manifest


class BuildJobs:
    def __init__(self):
        self.lock = threading.RLock()
        self.active = None
        self.process = None
        self.thread = None
        self.closed = False

    @staticmethod
    def availability():
        names = ('FLAN36_ZMK_WORKSPACE', 'CROSS_COMPILE', 'FLAN36_WEST')
        ready = all(os.environ.get(name) for name in names)
        if ready:
            ready = all(Path(p).exists() for p in (os.environ['FLAN36_ZMK_WORKSPACE'] + '/app',
                       os.environ['CROSS_COMPILE'] + 'gcc', os.environ['FLAN36_WEST']))
        return {'available': ready, 'message': 'Compilación local disponible' if ready else 'El servidor necesita el entorno local de compilación'}

    @staticmethod
    def save(root, data):
        data['updated_at'] = datetime.now(timezone.utc).isoformat()
        temp = root / 'status.tmp'
        temp.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n')
        temp.replace(root / 'status.json')

    def status(self, job_id):
        with self.lock:
            data = json.loads((root_for(job_id) / 'status.json').read_text())
            if data['stage'] == 'ready':
                try:
                    manifest = verified_files(job_id)
                    data['downloads'] = {name: f'/api/firmware-build/{job_id}/{name}' for name in manifest['files']}
                    report = json.loads((root_for(job_id) / 'export/verification.json').read_text())
                    data['resources'] = {side: row['resources'] for side, row in report['halves'].items()}
                except (OSError, ValueError, KeyError):
                    data.update(stage='failed', message='Los archivos o las fuentes cambiaron. Genera de nuevo.')
            elif data['stage'] not in ('failed', 'interrupted') and job_id != self.active:
                data.update(stage='interrupted', message=STAGES['interrupted'])
            return data

    def submit(self, configuration):
        config = validate(configuration)
        job_id = identifier(config)
        with self.lock:
            if self.closed:
                raise BusyError('El servidor se está cerrando')
            if not self.availability()['available']:
                raise BusyError(self.availability()['message'])
            if self.active == job_id:
                return self.status(job_id)
            if self.active:
                raise BusyError('Hay otra compilación en curso. Espera a que termine.')
            target = root_for(job_id)
            if (target / 'status.json').exists():
                status = self.status(job_id)
                if status['stage'] == 'ready':
                    os.utime(target / 'status.json')  # reuse counts as use when making room
                    return status
            if (target / 'download-manifest.json').exists():
                try:
                    verified_files(job_id)
                    self.save(target, {'id':job_id,'configuration':config,'stage':'ready','message':STAGES['ready']})
                    return self.status(job_id)
                except (OSError,ValueError,KeyError,AssertionError):
                    pass
            make_room(job_id)
            if shutil.disk_usage(ROOT).free < 1024**3:
                raise BusyError('Falta espacio local para compilar')
            target = prepare(config)
            self.active = job_id
            self.save(target, {'id': job_id, 'configuration': config, 'stage': 'queued', 'message': STAGES['queued']})
            self.thread = threading.Thread(target=self.build, args=(job_id, config), daemon=True)
            self.thread.start()
            return self.status(job_id)

    def build(self, job_id, config):
        root = root_for(job_id)
        env = dict(os.environ, FLAN36_CONFIGURATION=str(root / 'configuration.json'), FLAN36_DISPLAY_PROFILE='configured')
        py = sys.executable
        ws = env['FLAN36_ZMK_WORKSPACE']
        commands = [('left', ['sh', str(ROOT / 'tools/build_firmware.sh'), 'left']),
                    ('right', ['sh', str(ROOT / 'tools/build_firmware.sh'), 'right']),
                    ('checking', [py, str(ROOT / 'tools/check_firmware.py'), '--profile', 'configured', '--zephyr', ws + '/zephyr']),
                    ('preview', [py, str(ROOT / 'tools/display_preview/build.py'), '--profile', 'configured', '--workspace', ws]),
                    ('verifying', [py, str(ROOT / 'tools/display_preview/verify_configuration.py'), '--configuration', env['FLAN36_CONFIGURATION'], '--nm', env['CROSS_COMPILE'] + 'nm'])]
        data = {'id': job_id, 'configuration': config}
        try:
            with (root / 'build.log').open('w') as log:
                for stage, command in commands:
                    with self.lock:
                        if self.closed:
                            raise RuntimeError('Interrupted')
                        if identifier(config) != job_id:
                            raise RuntimeError('Inputs changed')
                        self.save(root, dict(data, stage=stage, message=STAGES[stage]))
                        self.process = subprocess.Popen(command, cwd=ROOT, env=env, stdin=subprocess.DEVNULL,
                                                        stdout=log, stderr=log, start_new_session=True)
                        process = self.process
                    try:
                        code = process.wait(timeout=1800)
                    except subprocess.TimeoutExpired:
                        self.stop(process)
                        raise RuntimeError('Build timeout')
                    if code:
                        raise RuntimeError('Build failed')
                    if stage in ('left', 'right') and image_end((root / 'firmware' / stage / 'zephyr/zmk.uf2').read_bytes()) > FLASH_END:
                        raise TooLarge('El firmware ocupa más de lo que admite el controlador.')
                    with self.lock:
                        self.process = None
                verified_files(job_id)
                with self.lock:
                    self.save(root, dict(data, stage='ready', message=STAGES['ready']))
        except Exception as error:
            with (root / 'build.log').open('a') as log:
                log.write('\nValidation: ' + str(error) + '\n')
            with self.lock:
                stage = 'interrupted' if self.closed else 'failed'
                self.save(root, dict(data, stage=stage, message=str(error) if isinstance(error, TooLarge) else STAGES[stage] + '. Puedes volver a generar.'))
        finally:
            with self.lock:
                self.process = None
                self.active = None

    @staticmethod
    def stop(process):
        if process.poll() is None:
            try:
                os.killpg(process.pid, signal.SIGTERM)
            except ProcessLookupError:
                pass
            try:
                process.wait(timeout=10)
            except subprocess.TimeoutExpired:
                os.killpg(process.pid, signal.SIGKILL)
                process.wait()

    def close(self):
        with self.lock:
            self.closed = True
            process, thread = self.process, self.thread
        if process:
            self.stop(process)
        if thread:
            thread.join(timeout=15)

    def download(self, job_id, name):
        status = self.status(job_id)
        if status['stage'] != 'ready' or name not in files(status['configuration']['keyboard']):
            raise ValueError('Download unavailable')
        path = root_for(job_id) / 'export' / name
        return path.read_bytes()
