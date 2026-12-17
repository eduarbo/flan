/* SPDX-License-Identifier: GPL-3.0-or-later */
/* Every act of the toss key, one after another, as both halves draw it: light above, dark below and
 * the header replaced by its name. Nothing is forced. Each column starts on the serial and the
 * millisecond whose draw is that act, so this is the path a keyboard takes.
 *
 *   reel [design ...]   raw gray frames on stdout, 8 per second, WIDTH x HEIGHT (--size prints them) */
#include "drawing.h"
#include "render.h"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

enum { COLS = 4, GAP = 6, W = 136, TOP = 28, H = 160 - TOP, LABEL = 14, TICK = 125, PRESS = 3000, LEAD = 500, TAIL = 1500,
       WIDTH = COLS * (W + GAP) - GAP, HEIGHT = LABEL + 2 * H + GAP };
static uint8_t sheet[HEIGHT][WIDTH];

/* The order of live/catalog.js. */
static const uint8_t order[] = {0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32};
static const struct { const char *design, *act[FLAN_ACTS]; } name[FLAN_DESIGN_COUNT] = {
    [FLAN_BONGO] = {"BONGO CAT", {"A TODO", "PELOTEO", "CONCIERTO"}},
    [FLAN_FIELD] = {"RAMIEL", {"CAMPO AT", "POSITRONES", "CRUCES"}},
    [FLAN_LUNA] = {"LUNA", {"PELOTA", "MARIPOSA", "NIEVE"}},
    [FLAN_MAGI] = {"MAGI", {"PANAL", "VOTACION", "SINCRONIA"}},
    [FLAN_BUNNY] = {"CONEJITO", {"ZANAHORIA", "DIENTE LEON", "NUBE"}},
    [FLAN_LIFE] = {"VIDA", {"PATRON"}},
    [FLAN_FROG] = {"NINJA FROG", {"MOSCA", "SUSTITUCION", "BAMBU"}},
    [FLAN_SONAR] = {"SONAR", {"CARDUMEN", "BALLENA", "SUBMARINO"}},
    [FLAN_TOPO] = {"TOPOGRAFIA", {"TEMBLOR", "RELIEVE", "MAREA"}},
    [FLAN_TIDES] = {"ENTRE MAREAS", {"CARDUMEN", "LOBO MARINO", "GAVIOTA"}},
    [FLAN_AQUARIUM] = {"ACUARIO", {"AIRE", "CARDUMEN", "MANTARRAYA"}},
    [FLAN_PLASMA] = {"PLASMA", {"REMOLINO", "ESTALLIDO", "CORAZON"}},
    [FLAN_EYES] = {"OJOS", {"SUSTO", "MOSCA", "HIPNOSIS"}},
    [FLAN_SEESAW] = {"BALANZA", {"PAJARO", "DOS RANAS", "EQUILIBRIO"}},
    [FLAN_HEAT] = {"CALOR", {"ONDA", "GUSANO", "BARRAS"}},
    [FLAN_CITY] = {"CIUDAD", {"SENAL", "APAGON", "VISITA"}},
    [FLAN_SOLID] = {"3D", {"FIGURA"}},
    [FLAN_ORBIT] = {"ORBITA", {"FUGACES", "COHETE", "LLAMADA"}},
    [FLAN_FOREST] = {"BOSQUE", {"RAFAGA", "EL CIERVO", "CARABO"}},
    [FLAN_EXPRESS] = {"EXPRESO", {"OTRO TREN", "TUNEL", "AGUACERO"}},
    [FLAN_ABYSS] = {"ABISMO", {"PLANCTON", "EL OJO", "SUBMARINO"}},
    [FLAN_NUTRIA] = {"NUTRIA", {"LLUVIA", "TORTUGA", "PATITOS"}},
    [FLAN_CANALS] = {"CANALES", {"FUEGOS", "FAROLILLOS", "CAMPANAS"}},
    [FLAN_PARADISE] = {"PARAISO", {"PELICANOS", "BALLENA", "TORTUGAS"}},
    [FLAN_SNAKE] = {"SNAKE", {"LUCES", "COMECOCOS", "FICHA"}},
    [FLAN_ARKANOID] = {"REBOTE", {"LUCES", "MARCIANOS", "FICHA"}},
    [FLAN_PONG] = {"PONG", {"LUCES", "LA OLA", "FICHA"}},
    [FLAN_ALLEY] = {"CALLEJON", {"COHETES", "OVNI", "ECLIPSE"}},
    [FLAN_RIDE] = {"EN BICI", {"HONGOS", "VUELO", "DERRETIDO"}},
    [FLAN_ALLEY_MX] = {"MEXICANO", {"COHETES", "OVNI", "ECLIPSE", "VECINOS"}},
    [FLAN_FRACTALS] = {"FRACTALES", {"OTRA RUTA"}},
};

struct run { struct flan_display half[2]; struct flan_input in[2]; struct flan_sync m; unsigned press, length; };
static struct run runs[2][COLS];

