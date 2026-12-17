"""Bounded native LVGL workers: independent scene state, batched transport."""
from collections import OrderedDict
import base64
import json
import os
from pathlib import Path
import re
import select
import subprocess
import sys
import threading
import time

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'tools'))
from firmware_configuration import AVAILABLE

BUILD = ROOT / 'build/display-preview'
# Designs whose halves keep one scene or one match between them, over the radio.
SHARED = {i for i in AVAILABLE if i == 9 or 19 <= i <= 31}


class Workers:
    MAX_SESSIONS = 4
    MAX_PAIRS = 38

    def __init__(self):
        self.sessions = OrderedDict()
        self.lock = threading.Lock()

    @staticmethod
    def stop(pair):
        for process in pair.values():
            if process.poll() is None:
                process.terminate()
            try:
                process.wait(timeout=2)
            except subprocess.TimeoutExpired:
                process.kill()
                process.wait()
            process.stdin.close()
            process.stdout.close()

    def close(self):
        with self.lock:
            for pairs in self.sessions.values():
                for pair in pairs.values():
                    self.stop(pair)
            self.sessions.clear()

    def discard(self, session):
        for pair in self.sessions.pop(session, {}).values():
            self.stop(pair)

    @staticmethod
    def exchange(process, command, deadline, frame=False):
        """One bounded request/response; binary frames never enter the line parser."""
        data = (command + '\n').encode()
        if len(data) > 4096:
            raise RuntimeError('Renderer command too long')
        if not select.select([], [process.stdin], [], max(0, deadline - time.monotonic()))[1]:
            raise RuntimeError('Renderer write timeout')
        if os.write(process.stdin.fileno(), data) != len(data):
            raise RuntimeError('Incomplete renderer command')
        packet = bytearray()
        expected = 1360 if frame else 0
        while b'\n' not in packet:
            if not select.select([process.stdout], [], [], max(0, deadline - time.monotonic()))[0]:
                raise RuntimeError('Renderer timeout')
            chunk = os.read(process.stdout.fileno(), 4097 + expected - len(packet))
            if not chunk:
                raise RuntimeError('Renderer exited')
            packet.extend(chunk)
            if (packet.find(b'\n') if b'\n' in packet else len(packet)) > 4096:
                raise RuntimeError('Renderer header too long')
        header, body = packet.split(b'\n', 1)
        if len(body) > expected:
            raise RuntimeError('Unexpected renderer bytes')
        while len(body) < expected:
            if not select.select([process.stdout], [], [], max(0, deadline - time.monotonic()))[0]:
                raise RuntimeError('Renderer frame timeout')
            chunk = os.read(process.stdout.fileno(), expected - len(body))
            if not chunk:
                raise RuntimeError('Renderer exited during frame')
            body.extend(chunk)
        value = json.loads(header)
        if not frame:
            return value
        if not isinstance(value, dict):
            raise RuntimeError('Invalid renderer metrics')
        return {'frame': base64.b64encode(body).decode(), 'metrics': value}

    @classmethod
    def pump(cls, pair, commands, deadline):
        """Carry C's packets between independent processes; JS/Python own no scene state."""
        left_now, right_now = commands['left'][13], commands['right'][13]
        for _ in range(16):
            wire = cls.exchange(pair['left'], f'P {left_now}', deadline)
            if wire is None:
                break
            if (type(wire) is not list or len(wire) != 3 or
                    any(type(n) is not int or not 0 <= n <= limit
                        for n, limit in zip(wire, (0xffffffff, 0xffffffff, 255)))):
                raise RuntimeError('Invalid renderer wire')
            accepted = cls.exchange(pair['right'], f'R {right_now} ' + ' '.join(map(str, wire)), deadline)
            if type(accepted) is not bool:
                raise RuntimeError('Invalid renderer receive result')
            committed = cls.exchange(pair['left'], f'C {left_now} {int(accepted)}', deadline)
            if type(committed) is not bool or (accepted and not committed):
                raise RuntimeError('Invalid renderer commit result')
            if not accepted:
                break

    def render(self, data, integer):
        session = data['session']
        if not isinstance(session, str) or not re.fullmatch(r'[a-zA-Z0-9-]{1,64}', session):
            raise ValueError('Invalid session')
        if data.get('release') is True:
            with self.lock:
                self.discard(session)
            return {}
        designs = data.get('designs')
        if designs is not None:
            if type(designs) is not list or not 1 <= len(designs) <= len(AVAILABLE):
                raise ValueError('Expected 1–%d designs' % len(AVAILABLE))
            designs = [integer(i, 0, 32) for i in designs]
            if not set(designs) <= set(AVAILABLE):
                raise ValueError('No such design')
            if len(set(designs)) != len(designs):
                raise ValueError('Repeated design')
        slots = designs if designs is not None else ['pair']
        commands = {}
        for side in ('left', 'right'):
            state = data[side]
            values = [integer(state[name], low, high) for name, low, high in (
                ('battery', 0, 100), ('usb', 0, 1), ('ble', 0, 1), ('profile', 0, 4),
                ('bonded', 0, 31), ('connected', 0, 31), ('layer', 0, 5), ('link', 0, 1),
                ('wpm', 0, 255), ('dark', 0, 1), ('active', 0, 1), ('keys', 0, 0xffffffff),
                ('paw', 0, 1), ('now', 0, 0xffffffff))]
            values.append(integer(state.get('design', 0 if side == 'left' else 10), 0, 32))
            values.append(integer(state.get('modifiers', 0), 0, 255))
            values.append(integer(state.get('keymap', 0), 0, 1))
            values.append(integer(state.get('millivolts', 0), 0, 6000))
            # What the left half tells the right (firmware/display/duo.h) and each half's key heat.
            for name, high, absent in (('shared', 2, 0), ('syncMs', 0xffffffff, 0), ('handLeft', 1023, 0), ('handRight', 1023, 0),
                                       ('syncLayer', 5, 0), ('toss', 7, 0), ('clock', 0xffffffff, 0), ('heat0', 0xffffffff, 0),
                                       ('heat1', 0xffffffff, 0), ('heat2', 255, 0), ('lastKey', 255, 255), ('life', 15, 0), ('cell', 2, 0),
                                       *((f'names{i}', 0xffffffff, 0) for i in range(10)), ('header', 0x3ffff, 0), ('band', 0xffffff, 0),
                                       ('peerHeat0', 0x7ffffff, 0), ('peerHeat1', 0x7ffffff, 0)):
                values.append(integer(state.get(name, absent), 0, high))
            commands[side] = values
        with self.lock:
            # An entire session is evicted together, never individual live scenes.
            while (len(self.sessions) + int(session not in self.sessions) > self.MAX_SESSIONS or
                   sum(len(p) for key, p in self.sessions.items() if key != session) + len(slots) > self.MAX_PAIRS):
                self.discard(next(key for key in self.sessions if key != session))
            if session not in self.sessions:
                self.sessions[session] = {}
            pairs = self.sessions[session]
            for slot in list(pairs):
                if slot not in slots:
                    self.stop(pairs.pop(slot))
            for slot in slots:
                if slot in pairs:
                    continue
                pair = pairs[slot] = {}
                try:
                    for side in ('left', 'right'):
                        pair[side] = subprocess.Popen([str(BUILD / ('companions-' + side) / 'preview')],
                            stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, bufsize=0)
                except OSError:
                    self.discard(session)
                    raise RuntimeError('Missing shared C build')
            self.sessions.move_to_end(session)
            result = {}
            try:
                for slot in slots:
                    result[slot] = {}
                    prepared = {}
                    for side in ('left', 'right'):
                        values = commands[side].copy()
                        other = commands['right' if side == 'left' else 'left'][14]
                        if designs is not None:
                            values[14] = slot
                        # Keep existing batch/solo semantics; only a matched pair shares models.
                        beside = slot if designs is not None and data.get('together') else other
                        left, right = (values[14], beside) if side == 'left' else (beside, values[14])
                        if values[18]:
                            values[18] = 2 if values[7] and left == right else 1
                            values[22] |= beside << 8  # Other design in the local preview, as in flan_link.
                            values[29] = values[29] & 12 | (1 if left == 5 else 0) | (2 if right == 5 else 0)
                        prepared[side] = values
                    pair = pairs[slot]
                    deadline = time.monotonic() + 5
                    for side in ('left', 'right'):
                        result[slot][side] = self.exchange(pair[side], ' '.join(map(str, prepared[side])), deadline, frame=True)
                    native_pair = (prepared['left'][14] == prepared['right'][14] and
                                   prepared['left'][14] in SHARED and
                                   prepared['left'][18] == prepared['right'][18] == 2)
                    if native_pair:
                        self.pump(pair, prepared, deadline)
                        # Reuse the exact timestamp/input: the C runtime marks imports dirty and
                        # rerasterizes without advancing the world twice.
                        for side in ('left', 'right'):
                            result[slot][side] = self.exchange(pair[side], ' '.join(map(str, prepared[side])), deadline, frame=True)
            except (OSError, RuntimeError, ValueError):
                self.discard(session)
                raise RuntimeError('Shared C renderer failed')
            return {'designs': result} if designs is not None else result['pair']
