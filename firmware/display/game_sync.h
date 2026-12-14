/* SPDX-License-Identifier: GPL-3.0-or-later */
#pragma once
#include "games.h"
#define GS_CAP 64u
#define GS_SNAPSHOT_MAX 128u
#define GS_TICK_MS 8u
#define GS_INPUT_MASK 2047u
#define GS_VERSION 1u

/* No transport, framebuffer, allocation or ZMK dependency. One owner must
 * serialize all calls to each context. Wire uint32 values are encoded LE. */
struct gs_event { uint32_t at; uint16_t held; uint8_t seq, reserved; };
struct gs_context {
 struct flan_game game;
 struct gs_event journal[GS_CAP];
 uint64_t valid;
 uint32_t now;
 uint16_t epoch;
 uint8_t applied, desynced, awaiting;
};
enum gs_result { GS_OK, GS_DUPLICATE, GS_STALE, GS_INVALID, GS_GAP, GS_FULL };
struct gs_packet { uint32_t p1,p2; };
struct gs_checkpoint {
 uint32_t tick;
 uint8_t bytes[GS_SNAPSHOT_MAX],length,applied;
};
enum gs_type { GS_BEGIN=0, GS_INPUT=1, GS_HEART=2, GS_SNAP_BEGIN=3,
 GS_SNAP_DATA=4, GS_SNAP_END=5, GS_STOP=6 };
struct gs_tx {
 uint8_t bytes[GS_SNAPSHOT_MAX];
 uint32_t tick, crc;
 uint16_t epoch;
 uint8_t length,id,seq,mode,pair,index;
};
struct gs_rx {
 uint8_t bytes[GS_SNAPSHOT_MAX];
 uint32_t tick,received;
 uint16_t epoch;
 uint8_t length,id,mode,pair,active,bad;
};

uint32_t gs_ceil_tick(uint32_t ms);
bool gs_init(struct gs_context *c,unsigned mode,bool pair,uint16_t epoch,uint32_t at);
enum gs_result gs_enqueue(struct gs_context *c,struct gs_event e,uint16_t epoch);
enum gs_result gs_advance(struct gs_context *c,uint32_t target);
enum gs_result gs_heartbeat(struct gs_context *c,uint32_t at,uint16_t held,
                           uint8_t applied,uint16_t epoch);
void gs_disconnect(struct gs_context *c);
bool gs_new_epoch(struct gs_context *c,uint16_t epoch,bool awaiting_snapshot);

size_t gs_encode(const struct flan_game *g,uint8_t out[GS_SNAPSHOT_MAX]);
bool gs_decode(struct flan_game *g,const uint8_t *data,size_t length);
uint32_t gs_crc32(const uint8_t *p,size_t n);
bool gs_restore(struct gs_context *c,const uint8_t *data,size_t length,
                uint16_t epoch,uint8_t applied,uint32_t base);

struct gs_packet gs_input_packet(struct gs_event e,uint16_t epoch);
enum gs_result gs_receive_input(struct gs_context *c,struct gs_packet p);
enum gs_result gs_replay_input(struct gs_context *c,struct gs_packet p,const struct gs_checkpoint *base);
bool gs_tx_begin(struct gs_tx *tx,const struct gs_context *c,uint8_t id);
bool gs_tx_next(struct gs_tx *tx,struct gs_packet *p);
/* Returns OK only after an entire valid snapshot is adopted; DUPLICATE means
 * a valid fragment/identical duplicate was buffered, not model acceptance. */
enum gs_result gs_rx_packet(struct gs_rx *rx,struct gs_context *c,struct gs_packet p);
