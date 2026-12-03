// tools/display_preview/live/i18n.js
var KEY = "flan.lang";
var lang = "en";
try {
  if (localStorage.getItem(KEY) === "es") lang = "es";
} catch {
}
var tr = (es, en) => lang === "es" ? es : en;

// tools/display_preview/live/catalog.js
var catalog = ["Bongo Cat", "Ramiel", "Luna", "MAGI", "Conejito", "Vida", "Ninja Frog", "Sonar", "Topograf\xEDa", "Nutria", "Acuario", "Plasma", "Ojos", "Balanza", "Mapa de calor", "Ciudad", "3D", "Nutria \xB7 Retrato", "Nutria \xB7 Madre y cr\xEDa", "\xD3rbita", "Bosque", "Expreso", "Abismo", "Nutria", "Canales", "Para\xEDso", "Snake", "Rebote", "Pong", "Callej\xF3n", "Viaje en bici"];
var english = ["Bongo Cat", "Ramiel", "Luna", "MAGI", "Bunny", "Life", "Ninja Frog", "Sonar", "Topography", "Otter", "Aquarium", "Plasma", "Eyes", "Balance", "Heat map", "City", "3D", "Otter \xB7 Portrait", "Otter \xB7 Mother and pup", "Orbit", "Forest", "Express", "Abyss", "Otter", "Canals", "Paradise", "Snake", "Rebound", "Pong", "Alley", "Bike ride"];
var designName = (id, lang2) => lang2 === "en" ? english[id] : lang2 === "es" ? catalog[id] : tr(catalog[id], english[id]);
var spans = [0, 1, 2, 4, 5, 6, 8, 9, 10, 12, 13, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30];
var sideName = { left: tr("Izquierda", "Left"), right: tr("Derecha", "Right") };
var themeName = { light: tr("claro", "light"), dark: tr("oscuro", "dark") };

