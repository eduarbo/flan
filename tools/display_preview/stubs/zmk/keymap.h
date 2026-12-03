#pragma once
#include <stdint.h>
typedef uint8_t zmk_keymap_layer_index_t;
typedef uint8_t zmk_keymap_layer_id_t;
zmk_keymap_layer_index_t zmk_keymap_highest_layer_active(void);
zmk_keymap_layer_id_t zmk_keymap_layer_index_to_id(zmk_keymap_layer_index_t index);
const char *zmk_keymap_layer_name(zmk_keymap_layer_id_t id);