/* Kind -1 is the Void. */
static void begin(struct run *r, unsigned design, int kind, int dark) {
    unsigned kinds = 0;
    while (kinds < FLAN_ACTS && flan_act_length(design, kinds)) ++kinds;
    memset(r, 0, sizeof *r);
    bool found = false;
    for (unsigned serial = 0; serial < 8 && !found; ++serial) for (unsigned i = 0; i < TICK && !found; ++i) {
        /* Another millisecond in each design, so the Void does not grow the same way in all. */
        struct flan_sync m = {.ms = PRESS + (i + design * 37) % TICK, .toss = serial};
        if (flan_toss_voids(&m) != (kind < 0) || (kind >= 0 && serial % kinds != (unsigned)kind)) continue;
        r->press = m.ms; r->m.toss = (serial + 7) & 7; found = true;
    }
    if (!found) { fprintf(stderr, "design %u never draws act %d\n", design, kind); exit(1); }
    r->m.peer_design = design;
    r->length = kind < 0 ? FLAN_VOID_MS : flan_act_length(design, kind);
    if (design == FLAN_LIFE) r->m.life = FLAN_LIFE_LEFT | FLAN_LIFE_RIGHT;
    for (int h = 0; h < 2; ++h) r->in[h] = (struct flan_input){.design = design, .side = h, .dark = dark, .shared = 2, .battery = 76,
        .battery_known = 1, .active = 1, .link = 1, .last_key = 255, .pet_stage = 3, .keymap = 1,
        .route = {.usb = FLAN_USB_OFF, .bt = FLAN_BT_READY, .active = FLAN_ROUTE_BT}};
}
static void step(struct run *r, unsigned t) {
    bool press = t <= r->press && r->press < t + TICK;
    if (press) { r->m.toss = (r->m.toss + 1) & 7; r->m.ms = r->press; }
    else if (!t || t % 4000 == 0) r->m.ms = t;
    for (int h = 0; h < 2; ++h) {
        r->in[h].sync = r->m;
        flan_display_step(&r->half[h], &r->in[h], press ? r->press : t);
    }
    for (int h = 0; h < 2; ++h) {
        struct flan_wire wire;
        if (!flan_design_is_habitat(r->in[h].design) || !flan_display_habitat_peek(&r->half[h], t, &wire)) continue;
        flan_display_habitat_commit(&r->half[h], t, flan_display_habitat_receive(&r->half[1 - h], wire, t));
    }
}
static void paste(const struct run *r, int row, int col, unsigned design, int kind) {
    for (int h = 0; h < 2; ++h) {
        const uint8_t *body = r->half[h].image + 8;
        uint8_t text[FLAN_FRAME_BYTES] = {0};
        int left = col * (W + GAP) + 68 * h;
        fd_center(text, !h ? name[design].design : kind < 0 ? "EL VACIO" : name[design].act[kind], 4, 1, 1);
        for (int x = 0; x < 68; ++x) {
            if (!row) for (int y = 0; y < LABEL; ++y) sheet[y][left + x] = fd_bit(text, 160 * x + 159 - y) ? 255 : 0;
            for (int y = 0; y < H; ++y) sheet[LABEL + row * (H + GAP) + y][left + x] = fd_bit(body, 160 * x + H - 1 - y) ? 255 : 0;
        }
    }
}
int main(int n, char **argv) {
    if (n == 2 && !strcmp(argv[1], "--size")) { printf("%dx%d\n", WIDTH, HEIGHT); return 0; }
    unsigned count = n > 1 ? (unsigned)n - 1 : sizeof order;
    for (unsigned i = 0; i < count; ++i) {
        unsigned design = n > 1 ? (unsigned)atoi(argv[i + 1]) : order[i];
        if (design >= FLAN_DESIGN_COUNT || !name[design].design) { fprintf(stderr, "no acts of its own: %u\n", design); return 1; }
        int acts[FLAN_ACTS + 1], total = 0;
        for (unsigned k = 0; k < FLAN_ACTS && flan_act_length(design, k); ++k) acts[total++] = (int)k;
        /* The games keep their field in sight, so the Void never comes to them. */
        if (design < FLAN_SNAKE || design > FLAN_PONG) acts[total++] = -1;
        for (int first = 0; first < total; first += COLS) {
            unsigned end = 0;
            for (int c = 0; c < COLS && first + c < total; ++c) for (int dark = 0; dark < 2; ++dark) {
                struct run *r = &runs[dark][c];
                begin(r, design, acts[first + c], dark);
                /* What the act leaves in the colony goes on by itself. */
                unsigned last = r->press + r->length + (design == FLAN_LIFE ? 9000 : TAIL);
                if (last > end) end = last;
            }
            memset(sheet, 96, sizeof sheet);
            for (unsigned t = 0; t < end; t += TICK) {
                for (int c = 0; c < COLS && first + c < total; ++c) for (int dark = 0; dark < 2; ++dark) {
                    step(&runs[dark][c], t);
                    paste(&runs[dark][c], dark, c, design, acts[first + c]);
                }
                /* The halves have linked by now; the film opens half a second before the key. */
                if (t + LEAD < PRESS) continue;
                if (fwrite(sheet, 1, sizeof sheet, stdout) != sizeof sheet) return 1;
            }
        }
    }
    return fflush(stdout) != 0;
}
