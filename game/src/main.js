// main.js — Whalebound City: an open world on the back of a flying whale.
// Walk or ride the cloud scooter from Tail Reef to the Head Lighthouse,
// gather the three Song Bells, then drive off Vesskar the storm eel.
// Controls: WASD/arrows move · Shift sprint · mouse aim, click/J shoot ·
// E talk · F ride scooter · M map · wheel zoom · R restart.

import { WORLD, DISTRICTS, LANDMARKS, NPCS, BELLS, LANTERNS, CRABS, SCOOTER,
         buildCity, districtAt } from './world.js';
import { VIEW, makeCamera, project, drawSky, drawCloudSea, drawWhale, drawRoute,
         drawPathStones, drawSignpost, drawBuilding, drawTree, drawLamp, drawStall, drawLandmark } from './render.js';
import { drawPerson, drawSpeech, drawCrab, drawScooter, drawBell, drawLantern, drawEel } from './actors.js';
import { drawObjective, drawHearts, drawControlsHint, drawBossBar, drawMinimap,
         drawFullMap, drawBanner, drawVictory, drawDistrictToast } from './hud.js';
import { initAudio, sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const city = buildCity();
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');

const state = {
  t: 0, cam: makeCamera(), mood: 'day', stage: 0, bells: 0, coins: 0,
  level: 1, xp: 0, lanternsGot: 0, crabsBeat: 0,
  hero: { x: 2160, z: 0.62, face: 1, hp: 5, maxHp: 5, moving: false, aiming: false,
          coat: '#1d7a8c', scarf: true, staff: true, hurtCd: 0, big: 1.15 },
  scooter: { ...SCOOTER, face: 1 }, mounted: false,
  npcs: NPCS.map(n => ({ ...n, face: -1, phase: n.x })),
  bellsLeft: BELLS.map(b => ({ ...b })),
  lanternsLeft: LANTERNS.map(l => ({ ...l })),
  crabs: CRABS.map((c, i) => ({ ...c, hp: 3, maxHp: 3, phase: i * 1.7, home: c.x })),
  eel: null, bolts: [], orbs: [], particles: [],
  speech: null, mapOpen: false, district: '', toast: 0, won: false, dead: false,
  shootCd: 0,
};
const keys = new Set();
const mouse = { x: 900, y: 360, down: false };

function objective() {
  const h = state.hero;
  if (state.stage === 0) return { line: 'Talk to Mayor Brine', sub: 'Spine Market — follow the gold route', x: 2520 };
  if (state.stage === 1) {
    const near = state.bellsLeft.slice().sort((a, b) =>
      Math.abs(a.x - h.x) - Math.abs(b.x - h.x))[0];
    return { line: `Find the Song Bells  ${state.bells}/3`,
             sub: near ? `Next bell: ${near.where}` : '', x: near ? near.x : h.x };
  }
  if (state.stage === 2) return { line: 'Bring the bells to Engineer Cog', sub: 'Heart Engine, east along the spine', x: 3620 };
  if (state.stage === 3) return { line: 'Reach the Head Lighthouse!', sub: 'Keeper Luma is waiting by the Great Eye', x: 4520 };
  if (state.stage === 4) return { line: 'Drive off Vesskar!', sub: 'Click / J to shoot lantern bolts', x: state.eel ? state.eel.x : 4800 };
  return { line: 'The whale sings again!', sub: 'Free-roam the whole city — M for the map', x: null };
}

// Keeper level: bells, lanterns, crabs and quests all earn XP.
function gainXp(n) {
  state.xp += n;
  while (state.xp >= state.level * 40) {
    state.xp -= state.level * 40;
    state.level++;
    state.hero.hp = Math.min(state.hero.maxHp, state.hero.hp + 1);
    burst(state.hero.x, state.hero.z, 200, '#4dd0c4', 30);
    sfx.lantern();
  }
}
function xpFrac() { return state.xp / (state.level * 40); }
function inventoryLine() {
  return `🎒 INVENTORY   🔔 Song Bells ${state.bells}/3   🏮 Lanterns ${state.lanternsGot}/6` +
         `   ◉ ${state.coins} coins   🛵 Cloud Scooter   ⭐ LV ${state.level}`;
}

function say(npc, lines, secs = 4.5) {
  state.speech = { npc, lines, until: state.t + secs };
  sfx.talk();
}

function burst(x, z, lift, color, n = 16) {
  for (let i = 0; i < n; i++)
    state.particles.push({ x, z, lift, vx: (Math.random() - 0.5) * 260,
      vl: Math.random() * 240, life: 0.7 + Math.random() * 0.5, color });
}

function talkTo(npc) {
  const s = state.stage;
  if (npc.id === 'mayor') {
    if (s === 0) {
      state.stage = 1;
      say(npc, ['Our whale has lost her song!', 'Bring me 3 Song Bells — 0 of 3.']);
    } else if (s === 1) say(npc, [`The Song Bells! You have ${state.bells} of 3.`,
      state.bells === 2 ? 'One more — you can do it!' : 'Tail Reef, Fin Harbor, Heart Engine.']);
    else say(npc, ['The whole city rides on her back.', 'Mind the crabs, little keeper.']);
  } else if (npc.id === 'engineer') {
    if (s === 2) {
      state.stage = 3;
      say(npc, ['Three bells! The Heart Engine hums!', 'Now hurry — Keeper Luma at the Lighthouse!']);
    } else if (s < 2) say(npc, ['The Heart Gears turn the whale\'s song.', 'Bring me 3 Song Bells to tune them.']);
    else say(npc, ['Gears singing, steam up. Beautiful.']);
  } else if (npc.id === 'keeper') {
    if (s === 3) {
      state.stage = 4; state.mood = 'storm';
      state.eel = { x: 4860, z: -0.1, lift: 330, hp: 30, maxHp: 30, shootCd: 2.2 };
      sfx.roar();
      say(npc, ['VESSKAR! The storm eel is here!', 'Shoot it with your lantern — click / J!'], 5);
    } else if (s < 3) say(npc, ['I keep the light on the whale\'s head.', 'Mayor Brine in the Market needs you.']);
    else say(npc, ['The light is safe. Thank you.']);
  } else if (npc.id === 'fisher') {
    say(npc, ['I fish the cloud sea off the Great Fin.', 'A Song Bell rings somewhere in Fin Harbor…']);
  } else {
    say(npc, ['We live on a WHALE! A flying one!', 'Press F by the scooter — it rides clouds!']);
  }
}

function hurtHero(n) {
  const h = state.hero;
  if (h.hurtCd > 0 || state.won) return;
  h.hp -= n; h.hurtCd = 1.1; state.cam.shake = 9; sfx.hurt();
  burst(h.x, h.z, 130, '#ff5d7a', 12);
  if (h.hp <= 0) { state.dead = true; }
}

function shoot() {
  const h = state.hero;
  if (state.shootCd > 0) return;
  state.shootCd = 0.24; h.aiming = true; sfx.shoot();
  const targetX = state.cam.x + (mouse.x - VIEW.w / 2) / state.cam.zoom;
  const dir = Math.sign(targetX - h.x) || h.face;
  h.face = dir;
  state.bolts.push({ x: h.x + dir * 60, z: h.z, lift: 150,
                     vx: dir * 880, vl: (360 - mouse.y) * 1.1 });
}

function update(dt) {
  state.t += dt;
  const h = state.hero, t = state.t;
  state.shootCd = Math.max(0, state.shootCd - dt);
  h.hurtCd = Math.max(0, h.hurtCd - dt);
  if (state.dead) return; // after victory the city stays open for free-roam

  // --- movement: on foot, sprinting, or riding the cloud scooter
  const speed = state.mounted ? 640 : (keys.has('shift') ? 470 : 305);
  let dx = 0, dz = 0;
  if (keys.has('a') || keys.has('arrowleft')) dx -= 1;
  if (keys.has('d') || keys.has('arrowright')) dx += 1;
  if (keys.has('w') || keys.has('arrowup')) dz -= 1;
  if (keys.has('s') || keys.has('arrowdown')) dz += 1;
  h.moving = dx !== 0 || dz !== 0;
  if (dx) h.face = Math.sign(dx);
  h.x = Math.min(WORLD.maxX, Math.max(WORLD.minX, h.x + dx * speed * dt));
  h.z = Math.min(0.92, Math.max(-0.92, h.z + dz * dt * (state.mounted ? 0.85 : 1.15)));
  if (state.mounted) { state.scooter.x = h.x; state.scooter.z = h.z; state.scooter.face = h.face; }
  if (mouse.down || keys.has('j')) shoot(); else if (state.shootCd <= 0) h.aiming = false;

  // --- camera follows, looking a little toward the mouse
  const lookX = h.x + h.face * 130 + (mouse.x - VIEW.w / 2) * 0.16 / state.cam.zoom;
  state.cam.x += (lookX - state.cam.x) * Math.min(1, dt * 3.2);
  state.cam.shake = Math.max(0, state.cam.shake - dt * 26);

  // --- district mood + toast
  const d = districtAt(h.x);
  if (d.name !== state.district) {
    if (state.district) state.toast = 2.6;
    state.district = d.name;
  }
  state.toast = Math.max(0, state.toast - dt);
  if (state.stage !== 4) state.mood = d.sky;

  // --- pickups
  for (const b of [...state.bellsLeft]) {
    if (Math.abs(b.x - h.x) < 95 && Math.abs(b.z - h.z) < 0.55) {
      state.bellsLeft = state.bellsLeft.filter(q => q !== b);
      state.bells++; sfx.bell(); gainXp(40); burst(b.x, b.z, 150, '#ffd94d', 26);
      if (state.bells >= 3 && state.stage === 1) state.stage = 2;
    }
  }
  for (const l of [...state.lanternsLeft]) {
    if (Math.abs(l.x - h.x) < 80 && Math.abs(l.z - h.z) < 0.5) {
      state.lanternsLeft = state.lanternsLeft.filter(q => q !== l);
      state.coins += 5; state.lanternsGot++; gainXp(15);
      sfx.lantern(); burst(l.x, l.z, 130, '#ff9e5e', 14);
    }
  }

  // --- crabs scuttle toward the hero and pinch
  for (const c of state.crabs) {
    const near = Math.abs(c.x - h.x) < 430;
    const goal = near ? h.x : c.home + Math.sin(t * 0.4 + c.phase) * 130;
    c.x += Math.sign(goal - c.x) * Math.min(Math.abs(goal - c.x), (near ? 118 : 46) * dt);
    if (Math.abs(c.x - h.x) < 78 && Math.abs(c.z - h.z) < 0.42) hurtHero(1);
  }

  // --- bolts
  for (const b of [...state.bolts]) {
    b.x += b.vx * dt; b.lift += b.vl * dt; b.vl -= 130 * dt;
    let dead = b.lift < -40 || Math.abs(b.x - h.x) > 1500;
    for (const c of [...state.crabs]) {
      if (Math.abs(c.x - b.x) < 72 && Math.abs(c.z - b.z) < 0.5 && b.lift < 130) {
        c.hp--; dead = true; sfx.hit(); burst(c.x, c.z, 80, '#ff8fa3', 12);
        if (c.hp <= 0) {
          state.crabs = state.crabs.filter(q => q !== c);
          state.coins += 8; state.crabsBeat++; gainXp(20);
          burst(c.x, c.z, 90, '#ffd94d', 22);
        }
      }
    }
    const e = state.eel;
    if (e && Math.abs(e.x - 60 - b.x) < 190 && b.lift > e.lift - 190 && b.lift < e.lift + 190) {
      e.hp--; dead = true; sfx.hit(); state.cam.shake = Math.max(state.cam.shake, 4);
      burst(b.x, e.z, b.lift, '#a7f3ea', 14);
      if (e.hp <= 0) {
        state.eel = null; state.stage = 5; state.won = true; state.mood = 'day';
        gainXp(120); sfx.win(); burst(h.x, h.z, 220, '#ffd94d', 60);
      }
    }
    if (dead) state.bolts = state.bolts.filter(q => q !== b);
  }

  // --- Vesskar hovers, lunges and spits storm orbs
  const e = state.eel;
  if (e) {
    e.x = 4840 + Math.sin(t * 0.55) * 150;
    e.lift = 330 + Math.sin(t * 1.7) * 62;
    e.shootCd -= dt;
    if (e.shootCd <= 0) {
      e.shootCd = 1.7;
      state.orbs.push({ x: e.x - 170, z: e.z, lift: e.lift - 30,
                        vx: (h.x - (e.x - 170)) * 0.62, vl: (120 - (e.lift - 30)) * 0.62 });
    }
    if (Math.abs(e.x - 120 - h.x) < 170 && e.lift < 240) hurtHero(1);
  }
  for (const o of [...state.orbs]) {
    o.x += o.vx * dt; o.lift += o.vl * dt;
    if (Math.abs(o.x - h.x) < 62 && o.lift > 30 && o.lift < 240) {
      hurtHero(1); state.orbs = state.orbs.filter(q => q !== o);
    } else if (o.lift < -30 || Math.abs(o.x - h.x) > 1800) {
      state.orbs = state.orbs.filter(q => q !== o);
    }
  }

  for (const p of [...state.particles]) {
    p.x += p.vx * dt; p.lift += p.vl * dt; p.vl -= 320 * dt; p.life -= dt;
    if (p.life <= 0) state.particles = state.particles.filter(q => q !== p);
  }
  if (state.speech && t > state.speech.until) state.speech = null;
}

// Harbor cloud-boats and waterfalls off the fin and tail: pure set dressing.
function drawDressing(ctx, cam, t) {
  for (const bx of [1080, 1330, 1760]) {
    const p = project(cam, bx, 0.98, -120 + Math.sin(t * 0.8 + bx) * 10);
    if (p.x < -220 || p.x > VIEW.w + 220) continue;
    const s = p.s;
    ctx.fillStyle = '#8a5a33';
    ctx.beginPath();
    ctx.moveTo(p.x - 86 * s, p.y); ctx.lineTo(p.x + 86 * s, p.y);
    ctx.lineTo(p.x + 52 * s, p.y + 40 * s); ctx.lineTo(p.x - 52 * s, p.y + 40 * s);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#5d3a1a'; ctx.lineWidth = 6 * s;
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x, p.y - 128 * s); ctx.stroke();
    ctx.fillStyle = '#fff8e7';
    ctx.beginPath();
    ctx.moveTo(p.x + 6 * s, p.y - 124 * s); ctx.lineTo(p.x + 6 * s, p.y - 14 * s);
    ctx.lineTo(p.x + 66 * s, p.y - 14 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e63946';
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - 128 * s); ctx.lineTo(p.x + 40 * s, p.y - 116 * s);
    ctx.lineTo(p.x, p.y - 104 * s); ctx.closePath(); ctx.fill();
  }
  // waterfall spilling off the tail reef into the cloud sea
  const wp = project(cam, 330, 0.85);
  if (wp.x > -200 && wp.x < VIEW.w + 200) {
    const g = ctx.createLinearGradient(0, wp.y, 0, wp.y + 330 * cam.zoom);
    g.addColorStop(0, 'rgba(180,235,255,0.85)'); g.addColorStop(1, 'rgba(180,235,255,0.05)');
    ctx.fillStyle = g;
    ctx.fillRect(wp.x - 26 * cam.zoom, wp.y, 52 * cam.zoom, 330 * cam.zoom);
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (let i = 0; i < 5; i++) {
      const ph = (t * 0.9 + i * 0.21) % 1;
      ctx.beginPath();
      ctx.arc(wp.x + Math.sin(i * 7) * 20 * cam.zoom, wp.y + ph * 320 * cam.zoom,
              (5 + ph * 9) * cam.zoom, 0, 7); ctx.fill();
    }
  }
}

