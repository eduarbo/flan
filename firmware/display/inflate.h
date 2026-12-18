/* SPDX-License-Identifier: GPL-3.0-or-later */
/* Raw DEFLATE (RFC 1951) as zlib writes it, for the art kept compressed in flash (packed/store.inc).
 * It runs when a design whose art is not in RAM is drawn: small rather than fast. The tables are static so that the
 * display thread's stack does not carry them. */
#pragma once
#include <stdbool.h>
#include <stdint.h>
#include <string.h>

struct inflate_tree { uint16_t counts[16], symbols[288]; };
static struct {
    const uint8_t *in;
    unsigned bits, count;
    struct inflate_tree lit, dist;
    uint8_t lengths[288 + 32];
} inflate_state;

static unsigned inflate_bits(unsigned n) {
    unsigned value = 0;
    for (unsigned i = 0; i < n; ++i) {
        if (!inflate_state.count) { inflate_state.bits = *inflate_state.in++; inflate_state.count = 8; }
        value |= (inflate_state.bits & 1u) << i;
        inflate_state.bits >>= 1; --inflate_state.count;
    }
    return value;
}
static void inflate_build(struct inflate_tree *t, const uint8_t *lengths, unsigned n) {
    uint16_t at[16];
    memset(t->counts, 0, sizeof t->counts);
    for (unsigned i = 0; i < n; ++i) ++t->counts[lengths[i]];
    t->counts[0] = 0;
    for (unsigned i = 0, sum = 0; i < 16; ++i) { at[i] = (uint16_t)sum; sum += t->counts[i]; }
    for (unsigned i = 0; i < n; ++i) if (lengths[i]) t->symbols[at[lengths[i]]++] = (uint16_t)i;
}
static unsigned inflate_symbol(const struct inflate_tree *t) {
    int sum = 0, code = 0, length = 0;
    do { code = 2 * code + (int)inflate_bits(1); ++length; sum += t->counts[length]; code -= t->counts[length]; } while (code >= 0);
    return t->symbols[sum + code];
}
/* Extra bits and base of a length (codes 257-284; 285 is 258) or a distance code. */
static unsigned inflate_base(unsigned code, bool distance) {
    unsigned base = distance ? 1 : 3;
    for (unsigned i = 0; i < code; ++i) base += 1u << (distance ? (i < 4 ? 0 : (i >> 1) - 1) : (i < 8 ? 0 : (i >> 2) - 1));
    return base;
}
static unsigned inflate_extra(unsigned code, bool distance) {
    return distance ? (code < 4 ? 0 : (code >> 1) - 1) : (code < 8 || code == 28 ? 0 : (code >> 2) - 1);
}
/* Writes the whole stream to out; returns the bytes written. */
static uint32_t flan_inflate(uint8_t *out, const uint8_t *in) {
    static const uint8_t order[19] = {16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15};
    uint8_t *lengths = inflate_state.lengths, *start = out;
    inflate_state.in = in; inflate_state.count = 0;
    for (unsigned last = 0; !last;) {
        last = inflate_bits(1);
        unsigned type = inflate_bits(2);
        if (type == 0) {
            inflate_state.count = 0;
            unsigned n = inflate_state.in[0] | inflate_state.in[1] << 8;
            memcpy(out, inflate_state.in + 4, n);
            out += n; inflate_state.in += 4 + n;
            continue;
        }
        unsigned literals = 288, distances = 30;
        if (type == 1) {
            for (unsigned i = 0; i < 288; ++i) lengths[i] = i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8;
            memset(lengths + 288, 5, 30);
        } else {
            literals = inflate_bits(5) + 257; distances = inflate_bits(5) + 1;
            unsigned codes = inflate_bits(4) + 4;
            memset(lengths, 0, 19);
            for (unsigned i = 0; i < codes; ++i) lengths[order[i]] = (uint8_t)inflate_bits(3);
            inflate_build(&inflate_state.lit, lengths, 19);
            for (unsigned i = 0; i < literals + distances;) {
                unsigned symbol = inflate_symbol(&inflate_state.lit), repeat = 1;
                uint8_t value = (uint8_t)symbol;
                if (symbol == 16) { value = lengths[i - 1]; repeat = inflate_bits(2) + 3; }
                else if (symbol == 17) { value = 0; repeat = inflate_bits(3) + 3; }
                else if (symbol == 18) { value = 0; repeat = inflate_bits(7) + 11; }
                while (repeat--) lengths[i++] = value;
            }
            /* The distance lengths follow the literal ones: move them to where the fixed ones go. */
            memmove(lengths + 288, lengths + literals, distances);
        }
        inflate_build(&inflate_state.lit, lengths, literals);
        inflate_build(&inflate_state.dist, lengths + 288, distances);
        for (;;) {
            unsigned symbol = inflate_symbol(&inflate_state.lit);
            if (symbol < 256) { *out++ = (uint8_t)symbol; continue; }
            if (symbol == 256) break;
            symbol -= 257;
            unsigned length = symbol == 28 ? 258 : inflate_base(symbol, false) + inflate_bits(inflate_extra(symbol, false));
            unsigned code = inflate_symbol(&inflate_state.dist);
            unsigned distance = inflate_base(code, true) + inflate_bits(inflate_extra(code, true));
            for (; length; --length, ++out) *out = out[-(int)distance];
        }
    }
    return (uint32_t)(out - start);
}
