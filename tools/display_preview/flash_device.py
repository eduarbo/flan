"""Bounded UF2 delivery to a mounted nice!nano, never a caller-supplied path.

The copy has no read-back: a UF2 drive stores nothing. What can be observed is how it ends.
The bootloader restarts on its own once it holds the whole file, and only then, so its drive
leaving is the sign of a complete copy; the left half then shows up over USB as the keyboard.

It counts the blocks of every file it gets until it restarts (write_block, ghostfat.c 0.5.0): after a
copy that did not end, a file of another size sets the total to 0xffffffff and no copy can end. So a
drive that is still there after a copy takes no other until its controller is reset.
"""
# SPDX-License-Identifier: GPL-3.0-or-later
import hashlib
import hmac
import json
import os
from pathlib import Path
import plistlib
import re
import secrets
import stat
import subprocess
import threading
import time

from firmware_jobs import OUTPUT, verified_files, root_for
from uf2 import FLASH_END, drive_end, image_end

# The Board-ID in INFO_UF2.TXT of the nice!nano v2's own bootloader, read from a real controller
# (UF2 Bootloader 0.5.0). The firmware is built for nice_nano_v2: no other board is accepted.
BOARD = 'nRF52840-nicenano-v2'
CHUNK = 16384
# How long the controller is given to leave its bootloader and, on the left half, to come up over USB.
SETTLE_S = 8
RESET = 'Pulsa dos veces seguidas el reset de esta mitad antes de volver a copiar.'


def mounted_usb(path):
    if not os.path.ismount(path):
        return None
    result = subprocess.run(['/usr/sbin/diskutil','info','-plist',str(path)],capture_output=True,timeout=3,check=True)
    info = plistlib.loads(result.stdout)
    if info.get('Internal') is not False or info.get('BusProtocol') != 'USB' or not info.get('Writable') or info.get('FilesystemType') != 'msdos':
        return None
    return info['DeviceIdentifier']


def usb_devices():
    """Attached USB devices as macOS names them, each with its port: 'Flan36@00120000'."""
    result = subprocess.run(['/usr/sbin/ioreg','-p','IOUSB','-w0'],capture_output=True,timeout=3,check=True,text=True)
    return set(re.findall(r'\+-o (.+?@[0-9a-fA-F]+) ',result.stdout))


def usb_session(disk):
    """What macOS numbers each time a device appears: of the one that holds this disk, None if unknown."""
    result = subprocess.run(['/usr/sbin/ioreg','-a','-r','-l','-w0','-c','IOUSBHostDevice'],capture_output=True,timeout=3,check=True)
    def find(node, session):
        session = node.get('sessionID', session)
        if node.get('BSD Name')==disk: return session
        return next((s for s in (find(child,session) for child in node.get('IORegistryEntryChildren',[])) if s), None)
    return next((s for s in (find(node,None) for node in plistlib.loads(result.stdout or plistlib.dumps([]))) if s), None)