// design/proposals/panoramas-20261130/catalog.json
var catalog_default = [
  {
    id: 0,
    name: "\xD3rbita",
    name_en: "Orbit",
    description: "Observatorio y anillos con oclusi\xF3n orbital",
    description_en: "Observatory and rings with orbital occlusion",
    group: "panoramas",
    single: false,
    shortlisted: true,
    static: false
  },
  {
    id: 1,
    name: "Bosque",
    name_en: "Forest",
    description: "Bosque, arroyo y luci\xE9rnagas",
    description_en: "Forest, stream and fireflies",
    group: "panoramas",
    single: false,
    shortlisted: true,
    static: false
  },
  {
    id: 2,
    name: "Expreso",
    name_en: "Express",
    description: "Desde la ventanilla",
    description_en: "From the train window",
    group: "panoramas",
    single: false,
    shortlisted: true,
    static: false
  },
  {
    id: 3,
    name: "Abismo",
    name_en: "Abyss",
    description: "Descenso vertical",
    description_en: "Vertical descent",
    group: "panoramas",
    single: false,
    shortlisted: true,
    static: false
  },
  {
    id: 4,
    name: "Ruta infinita",
    name_en: "Endless road",
    description: "Perspectiva frontal",
    description_en: "Head-on perspective",
    group: "panoramas",
    single: false,
    shortlisted: false,
    static: false
  },
  {
    id: 5,
    name: "Pozo industrial",
    name_en: "Industrial shaft",
    description: "Fuga central",
    description_en: "Central vanishing point",
    group: "panoramas",
    single: false,
    shortlisted: false,
    static: false
  },
  {
    id: 6,
    name: "Caravana de arena",
    name_en: "Sand caravan",
    description: "Caravana lateral",
    description_en: "Caravan seen from the side",
    group: "panoramas",
    single: false,
    shortlisted: false,
    static: false
  },
  {
    id: 7,
    name: "Santuario suspendido",
    name_en: "Floating sanctuary",
    description: "Isom\xE9trica y cascadas",
    description_en: "Isometric view and waterfalls",
    group: "panoramas",
    single: false,
    shortlisted: false,
    static: false
  },
  {
    id: 8,
    name: "Frente de tormenta",
    name_en: "Storm front",
    description: "Costa y atm\xF3sfera",
    description_en: "Coast and atmosphere",
    group: "panoramas",
    single: false,
    shortlisted: false,
    static: false
  },
  {
    id: 9,
    name: "Relojer\xEDa",
    name_en: "Clockwork",
    description: "Engranajes, espiral y escape",
    description_en: "Gears, hairspring and escapement",
    group: "panoramas",
    single: false,
    shortlisted: false,
    static: false
  },
  {
    id: 10,
    name: "Bongo \xB7 Caja de ritmos",
    name_en: "Bongo \xB7 Drum machine",
    description: "Ritmo de tus teclas",
    description_en: "The rhythm of your keys",
    group: "bongo",
    single: false,
    shortlisted: false,
    static: false
  },
  {
    id: 11,
    name: "Bongo \xB7 Papel continuo",
    name_en: "Bongo \xB7 Paper roll",
    description: "Cada tecla deja una marca",
    description_en: "Every key leaves a mark",
    group: "bongo",
    single: false,
    shortlisted: false,
    static: false
  },
  {
    id: 12,
    name: "Bongo \xB7 Ovillo",
    name_en: "Bongo \xB7 Yarn ball",
    description: "Un juguete compartido",
    description_en: "A shared toy",
    group: "bongo",
    single: false,
    shortlisted: false,
    static: false
  },
  {
    id: 13,
    name: "N1 \xB7 Piedra y concha",
    name_en: "N1 \xB7 Stone and shell",
    description: "Flota sobre el lomo, abre la concha y se sumerge.",
    description_en: "Floats on its back, opens the shell and dives.",
    group: "nutrias",
    single: true,
    shortlisted: false,
    static: false
  },
  {
    id: 14,
    name: "N2 \xB7 Entre las olas",
    name_en: "N2 \xB7 Among the waves",
    description: "Retrato a ras del agua; el cuerpo queda bajo la superficie.",
    description_en: "Portrait at water level; the body stays below the surface.",
    group: "nutrias",
    single: true,
    shortlisted: false,
    static: false
  },
  {
    id: 15,
    name: "N3 \xB7 Siesta",
    name_en: "N3 \xB7 Nap",
    description: "Deriva y respira, con la piedra sobre la barriga.",
    description_en: "Drifts and breathes, with the stone on its belly.",
    group: "nutrias",
    single: true,
    shortlisted: false,
    static: false
  },
  {
    id: 16,
    name: "N4 \xB7 Madre y cr\xEDa",
    name_en: "N4 \xB7 Mother and pup",
    description: "La cr\xEDa descansa sobre su madre.",
    description_en: "The pup rests on its mother.",
    group: "nutrias",
    single: true,
    shortlisted: false,
    static: false
  },
  {
    id: 17,
    name: "Nutria",
    name_en: "Otter",
    description: "Flota panza arriba, trabaja la concha con su piedra y se sumerge.",
    description_en: "Floats belly up, works the shell with its stone and dives.",
    group: "nutrias",
    single: false,
    shortlisted: true,
    static: false
  },
  {
    id: 18,
    name: "Bongo \xB7 Mezclador",
    name_en: "Bongo \xB7 Mixer",
    description: "Agujas, mandos y faders responden al ritmo de las teclas.",
    description_en: "Needles, knobs and faders follow the rhythm of the keys.",
    group: "bongo",
    single: false,
    shortlisted: false,
    static: false
  },
  {
    id: 19,
    name: "Bongo \xB7 Mini piano",
    name_en: "Bongo \xB7 Mini piano",
    description: "Teclas, martillos y cuerdas responden juntos a cada golpe de Bongo.",
    description_en: "Keys, hammers and strings answer each of Bongo's strikes together.",
    group: "bongo",
    single: false,
    shortlisted: false,
    static: false
  },
  {
    id: 20,
    name: "Bongo \xB7 Percusi\xF3n de escritorio",
    name_en: "Bongo \xB7 Desk percussion",
    description: "Una taza y dos latas reciben golpes de un l\xE1piz.",
    description_en: "A pencil strikes a mug and two cans.",
    group: "bongo",
    single: false,
    shortlisted: false,
    static: false
  },
  {
    id: 21,
    name: "Bongo \xB7 P\xE9ndulos",
    name_en: "Bongo \xB7 Pendulums",
    description: "Un impulso se transmite entre las bolas y se amortigua hasta el reposo.",
    description_en: "An impulse passes between the balls and fades until they rest.",
    group: "bongo",
    single: false,
    shortlisted: false,
    static: false
  },
  {
    id: 22,
    name: "Astrolabio",
    name_en: "Astrolabe",
    description: "Tres anillos articulados rodean un n\xFAcleo; cada pantalla ofrece otro \xE1ngulo.",
    description_en: "Three jointed rings around a core; each display shows another angle.",
    group: "optica",
    single: false,
    shortlisted: false,
    static: false
  },
  {
    id: 23,
    name: "Cristal ensamblable",
    name_en: "Puzzle crystal",
    description: "Ocho piezas se separan y vuelven a cerrar un volumen.",
    description_en: "Eight pieces come apart and close a volume again.",
    group: "optica",
    single: false,
    shortlisted: false,
    static: false
  },
  {
    id: 24,
    name: "Escalera infinita",
    name_en: "Endless staircase",
    description: "Una peque\xF1a esfera recorre una escalera con una uni\xF3n imposible.",
    description_en: "A small sphere travels a staircase with an impossible joint.",
    group: "optica",
    single: false,
    shortlisted: false,
    static: false
  },
  {
    id: 25,
    name: "Esc\xE1ner f\xF3sil",
    name_en: "Fossil scanner",
    description: "Un corte secuencial descubre las c\xE1maras de una concha tridimensional.",
    description_en: "A sequential cut uncovers the chambers of a three-dimensional shell.",
    group: "optica",
    single: false,
    shortlisted: false,
    static: false
  },
  {
    id: 26,
    name: "Motor cin\xE9tico",
    name_en: "Kinetic engine",
    description: "Una biela conecta el volante con el pist\xF3n; el desplazamiento sale de su geometr\xEDa.",
    description_en: "A connecting rod links the flywheel to the piston; the motion comes from its geometry.",
    group: "optica",
    single: false,
    shortlisted: false,
    static: false
  },
  {
    id: 27,
    name: "Tejido \xF3ptico",
    name_en: "Optical weave",
    description: "Una trama tejida se pliega con ondas que atraviesan la superficie.",
    description_en: "A woven mesh folds with waves that cross its surface.",
    group: "optica",
    single: false,
    shortlisted: false,
    static: false
  },
  {
    id: 28,
    name: "N6 \xB7 Referencia original",
    name_en: "N6 \xB7 Original reference",
    description: "Recupera el arte R8 sin estrecharlo ni a\xF1adir tramado: flota, come y se sumerge.",
    description_en: "Brings back the R8 art without narrowing it or adding dithering: floats, eats and dives.",
    group: "nutrias",
    single: true,
    shortlisted: false,
    static: false
  },
  {
    id: 29,
    name: "Entre mareas",
    name_en: "Between tides",
    description: "Vista lateral completa, panza arriba; concha y piedra permanecen apoyadas.",
    description_en: "Full side view, belly up; shell and stone stay resting on it.",
    group: "nutrias",
    single: false,
    shortlisted: false,
    static: false
  },
  {
    id: 30,
    name: "N8 \xB7 Tres cuartos",
    name_en: "N8 \xB7 Three-quarter view",
    description: "Otra anatom\xEDa y perspectiva: aletas, torso y cola participan en el movimiento.",
    description_en: "Another anatomy and perspective: flippers, torso and tail join the movement.",
    group: "nutrias",
    single: true,
    shortlisted: false,
    static: false
  },
  {
    id: 31,
    name: "N9 \xB7 C\xE1mara submarina",
    name_en: "N9 \xB7 Underwater camera",
    description: "La c\xE1mara acompa\xF1a la inmersi\xF3n y el regreso, manteniendo el cuerpo dentro de la pantalla.",
    description_en: "The camera follows the dive and the return, keeping the body inside the display.",
    group: "nutrias",
    single: true,
    shortlisted: false,
    static: false
  },
  {
    id: 32,
    name: "N10 \xB7 Cuidado y v\xEDnculo",
    name_en: "N10 \xB7 Care and bond",
    description: "Una cr\xEDa con posturas propias: descansa sobre el vientre, recibe cuidados y busca a su madre.",
    description_en: "A pup with its own poses: rests on the belly, is cared for and looks for its mother.",
    group: "nutrias",
    single: true,
    shortlisted: false,
    static: false
  },
  {
    id: 33,
    name: "Bongo \xB7 Teatro de sombras",
    name_en: "Bongo \xB7 Shadow theater",
    description: "Un teatrino de papel: las teclas animan marionetas articuladas y cambian de acto.",
    description_en: "A paper puppet theater: keys move jointed puppets and change the act.",
    group: "bongo",
    single: false,
    shortlisted: false,
    static: false
  },
  {
    id: 34,
    name: "Bongo \xB7 Canicas",
    name_en: "Bongo \xB7 Marbles",
    description: "Al teclear se lanzan canicas; gravedad, rebotes y paletas dentro de una m\xE1quina de bolsillo.",
    description_en: "Typing launches marbles; gravity, bounces and flippers inside a pocket machine.",
    group: "bongo",
    single: false,
    shortlisted: false,
    static: false
  },
  {
    id: 35,
    name: "Bongo \xB7 Jard\xEDn lunar",
    name_en: "Bongo \xB7 Moon garden",
    description: "Las pulsaciones riegan un jard\xEDn en miniatura: brotes, hojas, una flor y visitas de una mariposa.",
    description_en: "Keystrokes water a miniature garden: sprouts, leaves, a flower and a visiting butterfly.",
    group: "bongo",
    single: false,
    shortlisted: false,
    static: false
  },
  {
    id: 36,
    name: "Canales",
    name_en: "Canals",
    description: "Muelles, puentes, barcas y una ciudad junto al agua",
    description_en: "Docks, bridges, boats and a city by the water",
    group: "panoramas",
    single: false,
    shortlisted: true,
    static: false
  },
  {
    id: 37,
    name: "Ciudad \xB7 V\xE9rtigo",
    name_en: "City \xB7 Vertigo",
    description: "Ca\xF1\xF3n urbano, tren elevado y tr\xE1fico a\xE9reo",
    description_en: "Urban canyon, elevated train and air traffic",
    group: "panoramas",
    single: false,
    shortlisted: false,
    static: false
  },
  {
    id: 38,
    name: "Para\xEDso",
    name_en: "Paradise",
    description: "Laguna tropical, oleaje, palmeras y vida junto a la orilla",
    description_en: "Tropical lagoon, surf, palm trees and life by the shore",
    group: "panoramas",
    single: false,
    shortlisted: true,
    static: false
  },
  {
    id: 39,
    name: "Snake",
    name_en: "Snake",
    description: "Flechas para girar; el tablero contin\xFAa entre las pantallas.",
    description_en: "Arrows to turn; the board continues across the displays.",
    group: "juegos",
    single: false,
    shortlisted: true,
    static: false
  },
  {
    id: 40,
    name: "Rebote",
    name_en: "Rebound",
    description: "Una barra continua. Mu\xE9vela con \u2190/\u2192 o A/D a trav\xE9s de las dos pantallas.",
    description_en: "One continuous paddle. Move it with \u2190/\u2192 or A/D across both displays.",
    group: "juegos",
    single: false,
    shortlisted: true,
    static: false
  },
  {
    id: 41,
    name: "Pong",
    name_en: "Pong",
    description: "Jugador 1: W/S. Jugador 2: \u2191/\u2193. Gana quien llegue a siete.",
    description_en: "Player 1: W/S. Player 2: \u2191/\u2193. First to seven wins.",
    group: "juegos",
    single: false,
    shortlisted: true,
    static: false
  },
  {
    id: 42,
    name: "Callej\xF3n",
    name_en: "Alley",
    description: "Un paseo por un callej\xF3n que contin\xFAa entre las pantallas.",
    description_en: "A walk down an alley that continues across the displays.",
    group: "panoramas",
    single: false,
    shortlisted: true,
    static: false
  },
  {
    id: 43,
    name: "Viaje en bici",
    name_en: "Bike ride",
    description: "El regreso de Albert Hofmann en 1943: el mundo se desborda cuanto m\xE1s r\xE1pido tecleas.",
    description_en: "Albert Hofmann's ride home in 1943: the faster you type, the more the world overflows.",
    group: "panoramas",
    single: false,
    shortlisted: true,
    static: false
  }
];

