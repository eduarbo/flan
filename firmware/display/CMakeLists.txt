# SPDX-License-Identifier: GPL-3.0-or-later
if(CONFIG_FLAN_DISPLAY)
  zephyr_library()
  zephyr_library_include_directories(${APPLICATION_SOURCE_DIR}/include .)
  zephyr_library_sources(render.c drawing.c header.c scenes.c assets.c duo.c life.c city.c aquarium.c solid.c panoramas.c otter_native.c game_sync.c game_runtime.c game_zmk.c view.c adapter_zmk.c)
  # 3 KB less with the same frames and 2% fewer instructions than -Os alone. Moving invariants out of
  # loops stays on: without it another 3 KB go, and Fractals takes a fifth more work.
  zephyr_library_compile_options(-fno-schedule-insns2 -fipa-pta -fno-tree-dominator-opts)
  # The frame is rasterized here: LVGL only carries it to the panel (view.c).
  zephyr_ld_options(-Wl,--wrap=lv_draw_sw_init_ctx)
  if(CONFIG_FLAN_LAYER_LOCK_MS GREATER 0)
    zephyr_library_sources(layer_lock.c)
    if(NOT CONFIG_FLAN_KEYMAP_EDUARBO)
      zephyr_ld_options(-Wl,--wrap=zmk_keymap_layer_deactivate)
    endif()
    if(NOT FLAN_V1_RUNTIME AND NOT CONFIG_FLAN_KEYMAP_EDUARBO)
      # Without revI radio pacing there is no upstream position wrapper.
      zephyr_library_compile_definitions(FLAN_LOCK_DIRECT=1)
      zephyr_ld_options(-Wl,--wrap=raise_zmk_position_state_changed)
    endif()
  endif()
  zephyr_library_sources_ifdef(CONFIG_FLAN_DISPLAY_THEME_TOGGLE theme_zmk.c)
  zephyr_library_sources_ifdef(CONFIG_FLAN_DISPLAY_DESIGN_KEY design_zmk.c)
  zephyr_library_sources_ifdef(CONFIG_FLAN_DISPLAY_SYNC sync_zmk.c)
  if(CONFIG_FLAN_DISPLAY_SYNC AND CONFIG_ZMK_SPLIT_ROLE_CENTRAL)
    # ZMK's first write to the right half tells when it can be told anything (sync_zmk.c).
    zephyr_ld_options(-Wl,--wrap=bt_gatt_write_without_response_cb)
  endif()
  zephyr_library_sources_ifdef(CONFIG_FLAN_DISPLAY_LIFE_KEPT life_zmk.c)
  zephyr_library_sources_ifdef(CONFIG_FLAN_DISPLAY_PET_KEPT pet_zmk.c)
  if(CONFIG_ZMK_PM)
    zephyr_library_sources(cell_zmk.c)
  endif()
endif()
