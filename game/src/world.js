// world.js — the whale, its five districts, and everything placed on its back.
// The world is one long flying whale: tail reef in the west, lighthouse on the
// head in the east. x runs tail(0) -> head(5200), z is depth lane -1..1.

export const WORLD = { minX: 90, maxX: 5080, name: 'Whalebound City' };

export const DISTRICTS = [
  { id: 'reef',   name: 'Tail Reef',    x0: 60,   x1: 950,  sky: 'dusk',  tint: '#7b4fa6' },
  { id: 'harbor', name: 'Fin Harbor',   x0: 950,  x1: 1900, sky: 'day',   tint: '#2e8fb8' },
  { id: 'market', name: 'Spine Market', x0: 1900, x1: 3250, sky: 'day',   tint: '#e2703a' },
  { id: 'engine', name: 'Heart Engine', x0: 3250, x1: 4100, sky: 'day',   tint: '#b8862e' },
  { id: 'head',   name: 'Head Lighthouse', x0: 4100, x1: 5200, sky: 'day', tint: '#d94f5c' },
];

export function districtAt(x) {
  return DISTRICTS.find(d => x >= d.x0 && x < d.x1) || DISTRICTS[DISTRICTS.length - 1];
}

// Height of the whale's back above the cloud sea, in world pixels.
export function spineHeight(x) {
  const bump = (c, w, h) => h * Math.exp(-((x - c) ** 2) / (2 * w * w));
  const h = 120 + bump(700, 700, 90) + bump(2600, 1300, 210) + bump(4650, 620, 300)
       - bump(4050, 260, 70);
  // taper to a rounded nose and tail tip instead of a cliff
  const end = Math.min(1, Math.max(0, Math.min(x, 5200 - x) / 300));
  return 30 + (h - 30) * (end * end * (3 - 2 * end));
}
// How deep the belly hangs below the back at x (0 at tail tip and nose).
export function bellyDepth(x) {
  const t = Math.min(1, Math.max(0, x / 5200));
  return 560 * Math.sin(Math.PI * Math.pow(t, 0.82)) ** 0.9 + 40;
}

// Deterministic scatter so every visit (and every screenshot) sees the same city.
export function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

const HOUSE_COLORS = ['#f6e3c5', '#f9c784', '#a8dadc', '#f4a7b9', '#cdeac0', '#ffe5d9', '#b8c0ff', '#ffd6a5'];
const ROOF_COLORS = ['#c1443c', '#2a7f8f', '#e2703a', '#5b5ea6', '#3d8b6d', '#a4133c'];

export function buildCity() {
  const rnd = seeded(20261225);
  const buildings = [], trees = [], lamps = [], stalls = [];
  for (const d of DISTRICTS) {
    if (d.id === 'reef' || d.id === 'head') continue; // reef is coral, head is the lighthouse
    for (let x = d.x0 + 90; x < d.x1 - 60; x += 105 + rnd() * 70) {
      const back = rnd() < 0.55;
      buildings.push({
        x, z: back ? -0.72 - rnd() * 0.2 : 0.62 + rnd() * 0.28,
        w: 92 + rnd() * 66, h: (190 + rnd() * 230) * (back ? 1 : 0.52),
        color: HOUSE_COLORS[(rnd() * HOUSE_COLORS.length) | 0],
        roof: ROOF_COLORS[(rnd() * ROOF_COLORS.length) | 0],
        seed: (rnd() * 1e9) | 0, district: d.id,
      });
    }
  }
  for (let x = 240; x < 5050; x += 150 + rnd() * 190) {
    trees.push({ x, z: (rnd() < 0.5 ? -1 : 1) * (0.35 + rnd() * 0.55), s: 0.8 + rnd() * 0.7,
                 kind: x < 1000 ? 'coral' : 'pine', seed: (rnd() * 1e9) | 0 });
  }
  for (let x = 320; x < 5000; x += 340) lamps.push({ x, z: (x / 340) % 2 ? 0.34 : -0.34 });
  for (let x = 2050; x < 3200; x += 230 + rnd() * 60)
    stalls.push({ x, z: 0.55, color: ROOF_COLORS[(rnd() * ROOF_COLORS.length) | 0], seed: (rnd() * 1e9) | 0 });
  return { buildings, trees, lamps, stalls };
}

export const LANDMARKS = [
  { id: 'dome',      name: 'Coral Dome',    x: 560,  z: -0.55 },
  { id: 'fin',       name: 'Great Fin',     x: 1450, z: 0.9 },
  { id: 'clock',     name: 'Spine Clock',   x: 2620, z: -0.78 },
  { id: 'gears',     name: 'Heart Gears',   x: 3680, z: -0.7 },
  { id: 'lighthouse',name: 'Lighthouse',    x: 4720, z: -0.35 },
  { id: 'eye',       name: 'The Great Eye', x: 4980, z: 0.55 },
];

export const NPCS = [
  { id: 'mayor',    name: 'Mayor Brine',   x: 2520, z: 0.45, coat: '#7b2d8b', hat: 'top',   big: 1.12 },
  { id: 'fisher',   name: 'Fisher Wren',   x: 1280, z: 0.5,  coat: '#2a7f8f', hat: 'cap',   big: 1.0 },
  { id: 'engineer', name: 'Engineer Cog',  x: 3620, z: 0.45, coat: '#b8862e', hat: 'gear',  big: 1.0 },
  { id: 'keeper',   name: 'Keeper Luma',   x: 4520, z: 0.4,  coat: '#d94f5c', hat: 'hood',  big: 1.0 },
  { id: 'kid',      name: 'Pip',           x: 2280, z: 0.7,  coat: '#3d8b6d', hat: 'cap',   big: 0.72 },
];

export const BELLS = [
  { id: 'bell-reef',   x: 620,  z: 0.35, where: 'Tail Reef' },
  { id: 'bell-harbor', x: 1560, z: -0.3, where: 'Fin Harbor' },
  { id: 'bell-engine', x: 3880, z: 0.3,  where: 'Heart Engine' },
];

export const LANTERNS = [420, 1180, 2140, 2980, 3420, 4280].map((x, i) => ({ id: 'lamp' + i, x, z: i % 2 ? -0.5 : 0.55 }));

export const CRABS = [820, 1720, 2360, 3120, 3980, 4380].map((x, i) => ({ id: 'crab' + i, x, z: i % 2 ? 0.5 : -0.45 }));

export const SCOOTER = { x: 2820, z: 0.72 };
