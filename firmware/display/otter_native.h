/* SPDX-License-Identifier: GPL-3.0-or-later */
#pragma once
#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>
struct flan_otter_pet {
 uint32_t last,next,start,seed,seen,ripple,last_feed;
 uint32_t crossings,meals,visits;
 uint8_t event,previous,stage,catch,pair,ready;
 /* How briskly the keys came, as of `ripple`: about 64 per stimulus a second, fading in eight. */
 uint8_t energy;
};
struct flan_otter {
 /* pet is committed only by input/import. projected is a disposable drawing cache. */
 struct flan_otter_pet pet,projected,replay;
 bool cached,replay_cached;
 int view_offset,view_width;
 int mirrored,swimming;
 uint32_t pose_time;
};
void flan_otter_viewport(struct flan_otter *,unsigned side,unsigned pair);
/* Chronological shared-clock inputs may arrive after a future frame was drawn.
 * false requests replay/resync; no input or canonical state is partially applied. */
bool flan_otter_input(struct flan_otter *,uint32_t event_ms,unsigned hits,unsigned stage,bool pair);
bool flan_otter_care(struct flan_otter *,uint32_t);
bool flan_otter_dive(struct flan_otter *,uint32_t);
/* Drawing and checkpointing project deadlines without committing them as new inputs. */
bool flan_otter_draw(struct flan_otter *,uint8_t *,unsigned dark,uint32_t now);
/* The same, with the acts of the toss key on the water, by the clock both halves share. */
struct flan_duo;
bool flan_otter_scene(struct flan_otter *,uint8_t *,unsigned dark,uint32_t now,const struct flan_duo *duo,uint32_t wall);
/* The same animal and the same moment seen from the waterline: sky above it, the sea in section below. */
bool flan_otter_side(struct flan_otter *,uint8_t *,unsigned dark,uint32_t now,const struct flan_duo *duo,uint32_t wall);
#define FLAN_OTTER_CHECKPOINT_BYTES 48
bool flan_otter_checkpoint(struct flan_otter *,uint32_t now,uint8_t out[FLAN_OTTER_CHECKPOINT_BYTES]);
bool flan_otter_import(struct flan_otter *,const uint8_t *,size_t);