function drawRain(ctx, t) {
  ctx.strokeStyle = 'rgba(190,225,245,0.55)'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i < 130; i++) {
    const x = ((i * 173 + t * 420) % 1400) - 60;
    const y = ((i * 291 + t * 900) % 860) - 30;
    ctx.moveTo(x, y); ctx.lineTo(x - 9, y + 30);
  }
  ctx.stroke();
}

function draw() {
  const { cam, t, mood, hero: h } = state;
  ctx.save();
  if (cam.shake > 0)
    ctx.translate((Math.random() - 0.5) * cam.shake, (Math.random() - 0.5) * cam.shake);
  drawSky(ctx, cam, mood, t);
  drawCloudSea(ctx, cam, mood, t, false);
  drawWhale(ctx, cam, mood, t);
  drawDressing(ctx, cam, t);
  drawPathStones(ctx, cam);
  drawSignpost(ctx, cam, 980, 'Tail Reef', 'Spine Market');
  drawSignpost(ctx, cam, 2620, 'Fin Harbor', 'Heart Engine');
  drawSignpost(ctx, cam, 4080, 'Spine Market', 'Lighthouse');
  const obj = objective();
  if (obj.x != null && state.stage !== 4) drawRoute(ctx, cam, h.x, obj.x, t);

  // everything standing on the whale, far lane first
  const items = [];
  for (const b of city.buildings) items.push({ z: b.z, fn: () => drawBuilding(ctx, cam, b, mood) });
  for (const tr of city.trees) items.push({ z: tr.z, fn: () => drawTree(ctx, cam, tr, mood, t) });
  for (const l of city.lamps) items.push({ z: l.z, fn: () => drawLamp(ctx, cam, l, mood, t) });
  for (const st of city.stalls) items.push({ z: st.z, fn: () => drawStall(ctx, cam, st) });
  for (const lm of LANDMARKS) items.push({ z: lm.z, fn: () => drawLandmark(ctx, cam, lm, mood, t, mood !== 'day' || state.stage >= 3) });
  for (const l of state.lanternsLeft) items.push({ z: l.z, fn: () => drawLantern(ctx, cam, l, t) });
  for (const b of state.bellsLeft) items.push({ z: b.z, fn: () => drawBell(ctx, cam, b, t) });
  for (const n of state.npcs) items.push({ z: n.z, fn: () => drawPerson(ctx, cam, n, t) });
  for (const c of state.crabs) items.push({ z: c.z, fn: () => drawCrab(ctx, cam, c, t) });
  if (state.eel) items.push({ z: state.eel.z, fn: () => drawEel(ctx, cam, state.eel, t) });
  items.push({ z: state.scooter.z, fn: () => drawScooter(ctx, cam, state.scooter, t) });
  items.push({ z: h.z + 0.01, fn: () => {
    const heroDraw = { ...h, lift: state.mounted ? 92 : 0,
                       phase: 0, name: null };
    if (h.hurtCd > 0 && (t * 14) % 2 < 1) ctx.globalAlpha = 0.45;
    drawPerson(ctx, cam, heroDraw, t);
    ctx.globalAlpha = 1;
  } });
  items.sort((a, b) => a.z - b.z).forEach(i => i.fn());

  // bolts, orbs, particles
  for (const b of state.bolts) {
    const p = project(cam, b.x, b.z, b.lift);
    ctx.fillStyle = 'rgba(255,217,77,0.4)';
    ctx.beginPath(); ctx.arc(p.x, p.y, 22, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffe9a3';
    ctx.beginPath(); ctx.arc(p.x, p.y, 10, 0, 7); ctx.fill();
  }
  for (const o of state.orbs) {
    const p = project(cam, o.x, o.z, o.lift);
    ctx.fillStyle = 'rgba(94,234,212,0.4)';
    ctx.beginPath(); ctx.arc(p.x, p.y, 30, 0, 7); ctx.fill();
    ctx.fillStyle = '#a7f3ea';
    ctx.beginPath(); ctx.arc(p.x, p.y, 15, 0, 7); ctx.fill();
  }
  for (const p of state.particles) {
    const q = project(cam, p.x, p.z, p.lift);
    ctx.globalAlpha = Math.min(1, p.life * 1.6);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(q.x, q.y, 6, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (mood === 'storm') drawRain(ctx, t);
  drawCloudSea(ctx, cam, mood, t, true);
  ctx.restore();

  // --- HUD
  const mapState = { heroX: h.x, objectiveX: obj.x, district: state.district,
                     objectiveLine: '★ ' + obj.line + (obj.sub ? ' — ' + obj.sub : ''),
                     inventoryLine: inventoryLine() };
  if (state.mapOpen) { drawFullMap(ctx, mapState, t); return; }
  if (state.eel && !state.won)
    drawBossBar(ctx, '⚡ VESSKAR, THE STORM EEL ⚡', state.eel.hp / state.eel.maxHp);
  else if (!state.won)
    drawObjective(ctx, 'Whalebound City — ' + state.district, obj.line, obj.sub);
  if (!state.eel || state.won) drawMinimap(ctx, mapState, t);
  drawHearts(ctx, h.hp, h.maxHp, state.coins, state.bells, state.level, xpFrac());
  drawControlsHint(ctx, state.mounted
    ? 'WASD ride · F hop off · M map'
    : 'WASD move · E talk · F scooter · Click shoot · M map');
  drawDistrictToast(ctx, state.district, state.toast);
  if (state.speech) {
    const p = project(cam, state.speech.npc.x, state.speech.npc.z, 330);
    drawSpeech(ctx, p.x, Math.max(210, p.y), state.speech.lines);
  }
  // prompt for the nearest interaction
  const nearNpc = state.won ? null
    : state.npcs.find(n => Math.abs(n.x - h.x) < 150 && Math.abs(n.z - h.z) < 0.6);
  if (nearNpc && !state.speech) {
    const p = project(cam, nearNpc.x, nearNpc.z, 320);
    drawSpeech(ctx, p.x, Math.max(200, p.y), [`E — talk to ${nearNpc.name}`]);
  } else if (!state.mounted && Math.abs(state.scooter.x - h.x) < 150) {
    const p = project(cam, state.scooter.x, state.scooter.z, 190);
    drawSpeech(ctx, p.x, Math.max(220, p.y), ['F — ride the cloud scooter!']);
  }
  if (state.won) drawVictory(ctx, inventoryLine());
  if (state.dead) drawBanner(ctx, 'THE KEEPER FALLS…',
    'The whale catches you in her clouds. Press R to try again', '#ff8fa3');
}

// Screenshot poses: real game states, framed to show the whale, the hero,
// the route and the task in one glance. ?shot=cover|map|quest|victory
function applyShot(name) {
  const h = state.hero;
  if (name === 'map') {
    // the full free-roam map: five districts, branching roads, gold quest
    // route from the hero in Spine Market to the last bell in Heart Engine
    state.stage = 1; state.bells = 2; state.coins = 17;
    state.level = 4; state.xp = 96; state.lanternsGot = 3;
    state.bellsLeft = state.bellsLeft.filter(b => b.id === 'bell-engine');
    h.x = 2520; h.z = 0.45; h.face = 1;
    state.cam.x = 2520; state.cam.zoom = 0.72; state.t = 6.2;
    state.district = 'Spine Market'; state.mapOpen = true;
  } else if (name === 'victory') {
    // Vesskar beaten and fleeing into the clouds, world saved, full inventory
    state.stage = 5; state.won = true; state.bells = 3; state.coins = 47;
    state.level = 6; state.xp = 150; state.lanternsGot = 5; state.crabsBeat = 4;
    state.bellsLeft = []; h.x = 4340; h.z = 0.85; h.face = 1; h.hp = 5;
    state.eel = { x: 4960, z: -0.25, lift: 110, hp: 0, maxHp: 30, shootCd: 99, fleeing: true };
    for (let i = 0; i < 46; i++)
      state.particles.push({ x: 4200 + (i * 173) % 900, z: 0.4,
        lift: 180 + (i * 211) % 380, vx: 0, vl: 0, life: 9,
        color: ['#ffd94d', '#ff7eb6', '#4dd0c4', '#ffffff'][i % 4] });
    state.cam.x = 4620; state.cam.zoom = 0.66; state.t = 11.4;
    state.district = 'Head Lighthouse'; state.mood = 'day';
  } else if (name === 'cover') {
    state.stage = 3; state.bells = 3; state.coins = 23;
    state.level = 5; state.xp = 120; state.lanternsGot = 4;
    state.bellsLeft = []; h.x = 3920; h.z = 0.82; h.face = 1; h.moving = true;
    state.cam.x = 4420; state.cam.zoom = 0.60; state.t = 12.4;
    state.district = 'Heart Engine';
  } else if (name === 'biome') {
    state.stage = 1; state.bells = 2; state.coins = 14;
    state.bellsLeft = state.bellsLeft.filter(b => b.id === 'bell-reef');
    h.x = 760; h.z = 0.72; h.face = -1; state.mounted = true;
    state.scooter = { x: 760, z: 0.72, face: -1 };
    state.cam.x = 640; state.cam.zoom = 0.78; state.t = 7.3;
    state.district = 'Tail Reef'; state.mood = 'dusk';
  } else if (name === 'quest') {
    state.stage = 1; state.bells = 2; state.coins = 17;
    state.level = 4; state.xp = 96; state.lanternsGot = 3;
    state.bellsLeft = state.bellsLeft.filter(b => b.id === 'bell-engine');
    h.x = 3120; h.z = 0.72; h.face = 1; h.moving = true; state.mounted = true;
    state.scooter = { x: 3120, z: 0.72, face: 1 };
    state.cam.x = 2720; state.cam.zoom = 0.60; state.t = 5.1;
    state.district = 'Spine Market';
    const mayor = state.npcs.find(n => n.id === 'mayor'); mayor.z = 0.82;
    state.speech = { npc: mayor, until: 1e9,
      lines: ['Bring me 3 Song Bells!', 'You have 2 of 3 — one to go!'] };
  } else if (name === 'boss') {
    state.stage = 4; state.bells = 3; state.coins = 31; state.bellsLeft = [];
    h.x = 4280; h.z = 0.6; h.face = 1; h.aiming = true; h.hp = 4;
    state.eel = { x: 4780, z: -0.1, lift: 205, hp: 19, maxHp: 30, shootCd: 9 };
    state.bolts = [
      { x: 4470, z: 0.5, lift: 210, vx: 880, vl: 40 },
      { x: 4620, z: 0.4, lift: 262, vx: 880, vl: 40 },
    ];
    state.orbs = [{ x: 4560, z: 0, lift: 300, vx: -300, vl: -60 }];
    state.cam.x = 4580; state.cam.zoom = 0.66; state.t = 9.8;
    state.district = 'Head Lighthouse'; state.mood = 'storm';
  }
  state.toast = 0;
}

addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  keys.add(k); initAudio();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  if (k === 'm') state.mapOpen = !state.mapOpen;
  if (k === 'escape') state.mapOpen = false;
  if (k === 'r') location.reload();
  if (k === '+' || k === '=') state.cam.zoom = Math.min(1.5, state.cam.zoom * 1.12);
  if (k === '-') state.cam.zoom = Math.max(0.5, state.cam.zoom / 1.12);
  if (k === 'e') {
    const npc = state.npcs.find(n => Math.abs(n.x - state.hero.x) < 170 &&
                                     Math.abs(n.z - state.hero.z) < 0.65);
    if (npc) talkTo(npc);
  }
  if (k === 'f') {
    if (state.mounted) { state.mounted = false; sfx.mount(); }
    else if (Math.abs(state.scooter.x - state.hero.x) < 180) {
      state.mounted = true; sfx.mount();
      burst(state.hero.x, state.hero.z, 60, '#ffffff', 18);
    }
  }
});
addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
canvas.addEventListener('mousemove', e => {
  const r = canvas.getBoundingClientRect();
  mouse.x = (e.clientX - r.left) * VIEW.w / r.width;
  mouse.y = (e.clientY - r.top) * VIEW.h / r.height;
});
canvas.addEventListener('mousedown', () => { mouse.down = true; initAudio(); });
addEventListener('mouseup', () => { mouse.down = false; });
canvas.addEventListener('wheel', e => {
  e.preventDefault();
  state.cam.zoom = Math.min(1.5, Math.max(0.5, state.cam.zoom * (e.deltaY < 0 ? 1.09 : 0.92)));
}, { passive: false });

function fitCanvas() {
  const scale = Math.min(innerWidth / VIEW.w, innerHeight / VIEW.h);
  canvas.style.width = VIEW.w * scale + 'px';
  canvas.style.height = VIEW.h * scale + 'px';
  canvas.style.margin = ((innerHeight - VIEW.h * scale) / 2) + 'px auto';
}
addEventListener('resize', fitCanvas);
fitCanvas();

if (SHOT) {
  applyShot(SHOT);
  draw();
} else {
  state.district = districtAt(state.hero.x).name;
  let last = performance.now();
  const frame = now => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);
    draw();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
