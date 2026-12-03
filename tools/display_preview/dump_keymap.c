// SPDX-License-Identifier: GPL-3.0-or-later
#include <stdio.h>
#define QMK_KEYBOARD_H "compat.h"
#include "upstream/eduarbo.h"
void ek_output(uint16_t p,uint16_t c,bool d,uint8_t m) {(void)p;(void)c;(void)d;(void)m;}
void ek_state_changed(void) {}
void ek_system(uint16_t c) {(void)c;}
int main(void) {
 puts("[");
 for(unsigned l=0;l<6;++l) { printf("["); for(unsigned p=0;p<36;++p)printf("%s%u",p?",":"",ek_binding(l,p));printf("]%s\n",l==5?"":","); }
 puts("]");
}
