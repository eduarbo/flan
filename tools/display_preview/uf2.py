"""How much flash a nice!nano v2 takes through its UF2 drive.

The application partition is 811,008 bytes, but the bootloader the boards ship with (0.5.0, read from a
real one) stops at USER_FLASH_END, 0xAD000: it skips every block from there on, never counts the file as
whole and so never restarts. Its drive says where it stops: CURRENT.UF2 is the flash from the end of the
MBR to that address, one 512-byte block for each 256 bytes.
https://github.com/adafruit/Adafruit_nRF52_Bootloader/blob/0.5.0/src/usb/uf2/uf2cfg.h
"""
# SPDX-License-Identifier: GPL-3.0-or-later
import struct

MBR_END = 0x1000
FLASH_END = 0xAD000


def image_end(data):
    """The address after the last byte a UF2 file writes."""
    if not data or len(data) % 512:
        raise ValueError('Not a UF2 file')
    end = 0
    for at in range(0, len(data), 512):
        first, second, _, address, size = struct.unpack_from('<5I', data, at)
        if (first, second) != (0x0A324655, 0x9E5D5157) or size > 476:
            raise ValueError('Not a UF2 file')
        end = max(end, address + size)
    return end


def drive_end(current_size):
    """The address where a drive's bootloader stops, from the size of its CURRENT.UF2."""
    return MBR_END + current_size // 512 * 256