class Flasher:
    def __init__(self, volumes=Path('/Volumes'), probe=mounted_usb, verify=verified_files, build_root=root_for, usb=usb_devices, settle_s=SETTLE_S, session=usb_session, spent=OUTPUT/'boot-session.json'):
        self.volumes, self.probe, self.verify, self.build_root = volumes, probe, verify, build_root
        self.usb, self.settle_s, self.session, self.spent = usb, settle_s, session, spent
        self.token = secrets.token_urlsafe(32)
        self.pending = {}
        self.lock = threading.Lock()

    def _inspect(self, path):
        if path.is_symlink() or not path.is_dir() or path.parent != self.volumes:
            return None
        disk = self.probe(path)
        if not disk:
            return None
        directory = os.open(path,os.O_RDONLY|os.O_DIRECTORY|os.O_NOFOLLOW)
        try:
            fd = os.open('INFO_UF2.TXT',os.O_RDONLY|os.O_NOFOLLOW,dir_fd=directory)
            try:
                if not stat.S_ISREG(os.fstat(fd).st_mode): return None
                raw = os.read(fd,4097)
            finally: os.close(fd)
            if len(raw)>4096: return None
            info = raw.decode('utf8')
            fields = dict(line.split(':',1) for line in info.splitlines() if ':' in line)
            board = fields.get('Board-ID','').strip()
            # Another UF2 bootloader: never a target, but the page can say why it is ignored.
            if board != BOARD: return {'id':None,'name':path.name,'board':re.sub(r'[^A-Za-z0-9._ -]','',board)[:40]}
            st = os.fstat(directory)
            session = self.session(disk)
            fingerprint = json.dumps([path.name,disk,session,st.st_dev,st.st_ino,hashlib.sha256(raw).hexdigest()])
            identity = hmac.new(self.token.encode(),fingerprint.encode(),'sha256').hexdigest()
            try: end = drive_end(os.stat('CURRENT.UF2',dir_fd=directory,follow_symlinks=False).st_size)
            except FileNotFoundError: end = FLASH_END
            return {'id':identity,'name':path.name,'board':BOARD,'path':path,'dev':st.st_dev,'ino':st.st_ino,'end':end,
                    'session':session,'reset':bool(session) and session==self.spent_session()}
        finally: os.close(directory)

    def _scan(self):
        result=[]
        if not self.volumes.is_dir(): return result
        for path in self.volumes.iterdir():
            try:
                d=self._inspect(path)
                if d: result.append(d)
            except (OSError,ValueError,UnicodeError,subprocess.SubprocessError):
                continue
        return result

    def spent_session(self):
        """The boot session of the last copy that did not end: kept in a file, as the service can restart."""
        try: return json.loads(self.spent.read_text())['session']
        except (OSError,ValueError,KeyError,TypeError): return None

    def devices(self):
        return [d for d in self._scan() if d['id']]

    def status(self):
        found=self._scan()
        return {'available':os.uname().sysname=='Darwin','token':self.token,
                'devices':[{k:d[k] for k in ('id','name','board','reset')} for d in found if d['id']],
                'unsupported':[{k:d[k] for k in ('name','board')} for d in found if not d['id']]}

    def attached(self):
        try: return self.usb()
        except (OSError,ValueError,subprocess.SubprocessError): return set()

    def keyboard_name(self, build):
        try: return json.loads((self.build_root(build)/'configuration.json').read_text())['settings']['name']
        except (OSError,ValueError,KeyError,TypeError): return 'Flan36'

    @staticmethod
    def uf2_name(manifest, side):
        """The verified file of one half, named by the build's size (flan42-left.uf2)."""
        return f'{manifest.get("configuration",{}).get("keyboard","flan36")}-{side}.uf2'

    def settle(self, device, side, name, before):
        """What the controller did after the copy: (its drive left, the keyboard came up over USB).

        Only the left half is a USB keyboard; for the right the second value is None."""
        deadline=time.monotonic()+self.settle_s; gone=False; started=None if side=='right' else False
        while True:
            gone=gone or all(d['id']!=device['id'] for d in self.devices())
            if gone and side=='left': started=any(entry.rsplit('@',1)[0]==name for entry in self.attached()-before)
            if (gone and started is not False) or time.monotonic()>=deadline: return gone, started
            time.sleep(.25)

    def authorize(self, token):
        if not isinstance(token,str) or not secrets.compare_digest(token,self.token):
            raise PermissionError('Vuelve a abrir el instalador local.')

    def prepare(self, data):
        if type(data) is not dict or set(data)!={'build','side','device'} or data['side'] not in ('left','right'):
            raise ValueError('Selecciona la mitad que conectaste.')
        manifest=self.verify(data['build'])
        devices=self.devices()
        if len(devices)!=1 or devices[0]['id']!=data['device']:
            raise ValueError('Conecta solo un nice!nano en modo de arranque y vuelve a detectar.')
        if devices[0]['reset']: raise ValueError(RESET)
        name=self.uf2_name(manifest,data['side']); digest=manifest['files'][name]
        # The bootloader writes what fits and waits for the rest for ever: the half would lose the
        # firmware it has and not get this one.
        if image_end((self.build_root(data['build'])/'export'/name).read_bytes())>devices[0]['end']:
            raise ValueError('El firmware ocupa más de lo que admite el controlador.')
        ticket=secrets.token_urlsafe(24)
        with self.lock:
            self.pending={ticket:{**data,'expires':time.monotonic()+90,'sha256':digest}}
        return {'ticket':ticket,'side':data['side'],'sha256':digest}

    def write(self,data):
        if type(data) is not dict or set(data)!={'ticket'}:
            raise ValueError('Solicitud de instalación no válida.')
        # One writer, one-use intent, no automatic retry after an ambiguous result.
        with self.lock:
            intent=self.pending.pop(data['ticket'],None)
            if not intent or intent['expires']<time.monotonic():
                raise ValueError('La preparación caducó. Detecta el controlador de nuevo.')
            manifest=self.verify(intent['build']); name=self.uf2_name(manifest,intent['side'])
            if manifest['files'][name]!=intent['sha256']: raise ValueError('El firmware cambió. Genera de nuevo.')
            payload=(self.build_root(intent['build'])/'export'/name).read_bytes()
            if hashlib.sha256(payload).hexdigest()!=intent['sha256']: raise ValueError('El archivo cambió.')
            devices=self.devices()
            if len(devices)!=1 or devices[0]['id']!=intent['device']: raise ValueError('El controlador cambió o se desconectó.')
            if devices[0]['reset']: raise ValueError(RESET)
            device=devices[0]; directory=os.open(device['path'],os.O_RDONLY|os.O_DIRECTORY|os.O_NOFOLLOW)
            sent=0; acknowledged=True; before=self.attached()
            try:
                st=os.fstat(directory)
                if (st.st_dev,st.st_ino)!=(device['dev'],device['ino']): raise ValueError('La unidad cambió.')
                # Unique destination: never follow or overwrite an existing file.
                filename='FLAN-'+secrets.token_hex(4).upper()+'.UF2'
                fd=os.open(filename,os.O_WRONLY|os.O_CREAT|os.O_EXCL|os.O_NOFOLLOW,0o600,dir_fd=directory)
                try:
                    while sent<len(payload):
                        count=os.write(fd,payload[sent:sent+CHUNK])
                        if not count: raise OSError('Incomplete write')
                        sent+=count
                    os.fsync(fd)
                except OSError: acknowledged=False
                finally:
                    try: os.close(fd)
                    except OSError: acknowledged=False
            finally: os.close(directory)
            complete=sent==len(payload)
            # The controller restarts the moment it holds the last block, often before macOS has
            # finished the call that carried it. An error there, with the drive gone, is how a
            # complete copy usually ends; an error any earlier means the file did not arrive.
            tail=not complete and len(payload)-sent<=CHUNK
            gone,started=self.settle(device,intent['side'],self.keyboard_name(intent['build']),before) if complete or tail else (all(d['id']!=device['id'] for d in self.devices()),None)
            stage='installed' if (complete or tail) and gone else 'unconfirmed' if complete else 'interrupted'
            receipt={'build':intent['build'],'side':intent['side'],'sha256':intent['sha256'],
                     'bytes_sent':sent,'bytes_expected':len(payload),'acknowledged':acknowledged and complete,
                     'stage':stage,'drive_gone':gone,'started':started,
                     'message':{'installed':'El controlador recibió el firmware y se reinició.',
                                'unconfirmed':'La copia terminó, pero el controlador sigue en modo de arranque.',
                                'interrupted':'La copia se interrumpió antes de terminar.'}[stage],
                     'physical_acceptance':False}
            if stage!='installed' and sent and device['session']: self.spent.write_text(json.dumps({'session':device['session']})+'\n')
            out=self.build_root(intent['build'])/'installation';out.mkdir(exist_ok=True)
            (out/(str(time.time_ns())+'.json')).write_text(json.dumps(receipt,indent=2)+'\n')
            return receipt
