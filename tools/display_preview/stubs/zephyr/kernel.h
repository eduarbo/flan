#pragma once
#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>
#include <stdio.h>
#include <string.h>
#define IS_ENABLED(config_macro) Z_IS_ENABLED1(config_macro)
#define Z_IS_ENABLED1(config_macro) Z_IS_ENABLED2(_XXXX##config_macro)
#define _XXXX1 _YYYY,
#define Z_IS_ENABLED2(one_or_two_args) Z_IS_ENABLED3(one_or_two_args 1, 0)
#define Z_IS_ENABLED3(ignore_this, val, ...) val
#ifndef MIN
#define MIN(a, b) ((a) < (b) ? (a) : (b))
#endif
typedef struct sys_snode { struct sys_snode *next; } sys_snode_t;
typedef struct { sys_snode_t *head, *tail; } sys_slist_t;
#define SYS_SLIST_STATIC_INIT(ptr) {NULL, NULL}
static inline void sys_slist_append(sys_slist_t *l, sys_snode_t *n) {
    n->next = NULL; if (l->tail) l->tail->next = n; else l->head = n; l->tail = n;
}
#define SIM_CONTAINER(node, var, member) ((__typeof__(var))((char *)(node) - offsetof(__typeof__(*var), member)))
#define SYS_SLIST_FOR_EACH_CONTAINER(list, var, member)                                            \
    for (var = (list)->head ? SIM_CONTAINER((list)->head, var, member) : NULL; var;                \
         var = var->member.next ? SIM_CONTAINER(var->member.next, var, member) : NULL)

#define BIT(n) (1UL << (n))
uint32_t k_uptime_get_32(void);
