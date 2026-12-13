/* SPDX-License-Identifier: GPL-3.0-or-later */
#pragma once
#include <stdbool.h>

/* Caller of the guard holds the U1 mutex and has resumed TWIM1. */
int flan_aux_guard(bool cut);
int flan_aux_check(bool cut);
