# SPDX-License-Identifier: GPL-3.0-or-later
if(CONFIG_ZMK_SPLIT_ROLE_CENTRAL)
  zephyr_library()
  zephyr_library_include_directories(${APPLICATION_SOURCE_DIR}/include .)
  zephyr_library_sources(core.c adapter_zmk.c)
endif()
