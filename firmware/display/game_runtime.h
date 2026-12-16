/* SPDX-License-Identifier: GPL-3.0-or-later */
#pragma once
#include "game_sync.h"
#include "duo.h"
#define GR_POSITION 0xf8u
#define GR_CAPTURE_CAP 32u
#define GR_LEAD_MS 128u
#define GR_REBASE_AT 0x10000000u
#define GR_BASE 1024u
enum gr_fault { GR_BACKPRESSURE=1,GR_CAPTURE_FULL=2,GR_LATE=4,GR_BAD_WIRE=8,GR_CLOCK_GAP=16 };
struct gr_capture {uint32_t wall;uint16_t held,reserved;};
struct gr_runtime {
 struct gs_context context;
 union {struct gs_tx tx;struct gs_rx rx;} io;
 /* A paired replica never captures local controls. Reuse that storage for
  * replay rather than retaining another uncompressed game or framebuffer. */
 union {struct gr_capture capture[GR_CAPTURE_CAP];struct gs_checkpoint past[2];};
 struct flan_wire wire;
 uint32_t origin,wall,last_fragment,last_snapshot,last_heart,last_rx,emit_wall,emit_at;
 uint32_t sent,rejected,recoveries,late;
 uint16_t physical,inhibited,effective;
 uint8_t central,design,pair,ready,powered,visible,linked,allowed,frozen;
 uint8_t begin,stop,snapshot,tx_busy,wire_valid,wire_kind,issued,head,count;
 uint8_t snapshot_id,resume_running,rebase_pending,rebase_begin,have_begin,faults,echoed,pristine;
};
_Static_assert(sizeof(struct gr_capture)==8,"capture record");
_Static_assert(sizeof(struct gr_runtime)<=1944,"runtime must fit existing mesh union");

/* All calls serialized by the model owner. now is the already-shared wall
 * clock (uptime+s.clock), NOT raw peripheral uptime. No timer/thread is made. */
bool gr_prepare(struct gr_runtime *,bool central,unsigned design,bool pair,uint32_t now);
bool gr_pulse(struct gr_runtime *,uint32_t now,uint16_t held);
bool gr_step(struct gr_runtime *,uint32_t now,bool powered,bool visible,bool linked);
const struct flan_wire *gr_peek(struct gr_runtime *);
bool gr_commit(struct gr_runtime *,bool accepted);
enum gs_result gr_receive(struct gr_runtime *,struct flan_wire,uint32_t now);
bool gr_work(const struct gr_runtime *);
const struct flan_game *gr_game(const struct gr_runtime *);
/* A game nobody has started yet demonstrates itself. Its clock is the shared wall
 * clock, since the game's own timeline does not advance until somebody plays. */
bool gr_waiting(const struct gr_runtime *);
uint32_t gr_clock(const struct gr_runtime *);
