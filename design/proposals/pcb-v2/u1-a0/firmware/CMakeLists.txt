# SPDX-License-Identifier: GPL-3.0-or-later
if(CONFIG_BOARD_FLAN_U1)
  zephyr_library()
  zephyr_library_include_directories(${APPLICATION_SOURCE_DIR}/include)
  zephyr_library_sources(power.c sensor.c idle.c)
  include("${CMAKE_CURRENT_SOURCE_DIR}/deadline.cmake")
  if(CONFIG_ZMK_SPLIT_ROLE_CENTRAL)
    # Compile only the central matrix with the original helpers in scope.
    set_source_files_properties(
      "${APPLICATION_SOURCE_DIR}/module/drivers/kscan/kscan_gpio_matrix.c"
      TARGET_DIRECTORY drivers__kscan
      PROPERTIES COMPILE_OPTIONS "-O2;-I${APPLICATION_SOURCE_DIR}/module;-include;${CMAKE_CURRENT_SOURCE_DIR}/matrix.h")
    # host.c includes the pinned source so its private advertising state
    # remains authoritative. Do not compile ble.c a second time.
    set_source_files_properties("${APPLICATION_SOURCE_DIR}/src/ble.c"
      TARGET_DIRECTORY app PROPERTIES HEADER_FILE_ONLY TRUE)
    target_sources(app PRIVATE "${CMAKE_CURRENT_SOURCE_DIR}/host.c")
    set_source_files_properties("${CMAKE_CURRENT_SOURCE_DIR}/host.c"
      TARGET_DIRECTORY app PROPERTIES INCLUDE_DIRECTORIES "${APPLICATION_SOURCE_DIR}/src")
    zephyr_library_sources(radio.c ram.c)
    zephyr_ld_options(-Wl,--wrap=bt_le_scan_start -Wl,--wrap=bt_le_scan_stop
                      -Wl,--wrap=raise_zmk_position_state_changed)
  endif()
  if(CONFIG_ZMK_DISPLAY)
    if(CONFIG_ZMK_SPLIT_ROLE_CENTRAL)
      zephyr_ld_options(-Wl,--wrap=rotate_canvas)
    endif()
    zephyr_library_sources(panel.c refresh.c)
    zephyr_library_include_directories(${APPLICATION_SOURCE_DIR}/boards/shields/nice_view/widgets)
    zephyr_ld_options(-Wl,--wrap=draw_battery -Wl,--wrap=lv_timer_handler -Wl,--wrap=lv_timer_resume)
  endif()
endif()
