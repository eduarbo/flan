// tools/display_preview/live/i18n.js
var KEY = "flan.lang";
var lang = "en";
try {
  if (localStorage.getItem(KEY) === "es") lang = "es";
} catch {
}
var tr = (es, en) => lang === "es" ? es : en;

// tools/display_preview/live/catalog.js
var catalog = ["Bongo Cat", "Ramiel", "Luna", "MAGI", "Conejito", "Vida", "Ninja Frog", "Sonar", "Topograf\xEDa", "Entre mareas", "Acuario", "Plasma", "Ojos", "Balanza", "Mapa de calor", "Ciudad", "3D", , , "\xD3rbita", "Bosque", "Expreso", "Abismo", "Nutria", "Canales", "Para\xEDso", "Snake", "Rebote", "Pong", "Callej\xF3n", "Viaje en bici", "Callej\xF3n mexicano", "Fractales"];
var english = ["Bongo Cat", "Ramiel", "Luna", "MAGI", "Bunny", "Life", "Ninja Frog", "Sonar", "Topography", "Between tides", "Aquarium", "Plasma", "Eyes", "Balance", "Heat map", "City", "3D", , , "Orbit", "Forest", "Express", "Abyss", "Otter", "Canals", "Paradise", "Snake", "Rebound", "Pong", "Alley", "Bike ride", "Mexican alley", "Fractals"];
var designName = (id, lang2) => lang2 === "en" ? english[id] : lang2 === "es" ? catalog[id] : tr(catalog[id], english[id]);
var spans = [0, 1, 2, 4, 5, 6, 8, 9, 10, 12, 13, 15, 16, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32];
var sideName = { left: tr("Izquierda", "Left"), right: tr("Derecha", "Right") };
var themeName = { light: tr("claro", "light"), dark: tr("oscuro", "dark") };

// design/proposals/panoramas-20261130/catalog.json
var catalog_default = [
  { native: 9, address: 9, name: "Entre mareas", name_en: "Between tides", description: "La misma nutria vista desde el agua: flota, abre conchas y baja hasta el fondo.", description_en: "The same otter seen from the water: it floats, opens shells and dives to the seabed.", group: "nutrias" },
  { native: 19, address: 19, name: "\xD3rbita", name_en: "Orbit", description: "Observatorio y anillos con oclusi\xF3n orbital", description_en: "Observatory and rings with orbital occlusion", group: "panoramas" },
  { native: 20, address: 20, name: "Bosque", name_en: "Forest", description: "Bosque, arroyo y luci\xE9rnagas", description_en: "Forest, stream and fireflies", group: "panoramas" },
  { native: 21, address: 21, name: "Expreso", name_en: "Express", description: "Desde la ventanilla", description_en: "From the train window", group: "panoramas" },
  { native: 22, address: 22, name: "Abismo", name_en: "Abyss", description: "Descenso sin fondo entre medusas, calamares y bancos de peces.", description_en: "Endless descent past jellyfish, squid and schools of fish.", group: "panoramas" },
  { native: 23, address: 36, name: "Nutria", name_en: "Otter", description: "Flota panza arriba, trabaja la concha con su piedra y se sumerge.", description_en: "Floats belly up, works the shell with its stone and dives.", group: "nutrias" },
  { native: 24, address: 55, name: "Canales", name_en: "Canals", description: "Muelles, puentes, barcas y una ciudad junto al agua", description_en: "Docks, bridges, boats and a city by the water", group: "panoramas" },
  { native: 25, address: 57, name: "Para\xEDso", name_en: "Paradise", description: "Laguna tropical, oleaje, palmeras y vida junto a la orilla", description_en: "Tropical lagoon, surf, palm trees and life by the shore", group: "panoramas" },
  { native: 26, address: 58, name: "Snake", name_en: "Snake", description: "Flechas para girar; el tablero contin\xFAa entre las pantallas.", description_en: "Arrows to turn; the board continues across the displays.", group: "juegos" },
  { native: 27, address: 59, name: "Rebote", name_en: "Rebound", description: "Una barra continua. Mu\xE9vela con \u2190/\u2192 o A/D a trav\xE9s de las dos pantallas.", description_en: "One continuous paddle. Move it with \u2190/\u2192 or A/D across both displays.", group: "juegos" },
  { native: 28, address: 60, name: "Pong", name_en: "Pong", description: "Jugador 1: W/S. Jugador 2: \u2191/\u2193. Gana quien llegue a siete.", description_en: "Player 1: W/S. Player 2: \u2191/\u2193. First to seven wins.", group: "juegos" },
  { native: 29, address: 61, name: "Callej\xF3n", name_en: "Alley", description: "Un paseo por un callej\xF3n que contin\xFAa entre las pantallas.", description_en: "A walk down an alley that continues across the displays.", group: "panoramas" },
  { native: 30, address: 62, name: "Viaje en bici", name_en: "Bike ride", description: "El regreso de Albert Hofmann en 1943: el mundo se desborda cuanto m\xE1s r\xE1pido tecleas.", description_en: "Albert Hofmann's ride home in 1943: the faster you type, the more the world overflows.", group: "panoramas" },
  { native: 31, address: 63, name: "Callej\xF3n mexicano", name_en: "Mexican alley", description: "Diez rincones del barrio cambian de orden. Sigue al tren de carga, as\xF3mate al canal para ver la trajinera o busca al gato que se rob\xF3 el pescado.", description_en: "Explore ten neighborhoods in a changing order. Follow the freight train, spot a flower-decked trajinera on the canal or look for the cat that stole the fish.", group: "panoramas" },
  { native: 32, address: 64, name: "Fractales", name_en: "Fractals", description: "Sum\xE9rgete en cuatro espirales de Julia. Al teclear, el zoom se acelera. La acci\xF3n cambia de espiral.", description_en: "Dive into four Julia spirals. Typing speeds up the zoom. Use the action key to switch spirals.", group: "panoramas" }
];