// tools/display_preview/live/review-catalog.js
var firmwareCount = 19;
var ported = { 0: 19, 1: 20, 2: 21, 3: 22, 17: 23, 36: 24, 38: 25, 39: 26, 40: 27, 41: 28, 42: 29, 43: 30 };
var nativeId = (id) => id < firmwareCount ? id : ported[id - firmwareCount] ?? null;
var entries = [
  ...catalog.slice(0, firmwareCount).map((name, id) => ({ id, native: id, name: designName(id), names: [name, designName(id, "en")], group: "firmware", combo: spans.includes(id), source: "firmware" })),
  ...catalog_default.map((s) => ({ ...s, name: tr(s.name, s.name_en), description: tr(s.description, s.description_en), names: [s.name, s.name_en], id: s.id + firmwareCount, study: s.id, combo: !s.single, native: ported[s.id] ?? null, source: ported[s.id] === void 0 ? "study" : "firmware" }))
];
var activeEntries = entries.filter((e) => e.source === "firmware" ? ![9, 17, 18].includes(e.id) : e.shortlisted);
var available = (id) => activeEntries.some((e) => e.id === id);
var catalog2 = entries.map((e) => e.name);
var filters = [["all", tr("Todos", "All")], ["shortlist", tr("Ideas elegidas", "Shortlist")], ["firmware", "Firmware"], ["panoramas", tr("Panor\xE1micas", "Panoramas")], ["bongo", "Bongo"], ["nutrias", tr("Nutrias", "Otters")]];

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
var renderable = (id) => id < firmwareCount || available(id);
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
  if (!renderable(values[at.design])) throw Error("Dise\xF1o retirado del cat\xE1logo");
}
async function instance(profile, side, art = 1) {
  const name = profile === "studies" ? "studies" : `${profile}-${side}`, base = profile === "studies" ? "studies" : "wasm", extension = profile === "studies" ? "js" : "mjs";
  if (!compiled.has(name)) compiled.set(name, (async () => {
    const moduleURL = `./${base}/${name}.${extension}`;
    const [factory2, response] = await Promise.all([import(moduleURL), fetch(new URL(`./${base}/${name}.wasm`, import.meta.url))]);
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
  else if (profile !== "studies") module._flan_preview_init(art);
  instancesCreated++;
  return { module, art, profile, lastHits: 0, lastHit: -1e4, action: 0 };
}
function bytes(module, pointer) {
  return module.HEAPU8.slice(pointer, pointer + 1360);
}
async function ported2(data) {
  if (data.release) {
    if (data.session === activeSession) {
      pairs.clear();
      activeSession = null;
    }
    return {};
  }
  const designs = data.designs;
  if (designs && (!Array.isArray(designs) || !designs.length || designs.length > designCount || new Set(designs).size !== designs.length || designs.some((i) => !Number.isInteger(i) || !renderable(i)))) throw Error("Selecci\xF3n inv\xE1lida");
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
      const isStudy = !data.boot && nativeId(mine) === null, profile = isStudy ? "studies" : "companions";
      if (isStudy) pair[side] = Object.values(pair).find((e) => e.profile === "studies" && e.design === mine) || await instance(profile, side);
      else if (!pair[side] || pair[side].profile !== profile) pair[side] = await instance(profile, side);
      pair[side].design = mine;
      if (data.themes?.[slot]) values[at.dark] = Number(data.themes[slot] === "dark");
      const entry = pair[side], module = entry.module, start = performance.now();
      if (isStudy) {
        const powered = (c) => !!c[at.usb] || c[at.battery] >= 10;
        const peer = side === "left" ? "right" : "left";
        const powerMask = (powered(values) ? side === "left" ? 1 : 2 : 0) | (mine === beside && powered(commands[peer]) ? peer === "left" ? 1 : 2 : 0);
        module._proposal_world_power(powerMask);
      }
      let pointer, metrics;
      if (data.boot) {
        const { variant, elapsed } = data.boot;
        if (!Number.isInteger(variant) || variant < 0 || variant > 2 || !Number.isInteger(elapsed) || elapsed < 0 || elapsed > 900) throw Error("Arranque inv\xE1lido");
        pointer = module._flan_ported_boot(variant, elapsed, values[at.dark], 1);
        metrics = { next_ms: 50, activity: 0, renders: 1, allocations: 0 };
      } else if (isStudy) {
        const id = mine - firmwareCount, now = values[at.now], hits = commands.left[at.keys] + (commands.left[at.link] ? 0 : commands.right[at.keys]) >>> 0;
        if (hits !== entry.lastHits) {
          entry.lastHits = hits;
          entry.lastHit = now;
        }
        module.HEAPU32.set(values, module._proposal_live_input() >>> 2);
        module._proposal_key_age(Math.min(1e4, Math.max(0, now - entry.lastHit)));
        const pet = data.pets?.[mine];
        if (pet) {
          module._proposal_pet_restore(pet.age >>> 0, pet.active >>> 0);
          module._proposal_pet_stage(pet.stage ?? 255);
          if (pet.action && pet.action !== entry.action) {
            entry.action = pet.action;
            if (pet.kind === "dive") module._proposal_pet_dive(id === 17 ? 5 : id - 28, now);
            else if (pet.kind === "care") module._proposal_pet_care(now);
          }
        }
        if (id >= 39 && id <= 41) {
          const game = data.games || {}, fresh = game.serial !== entry.gameSerial;
          entry.gameSerial = game.serial;
          const pressed = fresh ? (game.pressed || 0) & 2047 : 0;
          module._proposal_game_edges(pressed);
          module._proposal_game_input(((game.held || 0) | pressed) & 2047);
        }
        module._proposal_render_live(id, Number(side === "right"), now, hits);
        pointer = module._proposal_pixels();
        const gameState = id >= 39 && id <= 41 ? module._proposal_game_status() : null;
        metrics = { next_ms: entries[mine].static ? 0 : module._proposal_next_ms(), activity: module._proposal_activity(), renders: 1, allocations: 0, studyId: mine, petAge: module._proposal_pet_age(), petActive: module._proposal_pet_active(), petStage: module._proposal_pet_phase(), gameState };
      } else {
        const pet = data.pets?.[mine];
        let petStage;
        if (pet) petStage = module._flan_ported_pet(pet.age >>> 0, pet.active >>> 0, pet.stage ?? 255, pet.kind === "care" ? 1 : pet.kind === "dive" ? 2 : 0, pet.action || 0);
        values[at.design] = nativeId(mine);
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
        if (pet) Object.assign(metrics, { studyId: mine, petAge: pet.age, petActive: pet.active, petStage });
      }
      metrics.host_us = (performance.now() - start) * 1e3;
      const frame = bytes(module, pointer);
      if (isStudy) for (let i = 0; i < frame.length; i++) {
        let b = frame[i];
        b = b >>> 4 | b << 4 & 240;
        b = b >>> 2 & 51 | b << 2 & 204;
        frame[i] = b >>> 1 & 85 | b << 1 & 170;
      }
      result[slot][side] = { frame, metrics };
    }
    const left = pair.left, right = pair.right;
    if (!data.boot && left?.profile === "companions" && right?.profile === "companions") {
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
      const result = kind === "stats" ? stats() : kind === "stock" ? await original(payload) : await ported2(payload);
      if (kind !== "stats" && !payload.release) requests++;
      const values = result.designs ? Object.values(result.designs).flatMap(Object.values) : Object.values(result);
      const transfer = values.filter((v) => v?.frame instanceof Uint8Array).map((v) => v.frame.buffer);
      self.postMessage({ id, result }, transfer);
    } catch (error) {
      self.postMessage({ id, error: error.message });
    }
  });
};
