"""Exercise device delivery in isolated fake volumes; never touches /Volumes."""
# SPDX-License-Identifier: GPL-3.0-or-later
import hashlib
import json
import os
from pathlib import Path
import struct
import tempfile
import unittest
from unittest.mock import patch
from flash_device import Flasher
from uf2 import FLASH_END, image_end


def uf2(blocks,start=0x26000):
    """A file of that many blocks, as the build writes them."""
    return b''.join(struct.pack('<8I',0x0A324655,0x9E5D5157,0x2000,start+i*256,256,i,blocks,0xADA52840)+bytes([i%251])*476+struct.pack('<I',0x0AB16F30) for i in range(blocks))


class Delivery(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory();self.addCleanup(self.temp.cleanup)
        self.root=Path(self.temp.name);self.volumes=self.root/'volumes';self.volumes.mkdir()
        self.target=self.volumes/'NICENANO';self.target.mkdir()
        # INFO_UF2.TXT as a real nice!nano v2 serves it.
        (self.target/'INFO_UF2.TXT').write_text('UF2 Bootloader 0.5.0 lib/nrfx (v2.0.0) lib/tinyusb (0.9.0-22-g7cdeed54) lib/uf2 (heads/master)\n'
            'Model: nice!nano\nBoard-ID: nRF52840-nicenano-v2\nSoftDevice: S140 version 6.1.1\nDate: Apr  7 2021\n')
        self.build=self.root/'build';(self.build/'export').mkdir(parents=True)
        self.payload=uf2(39)
        for side in ('left','right'):(self.build/'export'/f'flan36-{side}.uf2').write_bytes(self.payload)
        self.manifest={'files':{f'flan36-{s}.uf2':hashlib.sha256(self.payload).hexdigest() for s in ('left','right')}}
        # What macOS lists on USB: the bootloader before the copy, whatever a test puts there after.
        self.usb={'nice!nano@00120000'};self.session=46742665830201
        self.f=Flasher(self.volumes,lambda p:'disk-test',lambda ident:self.manifest,lambda ident:self.build,usb=lambda:set(self.usb),settle_s=0,
            session=lambda disk:self.session,spent=self.root/'boot-session.json')
    def prepare(self,side='right'):
        return self.f.prepare({'build':'a'*64,'side':side,'device':self.f.status()['devices'][0]['id']})
    def restart(self,name=None):
        """The controller leaves its bootloader: the drive goes away and, for a name, the keyboard appears."""
        self.target.rename(self.root/'gone');self.usb={name+'@00120000'} if name else set()
    def deliver(self,blocks,current=None):
        """Prepares a right half of that size for a drive whose CURRENT.UF2 is that long."""
        self.payload=uf2(blocks);(self.build/'export/flan36-right.uf2').write_bytes(self.payload)
        self.manifest['files']['flan36-right.uf2']=hashlib.sha256(self.payload).hexdigest()
        if current:
            with (self.target/'CURRENT.UF2').open('wb') as f:f.truncate(current)
        return self.prepare()
    def test_firmware_larger_than_the_bootloader_writes_never_starts(self):
        # 2026-12-17: 2,319 blocks on a real controller. It wrote the 2,160 below 0xAD000 and waited.
        for current in (None,1409024):
            with self.assertRaisesRegex(ValueError,'ocupa más'):self.deliver(2319,current)
            with self.assertRaisesRegex(ValueError,'ocupa más'):self.deliver(2161,current)
            self.assertTrue(self.deliver(2160,current)['ticket'])
        self.assertEqual(image_end(uf2(2160)),FLASH_END)
        self.assertFalse(list(self.target.glob('FLAN-*.UF2')));self.assertFalse((self.build/'installation').exists())
        # A newer bootloader that writes further says so with a longer CURRENT.UF2.
        self.assertTrue(self.deliver(2319,(0xED000-0x1000)//256*512)['ticket'])
    def test_copy_one_use_and_truthful_receipt(self):
        # The file arrives whole but the drive stays: the bootloader did not take it, and nothing claims otherwise.
        self.f.authorize(self.f.token);p=self.prepare();r=self.f.write({'ticket':p['ticket']})
        self.assertEqual((r['stage'],r['drive_gone'],r['started'],r['acknowledged']),('unconfirmed',False,None,True));self.assertFalse(r['physical_acceptance'])
        self.assertEqual(next(self.target.glob('FLAN-*.UF2')).read_bytes(),self.payload)
        with self.assertRaises(ValueError):self.f.write({'ticket':p['ticket']})
        self.assertEqual(len(list(self.target.glob('FLAN-*.UF2'))),1)
    def test_restart_after_the_whole_file_is_the_installed_state(self):
        p=self.prepare()
        with patch('flash_device.os.fsync',side_effect=lambda fd:self.restart()):r=self.f.write({'ticket':p['ticket']})
        self.assertEqual((r['stage'],r['drive_gone'],r['started'],r['bytes_sent']),('installed',True,None,len(self.payload)))
        self.assertFalse(r['physical_acceptance'])
    def test_restart_during_the_last_block_is_still_installed(self):
        # As recorded with a real nice!nano v2: macOS reports an error on the call that carried the
        # last block, because the controller restarted on receiving it.
        p=self.prepare();real=os.write
        def write(fd,data):
            if len(data)<16384:self.restart();raise OSError('Device not configured')
            return real(fd,data)
        with patch('flash_device.os.write',side_effect=write):r=self.f.write({'ticket':p['ticket']})
        self.assertEqual((r['stage'],r['drive_gone'],r['acknowledged'],r['bytes_sent']),('installed',True,False,16384))
    def test_error_on_the_last_block_with_the_drive_still_there_is_interrupted(self):
        p=self.prepare();real=os.write
        with patch('flash_device.os.write',side_effect=lambda fd,data:real(fd,data) if len(data)==16384 else (_ for _ in ()).throw(OSError('I/O error'))):
            r=self.f.write({'ticket':p['ticket']})
        self.assertEqual((r['stage'],r['drive_gone']),('interrupted',False))
    def test_left_half_is_seen_as_the_keyboard_over_usb(self):
        (self.build/'configuration.json').write_text(json.dumps({'settings':{'name':'Mi Flan'}}))
        p=self.prepare('left')
        with patch('flash_device.os.fsync',side_effect=lambda fd:self.restart('Mi Flan')):r=self.f.write({'ticket':p['ticket']})
        self.assertEqual((r['stage'],r['started']),('installed',True))
        # Another keyboard on USB, or none, is not this one starting.
        self.setUp();p=self.prepare('left')
        with patch('flash_device.os.fsync',side_effect=lambda fd:self.restart('piantor')):r=self.f.write({'ticket':p['ticket']})
        self.assertEqual((r['stage'],r['started']),('installed',False))
    def test_a_bootloader_that_did_not_finish_takes_no_other_copy_until_it_restarts(self):
        # 2026-12-17: 2,134 blocks after a file of 2,319 in the same boot session; the count could not end.
        p=self.prepare();self.assertEqual(self.f.write({'ticket':p['ticket']})['stage'],'unconfirmed')
        self.assertTrue(self.f.status()['devices'][0]['reset'])
        with self.assertRaisesRegex(ValueError,'dos veces seguidas el reset'):self.prepare()
        # The service can restart in between; the controller still remembers.
        self.f=Flasher(self.volumes,lambda p:'disk-test',lambda ident:self.manifest,lambda ident:self.build,usb=lambda:set(self.usb),settle_s=0,
            session=lambda disk:self.session,spent=self.root/'boot-session.json')
        with self.assertRaisesRegex(ValueError,'dos veces seguidas el reset'):self.prepare()
        self.assertEqual(len(list(self.target.glob('FLAN-*.UF2'))),1)
        # Its reset starts another session: a new device, ready to be written.
        before=self.f.status()['devices'][0]['id'];self.session+=1;now=self.f.status()['devices'][0]
        self.assertNotEqual(now['id'],before);self.assertFalse(now['reset'])
        p=self.prepare()
        with patch('flash_device.os.fsync',side_effect=lambda fd:self.restart()):self.assertEqual(self.f.write({'ticket':p['ticket']})['stage'],'installed')
    def test_an_installed_half_leaves_nothing_pending(self):
        p=self.prepare()
        with patch('flash_device.os.fsync',side_effect=lambda fd:self.restart()):self.f.write({'ticket':p['ticket']})
        self.assertFalse((self.root/'boot-session.json').exists())
    def test_wrong_token_board_and_ambiguous_target(self):
        with self.assertRaises(PermissionError):self.f.authorize('foreign')
        other=self.volumes/'SECOND';other.mkdir();(other/'INFO_UF2.TXT').write_bytes((self.target/'INFO_UF2.TXT').read_bytes())
        with self.assertRaises(ValueError):self.prepare()
        # Any other bootloader, the first nice!nano included, is named but never a target.
        for board in ('other-board','nRF52840-nicenano'):
            (other/'INFO_UF2.TXT').write_text('Board-ID: '+board)
            state=self.f.status();self.assertEqual(len(state['devices']),1)
            self.assertEqual(state['unsupported'],[{'name':'SECOND','board':board}])
        (other/'INFO_UF2.TXT').write_text('Board-ID: <b>x</b>'+'y'*80)
        self.assertEqual(self.f.status()['unsupported'][0]['board'],('bxb'+'y'*80)[:40])
    def test_links_paths_and_changed_target(self):
        p=self.prepare();info=self.target/'INFO_UF2.TXT';info.unlink();info.symlink_to(self.root/'fake')
        self.assertEqual(self.f.devices(),[])
        with self.assertRaises(ValueError):self.f.write({'ticket':p['ticket']})
        with self.assertRaises(ValueError):self.f.prepare({'build':'a'*64,'side':'right','device':'x','path':'/tmp'})
        self.assertFalse(list(self.target.glob('*.UF2')))
    def test_changed_firmware_and_expired_intent(self):
        p=self.prepare();(self.build/'export/flan36-right.uf2').write_bytes(uf2(3))
        with self.assertRaises(ValueError):self.f.write({'ticket':p['ticket']})
        p=self.prepare();self.f.pending[p['ticket']]['expires']=0
        with self.assertRaises(ValueError):self.f.write({'ticket':p['ticket']})
    def test_interrupted_copy_never_claims_success(self):
        p=self.prepare()
        with patch('flash_device.os.write',side_effect=OSError('device gone')):
            r=self.f.write({'ticket':p['ticket']})
        self.assertEqual((r['stage'],r['bytes_sent'],r['acknowledged']),('interrupted',0,False))
        self.assertFalse(r['physical_acceptance'])
        # The same with the drive gone: a cable pulled early is not a restart.
        self.setUp();p=self.prepare()
        def gone(fd,data):self.restart();raise OSError('device gone')
        with patch('flash_device.os.write',side_effect=gone):r=self.f.write({'ticket':p['ticket']})
        self.assertEqual((r['stage'],r['drive_gone']),('interrupted',True))
        with self.assertRaises(ValueError):self.f.write({'ticket':p['ticket']})


if __name__=='__main__':unittest.main()