// tools/display_preview/live/review-catalog.js
var described = new Map(catalog_default.map((s) => [s.native, s]));
var entries = [];
catalog.forEach((name, native) => {
  const s = described.get(native), address = s?.address ?? native;
  entries[address] = {
    id: address,
    native,
    name: designName(native),
    names: [name, designName(native, "en")],
    group: s?.group ?? "firmware",
    description: s ? tr(s.description, s.description_en) : "",
    combo: spans.includes(native)
  };
});
var activeEntries = entries.filter(Boolean);
var nativeId = (id) => entries[id]?.native ?? null;
var available = (id) => entries[id] !== void 0;
var catalog2 = entries.map((e) => e.name);

// tools/display_preview/live/wasm-worker.js
var compiled = /* @__PURE__ */ new Map();
var pairs = /* @__PURE__ */ new Map();
var stock = /* @__PURE__ */ new Map();
var activeSession = null;
var requests = 0;
var instancesCreated = 0;
var fields = [
  "battery",
  "usb",
  "ble",
  "profile",
  "bonded",
  "connected",
  "layer",
  "link",
  "wpm",
  "dark",
  "active",
  "keys",
  "paw",
  "now",
  "design",
  "modifiers",
  "keymap",
  "millivolts",
  "shared",
  "syncMs",
  "handLeft",
  "handRight",
  "syncLayer",
  "toss",
  "clock",
  "heat0",
  "heat1",
  "heat2",
  "lastKey",
  "life",
  "cell",
  "names0",
  "names1",
  "names2",
  "names3",
  "names4",
  "names5",
  "names6",
  "names7",
  "names8",
  "names9",
  "header",
  "band",
  "peerHeat0",
  "peerHeat1"
];
var designCount = entries.length;
var limits = [100, 1, 1, 4, 31, 31, 5, 1, 255, 1, 1, 4294967295, 1, 4294967295, designCount - 1, 255, 1, 6e3, 2, 4294967295, 1023, 1023, 5, 7, 4294967295, 4294967295, 4294967295, 255, 255, 15, 2, ...Array(10).fill(4294967295), 262143, 16777215, 134217727, 134217727];
var absent = { modifiers: 0, keymap: 0, millivolts: 0, shared: 0, syncMs: 0, handLeft: 0, handRight: 0, syncLayer: 0, toss: 0, clock: 0, heat0: 0, heat1: 0, heat2: 0, lastKey: 255, life: 0, cell: 0, names0: 0, names1: 0, names2: 0, names3: 0, names4: 0, names5: 0, names6: 0, names7: 0, names8: 0, names9: 0, header: 0, band: 0, peerHeat0: 0, peerHeat1: 0 };
var at = Object.fromEntries(fields.map((name, i) => [name, i]));
var automaton = 5;
function linked(values, left, right) {
  if (values[at.shared]) {
    values[at.shared] = left === right && values[at.link] ? 2 : 1;
    values[at.life] = values[at.life] & 12 | (left === automaton ? 1 : 0) | (right === automaton ? 2 : 0);
  }
  return values;
}
var metricNames = ["next_ms", "renders", "changes", "flushes", "bytes", "heap_peak_host_bytes", "allocations", "activity"];
function validate(values) {
  if (values.length !== fields.length || values.some((v, i) => !Number.isInteger(v) || v < 0 || v > limits[i])) throw Error("Estado de pantalla inv\xE1lido");
  if (!available(values[at.design])) throw Error("Dise\xF1o retirado del cat\xE1logo");
}
async function instance(profile, side, art = 1) {
  const name = `${profile}-${side}`;
  if (!compiled.has(name)) compiled.set(name, (async () => {
    const moduleURL = `./wasm/${name}.mjs`;
    const [factory2, response] = await Promise.all([import(moduleURL), fetch(new URL(`./wasm/${name}.wasm`, import.meta.url))]);
    if (!response.ok) throw Error("No se pudo cargar el firmware WebAssembly");
    return { factory: factory2.default, code: await WebAssembly.compile(await response.arrayBuffer()) };
  })());
  const { factory, code } = await compiled.get(name);
  const module = await factory({ instantiateWasm(imports, receive) {
    const result = new WebAssembly.Instance(code, imports);
    receive(result, code);
    return result.exports;
  } });
  if (profile === "companions") module._flan_ported_init();
  else module._flan_preview_init(art);
  instancesCreated++;
  return { module, art, profile };
}
function bytes(module, pointer) {
  return module.HEAPU8.slice(pointer, pointer + 1360);
}
async function ported(data) {
  if (data.release) {
    if (data.session === activeSession) {
      pairs.clear();
      activeSession = null;
    }
    return {};
  }
  const designs = data.designs;
  if (designs && (!Array.isArray(designs) || !designs.length || designs.length > designCount || new Set(designs).size !== designs.length || designs.some((i) => !Number.isInteger(i) || !available(i)))) throw Error("Selecci\xF3n inv\xE1lida");
  const slots = designs || ["pair"], commands = {};
  for (const side of ["left", "right"]) {
    commands[side] = fields.map((name) => name === "design" ? data[side][name] ?? (side === "left" ? 0 : 10) : data[side][name] ?? absent[name]);
    validate(commands[side]);
  }
  stock.clear();
  if (data.session !== activeSession) {
    pairs.clear();
    activeSession = data.session;
  }
  for (const slot of pairs.keys()) if (!slots.includes(slot)) pairs.delete(slot);
  const result = {};
  for (const slot of slots) {
    if (!pairs.has(slot)) pairs.set(slot, {});
    const pair = pairs.get(slot);
    result[slot] = {};
    for (const side of ["left", "right"]) {
      const values = commands[side].slice(), other = commands[side === "left" ? "right" : "left"][at.design];
      if (designs) values[at.design] = slot;
      const mine = values[at.design], beside = designs && data.together ? slot : other;
      linked(values, side === "left" ? mine : beside, side === "left" ? beside : mine);
      pair[side] ?? (pair[side] = await instance("companions", side));
      pair[side].design = mine;
      if (data.themes?.[slot]) values[at.dark] = Number(data.themes[slot] === "dark");
      const entry = pair[side], module = entry.module, start = performance.now();
      let pointer, metrics;
      if (data.boot) {
        const { variant, elapsed } = data.boot;
        if (!Number.isInteger(variant) || variant < 0 || variant > 2 || !Number.isInteger(elapsed) || elapsed < 0 || elapsed > 900) throw Error("Arranque inv\xE1lido");
        pointer = module._flan_ported_boot(variant, elapsed, values[at.dark], 1);
        metrics = { next_ms: 50, activity: 0, renders: 1, allocations: 0 };
      } else {
        const pet = data.pets?.[mine];
        let petStage;
        if (pet) petStage = module._flan_ported_pet(pet.age >>> 0, pet.active >>> 0, pet.stage ?? 255, pet.kind === "care" ? 1 : pet.kind === "dive" ? 2 : 0, pet.action || 0);
        values[at.design] = nativeId(mine);
        if (values[at.shared]) values[at.syncLayer] |= (nativeId(beside) ?? 0) << 8;
        module._flan_ported_game_pair(values[at.shared] ? mine === beside ? 2 : 1 : 0);
        module.HEAPU32.set(values, module._flan_ported_input() >>> 2);
        pointer = module._flan_ported_render(0);
        if (values[at.design] >= 26 && values[at.design] <= 28) {
          if (data.games?.overflow) module._flan_ported_game_pause(values[at.now]);
          else for (const event of data.games?.events || []) {
            if (Number.isInteger(event.at) && Number.isInteger(event.held) && event.held >= 0 && event.held <= 2047)
              module._flan_ported_game_input(event.at + values[at.clock] >>> 0, event.held);
          }
          if (data.games?.overflow || data.games?.events?.length) pointer = module._flan_ported_render(0);
        }
        const offset = module._flan_ported_metrics() >>> 2;
        metrics = Object.fromEntries(metricNames.map((name, i) => [name, module.HEAPU32[offset + i]]));
        if (values[at.design] >= 26 && values[at.design] <= 28) metrics.gameState = module._flan_ported_game_status();
        if (pet) Object.assign(metrics, { design: mine, petAge: pet.age, petActive: pet.active, petStage });
      }
      metrics.host_us = (performance.now() - start) * 1e3;
      const frame = bytes(module, pointer);
      result[slot][side] = { frame, metrics };
    }
    const left = pair.left, right = pair.right;
    if (!data.boot) {
      const a = left.module, b = right.module;
      let delivered = false;
      for (let n = 0; n < 16; n++) {
        const p = a._flan_ported_link_peek(commands.left[at.now]);
        if (!p) break;
        const wire = a.HEAPU32.slice(p >>> 2, (p >>> 2) + 3);
        const ok = b._flan_ported_link_receive(commands.right[at.now], ...wire);
        a._flan_ported_link_commit(commands.left[at.now], ok);
        delivered = true;
        if (!ok) break;
      }
      if (delivered) for (const side of ["left", "right"]) {
        const m = pair[side].module, frame = bytes(m, m._flan_ported_render(0)), offset = m._flan_ported_metrics() >>> 2;
        Object.assign(result[slot][side].metrics, Object.fromEntries(metricNames.map((name, i) => [name, m.HEAPU32[offset + i]])));
        if (nativeId(pair[side].design) >= 26 && nativeId(pair[side].design) <= 28) result[slot][side].metrics.gameState = m._flan_ported_game_status();
        result[slot][side].frame = frame;
      }
    }
  }
  return designs ? { designs: result } : result.pair;
}
async function original(data) {
  pairs.clear();
  activeSession = null;
  const result = {};
  for (const side of ["left", "right"]) {
    const s = data[side], values = fields.map((name) => ({ dark: 0, active: 1, keys: 0, paw: 0, now: 0, design: 0, ...absent, ...s, wpm: s.wpm.at(-1) })[name]);
    validate(values);
    if (s.layer > 3) throw Error("Los widgets originales usan el perfil Flan cl\xE1sico");
    if (!Array.isArray(s.wpm) || s.wpm.length !== 10 || s.wpm.some((v) => !Number.isInteger(v) || v < 0 || v > 255) || ![0, 1].includes(s.art)) throw Error("Historial inv\xE1lido");
    if (!stock.has(side) || stock.get(side).art !== s.art) stock.set(side, await instance("stock", side, s.art));
    const module = stock.get(side).module;
    module._flan_preview_state(s.battery, s.usb, s.ble, s.profile, s.bonded, s.connected, s.layer, s.link);
    for (const wpm of s.wpm) module._flan_preview_wpm(wpm);
    result[side] = { frame: bytes(module, module._flan_preview_render()) };
  }
  return result;
}
function stats() {
  const modules = [...new Set([...pairs.values()].flatMap((p) => Object.values(p).map((e) => e.module)).concat([...stock.values()].map((s) => s.module)))];
  return {
    engine: "wasm",
    workerCount: 1,
    instances: modules.length,
    linearMemoryBytes: modules.reduce((n, m) => n + m.HEAPU8.byteLength, 0),
    compiledModules: compiled.size,
    instancesCreated,
    requests
  };
}
var queue = Promise.resolve();
self.onmessage = ({ data: { id, kind, payload } }) => {
  queue = queue.then(async () => {
    try {
      const result = kind === "stats" ? stats() : kind === "stock" ? await original(payload) : await ported(payload);
      if (kind !== "stats" && !payload.release) requests++;
      const values = result.designs ? Object.values(result.designs).flatMap(Object.values) : Object.values(result);
      const transfer = values.filter((v) => v?.frame instanceof Uint8Array).map((v) => v.frame.buffer);
      self.postMessage({ id, result }, transfer);
    } catch (error) {
      self.postMessage({ id, error: error.message });
    }
  });
};
