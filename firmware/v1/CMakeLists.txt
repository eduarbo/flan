# SPDX-License-Identifier: GPL-3.0-or-later
if(NOT CONFIG_BOARD_NICE_NANO_V2)
  message(FATAL_ERROR "Flan revI requires nice_nano_v2")
endif()

# Share only board-independent scheduling, input and radio code with U1.
set(common "${CMAKE_CURRENT_SOURCE_DIR}/../../design/proposals/pcb-v2/u1-a0/firmware")
zephyr_library()
zephyr_library_include_directories("${APPLICATION_SOURCE_DIR}/include" "${common}")
zephyr_library_sources("${common}/idle.c")
include("${common}/deadline.cmake")

if(CONFIG_ZMK_SPLIT_ROLE_CENTRAL)
  set_source_files_properties(
    "${APPLICATION_SOURCE_DIR}/module/drivers/kscan/kscan_gpio_matrix.c"
    TARGET_DIRECTORY drivers__kscan
    PROPERTIES COMPILE_OPTIONS "-O2;-I${APPLICATION_SOURCE_DIR}/module;-include;${common}/matrix.h")
  set_source_files_properties("${APPLICATION_SOURCE_DIR}/src/ble.c"
    TARGET_DIRECTORY app PROPERTIES HEADER_FILE_ONLY TRUE)
  target_sources(app PRIVATE "${common}/host.c")
  set_source_files_properties("${common}/host.c"
    TARGET_DIRECTORY app PROPERTIES INCLUDE_DIRECTORIES "${APPLICATION_SOURCE_DIR}/src")
  zephyr_library_sources("${common}/radio.c")
  zephyr_ld_options(-Wl,--wrap=bt_le_scan_start -Wl,--wrap=bt_le_scan_stop
                    -Wl,--wrap=raise_zmk_position_state_changed)
endif()

if(CONFIG_ZMK_DISPLAY)
  zephyr_library_include_directories("${APPLICATION_SOURCE_DIR}/boards/shields/nice_view/widgets"
    "${ZEPHYR_BASE}/modules/lvgl/include")
  zephyr_library_sources(screen.c)
  zephyr_ld_options(-Wl,--wrap=lvgl_flush_cb_mono -Wl,--wrap=lv_timer_handler
                    -Wl,--wrap=lv_timer_resume)
  if(CONFIG_NICE_VIEW_WIDGET_STATUS)
    zephyr_ld_options(-Wl,--wrap=rotate_canvas)
  elseif(CONFIG_FLAN_DISPLAY)
    zephyr_compile_definitions(FLAN_V1_PACKED=1)
    zephyr_ld_options(-Wl,--wrap=flan_view_invalidate)
    if(FLAN_V1_STILL OR FLAN_V1_RUNTIME)
      zephyr_library_sources(still.c)
      zephyr_library_include_directories("${CMAKE_CURRENT_SOURCE_DIR}/../display")
      zephyr_ld_options(-Wl,--wrap=flan_view_update)
      if(FLAN_V1_RUNTIME)
        zephyr_library_compile_definitions(FLAN_V1_RUNTIME=1)
        zephyr_library_sources(mode.c power.c)
        if(CONFIG_ZMK_SPLIT_ROLE_CENTRAL)
          zephyr_ld_options(-Wl,--wrap=flan_keys_local)
        else()
          zephyr_ld_options(-Wl,--wrap=flan_sync_route)
        endif()
      endif()
    endif()
  else()
    message(FATAL_ERROR "Unverified Flan display")
  endif()
endif()
