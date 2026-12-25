// render.js — draws the flying whale, its city, and everyone on its back.
// A side-on diorama: x runs along the whale, z is the depth lane toward the viewer.

import { spineHeight, bellyDepth, seeded, LANDMARKS } from './world.js';

export const VIEW = { w: 1280, h: 800 };

export function makeCamera() { return { x: 2320, zoom: 0.72, shake: 0 }; }

// World -> screen. Ground line sits low so the whale's belly and the cloud sea show.
export function project(cam, x, z, lift = 0) {
  const depthScale = 0.78 + 0.34 * ((z + 1) / 2);
  const ground = spineHeight(x) * (1 - 0.30 * Math.abs(z));
  return {
    x: VIEW.w / 2 + (x - cam.x) * cam.zoom,
    y: 648 - (ground + lift) * cam.zoom + z * 118 * cam.zoom,
    s: cam.zoom * depthScale,
  };
}

const SKIES = {
  day:   ['#1d6f8e', '#57b6c9', '#f7d9a0', '#f9b57e'],
  dusk:  ['#2b1b4d', '#6d3b8a', '#c95d8f', '#f2a65a'],
  storm: ['#101c2c', '#24384f', '#3d5a73', '#5d7d94'],
};

export function drawSky(ctx, cam, mood, t) {
  const stops = SKIES[mood] || SKIES.day;
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  // sun / moon
  const sx = 1080 - (cam.x % 900) * 0.05, sy = mood === 'day' ? 128 : 108;
  ctx.fillStyle = mood === 'storm' ? 'rgba(220,230,240,0.5)' : '#fff3c4';
  ctx.beginPath(); ctx.arc(sx, sy, mood === 'day' ? 52 : 38, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,243,196,0.25)';
  ctx.beginPath(); ctx.arc(sx, sy, 84, 0, 7); ctx.fill();
  // distant floating isles, parallax
  const rnd = seeded(77);
  for (let i = 0; i < 9; i++) {
    const ix = ((rnd() * 2400 - cam.x * 0.22) % 1600 + 1600) % 1600 - 160;
    const iy = 90 + rnd() * 260, iw = 70 + rnd() * 130;
    ctx.fillStyle = mood === 'storm' ? 'rgba(30,48,66,0.85)' : 'rgba(38,90,110,0.55)';
    ctx.beginPath();
    ctx.moveTo(ix - iw / 2, iy); ctx.lineTo(ix + iw / 2, iy);
    ctx.lineTo(ix + iw * 0.12, iy + iw * 0.42); ctx.lineTo(ix - iw * 0.2, iy + iw * 0.3);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = mood === 'dusk' ? 'rgba(255,190,120,0.9)' : 'rgba(255,255,255,0.75)';
    ctx.fillRect(ix - 3, iy - 16, 6, 16);
  }
  // birds
  ctx.strokeStyle = 'rgba(20,40,55,0.7)'; ctx.lineWidth = 2.5;
  for (let i = 0; i < 7; i++) {
    const bx = ((i * 337 + t * (14 + i * 3) - cam.x * 0.35) % 1500 + 1500) % 1500 - 100;
    const by = 90 + (i * 53) % 190 + Math.sin(t * 2 + i) * 6, f = Math.sin(t * 9 + i * 2) * 5;
    ctx.beginPath();
    ctx.moveTo(bx - 13, by + f); ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 5, bx + 13, by + f); ctx.stroke();
  }
}

export function drawCloudSea(ctx, cam, mood, t, front) {
  const base = front ? 742 : 668, par = front ? 0.85 : 0.45;
  ctx.fillStyle = front ? 'rgba(255,251,244,0.96)' : 'rgba(255,244,230,0.75)';
  if (mood === 'storm') ctx.fillStyle = front ? 'rgba(120,140,160,0.95)' : 'rgba(90,110,132,0.8)';
  if (mood === 'dusk') ctx.fillStyle = front ? 'rgba(255,214,196,0.95)' : 'rgba(240,180,190,0.7)';
  for (let i = 0; i < 16; i++) {
    const cx = ((i * 211 + t * (front ? 9 : 5) - cam.x * par) % 1560 + 1560) % 1560 - 140;
    const cy = base + Math.sin(i * 2.7) * 16, r = (front ? 74 : 56) + (i % 4) * 17;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, 7); ctx.arc(cx + r * 0.8, cy + 8, r * 0.72, 0, 7);
    ctx.arc(cx - r * 0.8, cy + 10, r * 0.66, 0, 7); ctx.fill();
  }
  ctx.fillRect(0, base + 26, VIEW.w, VIEW.h - base);
}

// The whale itself: back, belly, tail fluke, fin, eye, mouth, barnacle spots.
export function drawWhale(ctx, cam, mood, t) {
  const x0 = cam.x - VIEW.w / cam.zoom / 2 - 260, x1 = cam.x + VIEW.w / cam.zoom / 2 + 260;
  const top = x => project(cam, x, 0.98);
  ctx.beginPath();
  for (let x = Math.max(-60, x0); x <= Math.min(5260, x1); x += 46) {
    const p = top(x); x === Math.max(-60, x0) ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y);
  }
  for (let x = Math.min(5260, x1); x >= Math.max(-60, x0); x -= 46) {
    const p = top(x);
    ctx.lineTo(p.x, p.y + bellyDepth(x) * cam.zoom * 0.92);
  }
  ctx.closePath();
  const g = ctx.createLinearGradient(0, 180, 0, 800);
  if (mood === 'storm') { g.addColorStop(0, '#3c5a74'); g.addColorStop(0.55, '#2b4359'); g.addColorStop(1, '#1c2f42'); }
  else if (mood === 'dusk') { g.addColorStop(0, '#5b6fae'); g.addColorStop(0.55, '#42548c'); g.addColorStop(1, '#2e3a66'); }
  else { g.addColorStop(0, '#4f86a8'); g.addColorStop(0.5, '#38698c'); g.addColorStop(1, '#274e6e'); }
  ctx.fillStyle = g; ctx.fill();
  // pale throat pleats on the belly
  ctx.save(); ctx.clip();
  ctx.strokeStyle = 'rgba(230,242,248,0.20)'; ctx.lineWidth = 7 * cam.zoom;
  for (let i = 0; i < 26; i++) {
    const x = 3300 + i * 74, p = top(x);
    ctx.beginPath(); ctx.moveTo(p.x, p.y + 30 * cam.zoom);
    ctx.quadraticCurveTo(p.x + 26 * cam.zoom, p.y + bellyDepth(x) * cam.zoom * 0.55,
                         p.x + 8 * cam.zoom, p.y + bellyDepth(x) * cam.zoom * 0.95);
    ctx.stroke();
  }
  // barnacle speckles
  const rnd = seeded(4242);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  for (let i = 0; i < 130; i++) {
    const x = rnd() * 5200, p = top(x);
    ctx.beginPath(); ctx.arc(p.x, p.y + rnd() * bellyDepth(x) * cam.zoom * 0.8,
                             (2 + rnd() * 5) * cam.zoom, 0, 7); ctx.fill();
  }
  ctx.restore();
  // grassy rim along the back
  ctx.beginPath();
  for (let x = Math.max(-60, x0); x <= Math.min(5260, x1); x += 40) {
    const p = project(cam, x, -0.98); x <= x0 + 40 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y);
  }
  for (let x = Math.min(5260, x1); x >= Math.max(-60, x0); x -= 40) {
    const p = top(x); ctx.lineTo(p.x, p.y + 6);
  }
  ctx.closePath();
  ctx.fillStyle = mood === 'dusk' ? '#4e7d6b' : mood === 'storm' ? '#3f6b5e' : '#58a06b';
  ctx.fill();
  // meadow texture: darker patches, flower dots and grass tufts on the back
  const meadow = seeded(9182);
  for (let i = 0; i < 220; i++) {
    const x = meadow() * 5150, z = meadow() * 1.9 - 0.95;
    const p = project(cam, x, z);
    if (p.x < -30 || p.x > VIEW.w + 30) continue;
    if (i % 3 === 0) {
      ctx.fillStyle = ['#ffd6e0', '#fff3c4', '#ffffff'][i % 3];
      ctx.beginPath(); ctx.arc(p.x, p.y, 4.5 * cam.zoom + 1.5, 0, 7); ctx.fill();
    } else {
      ctx.strokeStyle = 'rgba(28,92,52,0.55)'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - 5, p.y - 13 * cam.zoom);
      ctx.moveTo(p.x + 5, p.y); ctx.lineTo(p.x + 9, p.y - 15 * cam.zoom);
      ctx.stroke();
    }
  }
  drawTailAndFin(ctx, cam, t);
  drawHead(ctx, cam, t);
}

function drawTailAndFin(ctx, cam, t) {
  const sway = Math.sin(t * 0.9) * 10;
  const base = project(cam, 190, 0.2);
  if (base.x > -420 && base.x < VIEW.w + 420) {
    ctx.fillStyle = '#38698c';
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(base.x, base.y + 30 * cam.zoom);
      ctx.quadraticCurveTo(base.x - 240 * cam.zoom, base.y + (dir * 120 + sway) * cam.zoom,
                           base.x - 430 * cam.zoom, base.y + (dir * 235 + sway * 1.6) * cam.zoom);
      ctx.quadraticCurveTo(base.x - 210 * cam.zoom, base.y + (dir * 60 + sway) * cam.zoom,
                           base.x + 30 * cam.zoom, base.y + 110 * cam.zoom);
      ctx.closePath(); ctx.fill();
    }
  }
  // great front fin, sweeping down into the clouds
  const fin = project(cam, 1500, 0.95);
  if (fin.x > -520 && fin.x < VIEW.w + 200) {
    const flap = Math.sin(t * 0.9 + 1) * 14;
    ctx.fillStyle = '#2f5d7d';
    ctx.beginPath();
    ctx.moveTo(fin.x, fin.y - 10);
    ctx.quadraticCurveTo(fin.x + 300 * cam.zoom, fin.y + (150 + flap) * cam.zoom,
                         fin.x + 470 * cam.zoom, fin.y + (330 + flap * 1.5) * cam.zoom);
    ctx.quadraticCurveTo(fin.x + 210 * cam.zoom, fin.y + (250 + flap) * cam.zoom,
                         fin.x - 60 * cam.zoom, fin.y + 90 * cam.zoom);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(fin.x + 20, fin.y + 30);
    ctx.quadraticCurveTo(fin.x + 260 * cam.zoom, fin.y + (190 + flap) * cam.zoom,
                         fin.x + 440 * cam.zoom, fin.y + (320 + flap * 1.5) * cam.zoom);
    ctx.stroke();
  }
}

function drawHead(ctx, cam, t) {
  const eye = project(cam, 4960, 0.98, -58);
  if (eye.x < -500 || eye.x > VIEW.w + 300) return;
  const r = 64 * cam.zoom;
  // smiling mouth curving under the eye
  ctx.strokeStyle = 'rgba(16,38,54,0.75)'; ctx.lineWidth = 9 * cam.zoom; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(eye.x - 30 * cam.zoom, eye.y + 60 * cam.zoom, 300 * cam.zoom, 0.25, 1.25);
  ctx.stroke();
  // the great eye — it blinks, and follows the hero a little
  const blink = (t % 4.6) > 4.42 ? 0.12 : 1;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.ellipse(eye.x, eye.y, r, r * blink, 0, 0, 7); ctx.fill();
  if (blink > 0.5) {
    ctx.fillStyle = '#17384e';
    ctx.beginPath(); ctx.arc(eye.x + 12 * cam.zoom, eye.y + 4 * cam.zoom, r * 0.52, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(eye.x + 30 * cam.zoom, eye.y - 16 * cam.zoom, r * 0.2, 0, 7); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(16,38,54,0.8)'; ctx.lineWidth = 7 * cam.zoom;
  ctx.beginPath(); ctx.ellipse(eye.x, eye.y, r, r * blink, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  // blowhole spray above the head
  const sp = project(cam, 4620, -0.1, 40);
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 5 * cam.zoom;
  for (let i = -2; i <= 2; i++) {
    const ph = (t * 0.55 + i * 0.13) % 1;
    ctx.beginPath();
    ctx.moveTo(sp.x, sp.y);
    ctx.quadraticCurveTo(sp.x + i * 34 * cam.zoom, sp.y - (150 + ph * 60) * cam.zoom,
                         sp.x + i * 78 * cam.zoom, sp.y - (60 - ph * 90) * cam.zoom);
    ctx.stroke();
  }
}

// Glowing dashed route along the spine from the hero to the current objective.
export function drawRoute(ctx, cam, fromX, toX, t) {
  if (Math.abs(toX - fromX) < 60) return;
  ctx.save();
  ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.setLineDash([26, 20]); ctx.lineDashOffset = -t * 90;
  ctx.shadowColor = 'rgba(255,180,0,0.9)'; ctx.shadowBlur = 12;
  ctx.beginPath();
  const step = Math.sign(toX - fromX) * 70;
  for (let x = fromX; Math.abs(toX - x) > 70; x += step) {
    const p = project(cam, x, 0.12, 14);
    x === fromX ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y);
  }
  const end = project(cam, toX, 0.12, 14); ctx.lineTo(end.x, end.y);
  ctx.stroke(); ctx.restore();
  // bouncing arrow over the objective
  const bob = Math.sin(t * 4) * 12;
  ctx.fillStyle = '#ffd94d'; ctx.strokeStyle = '#8a5a00'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(end.x - 26, end.y - 150 + bob); ctx.lineTo(end.x + 26, end.y - 150 + bob);
  ctx.lineTo(end.x, end.y - 104 + bob); ctx.closePath(); ctx.fill(); ctx.stroke();
}

export function drawPathStones(ctx, cam) {
  const x0 = cam.x - VIEW.w / cam.zoom / 2, x1 = cam.x + VIEW.w / cam.zoom / 2;
  // continuous road ribbons first: three streets along the back joined by
  // diagonal cross-streets, so traversal reads as a network at thumbnail size
  ctx.lineCap = 'round';
  for (const [lane, wdt, alpha] of [[-0.58, 30, 0.40], [0.12, 44, 0.55], [0.68, 38, 0.48]]) {
    ctx.strokeStyle = `rgba(246,227,197,${alpha})`; ctx.lineWidth = wdt * cam.zoom;
    ctx.beginPath();
    for (let x = Math.max(120, x0 - 80); x < Math.min(5060, x1 + 80); x += 90) {
      const p = project(cam, x, lane);
      x <= Math.max(120, x0 - 80) + 1 ? ctx.moveTo(p.x, p.y + 4) : ctx.lineTo(p.x, p.y + 4);
    }
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(246,227,197,0.50)'; ctx.lineWidth = 34 * cam.zoom;
  for (let x = Math.max(420, Math.floor(x0 / 620) * 620); x < Math.min(5000, x1); x += 620) {
    const a = project(cam, x, -0.58), b = project(cam, x + 130, 0.68);
    ctx.beginPath(); ctx.moveTo(a.x, a.y + 4); ctx.lineTo(b.x, b.y + 4); ctx.stroke();
  }
  // Three walkable lanes along the back, joined by cross-paths: the city is a
  // branching road network you can roam in any direction, not a single track.
  for (const [lane, alpha, r] of [[-0.58, 0.5, 26], [0.12, 0.9, 34], [0.68, 0.62, 30]]) {
    ctx.fillStyle = `rgba(246,227,197,${alpha})`;
    for (let x = Math.max(120, Math.floor(x0 / 96) * 96); x < Math.min(5060, x1); x += 96) {
      const p = project(cam, x, lane);
      ctx.beginPath(); ctx.ellipse(p.x, p.y + 4, r * p.s, 9 * p.s, 0, 0, 7); ctx.fill();
    }
  }
  ctx.strokeStyle = 'rgba(246,227,197,0.55)'; ctx.lineWidth = 13 * cam.zoom;
  ctx.lineCap = 'round'; ctx.setLineDash([4, 26 * cam.zoom]);
  for (let x = Math.max(420, Math.floor(x0 / 620) * 620); x < Math.min(5000, x1); x += 620) {
    const a = project(cam, x, -0.58), b = project(cam, x + 130, 0.68);
    ctx.beginPath(); ctx.moveTo(a.x, a.y + 4); ctx.lineTo(b.x, b.y + 4); ctx.stroke();
  }
  ctx.setLineDash([]);
}

// Wooden signposts at road junctions, pointing both ways along the whale.
export function drawSignpost(ctx, cam, x, leftLabel, rightLabel) {
  const p = project(cam, x, 0.42);
  if (p.x < -180 || p.x > VIEW.w + 180) return;
  const s = p.s;
  ctx.fillStyle = '#6b4226';
  ctx.fillRect(p.x - 6 * s, p.y - 150 * s, 12 * s, 150 * s);
  ctx.font = `800 ${Math.max(15, 21 * s)}px system-ui, sans-serif`;
  ctx.textBaseline = 'middle';
  for (const [label, dir, dy] of [[rightLabel, 1, -138], [leftLabel, -1, -102]]) {
    const w = ctx.measureText(label).width + 34 * s;
    ctx.fillStyle = '#8a5a33';
    ctx.beginPath();
    const x0 = dir > 0 ? p.x - 8 * s : p.x + 8 * s - w;
    ctx.roundRect(x0, p.y + dy * s, w, 32 * s, 7 * s); ctx.fill();
    ctx.fillStyle = '#fff8e7';
    ctx.textAlign = 'center';
    ctx.fillText((dir > 0 ? '' : '◀ ') + label + (dir > 0 ? ' ▶' : ''),
                 x0 + w / 2, p.y + dy * s + 17 * s);
  }
}

export function drawBuilding(ctx, cam, b, mood) {
  const p = project(cam, b.x, b.z);
  if (p.x < -260 || p.x > VIEW.w + 260) return;
  const w = b.w * p.s, h = b.h * p.s, x = p.x - w / 2, y = p.y - h;
  ctx.fillStyle = 'rgba(20,40,55,0.25)';
  ctx.beginPath(); ctx.ellipse(p.x, p.y + 6, w * 0.62, 12 * p.s, 0, 0, 7); ctx.fill();
  ctx.fillStyle = b.color; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(0,0,0,0.14)'; ctx.fillRect(x + w * 0.78, y, w * 0.22, h);
  // roof prism
  ctx.fillStyle = b.roof;
  ctx.beginPath();
  ctx.moveTo(x - w * 0.1, y); ctx.lineTo(p.x, y - h * 0.34); ctx.lineTo(x + w * 1.1, y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.beginPath(); ctx.moveTo(x - w * 0.1, y); ctx.lineTo(p.x, y - h * 0.34); ctx.lineTo(p.x, y); ctx.closePath(); ctx.fill();
  // lit windows + door
  const rnd = seeded(b.seed), cols = Math.max(2, (b.w / 42) | 0), rows = Math.max(2, (b.h / 74) | 0);
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const lit = rnd() < (mood === 'day' ? 0.35 : 0.85);
    ctx.fillStyle = lit ? '#ffe9a3' : 'rgba(38,70,92,0.75)';
    const ww = w * 0.16, wh = h * 0.11;
    ctx.fillRect(x + w * (0.12 + i * (0.76 / cols)), y + h * (0.12 + j * (0.66 / rows)), ww, wh);
  }
  ctx.fillStyle = '#6b4226';
  ctx.beginPath();
  const dw = w * 0.24, dh = h * 0.26;
  ctx.moveTo(p.x - dw / 2, p.y); ctx.lineTo(p.x - dw / 2, p.y - dh + dw / 2);
  ctx.arc(p.x, p.y - dh + dw / 2, dw / 2, Math.PI, 0); ctx.lineTo(p.x + dw / 2, p.y);
  ctx.closePath(); ctx.fill();
}

export function drawTree(ctx, cam, tr, mood, t) {
  const p = project(cam, tr.x, tr.z);
  if (p.x < -160 || p.x > VIEW.w + 160) return;
  const s = p.s * tr.s, sway = Math.sin(t * 1.6 + tr.seed % 9) * 3 * s;
  if (tr.kind === 'coral') {
    const cols = ['#ff7eb6', '#ff9e5e', '#b388ff', '#4dd0c4'];
    ctx.lineCap = 'round';
    for (let i = -2; i <= 2; i++) {
      ctx.strokeStyle = cols[(tr.seed + i + 8) % 4]; ctx.lineWidth = 13 * s;
      ctx.beginPath(); ctx.moveTo(p.x, p.y);
      ctx.quadraticCurveTo(p.x + i * 22 * s + sway, p.y - 70 * s, p.x + i * 38 * s + sway * 2, p.y - (118 - Math.abs(i) * 18) * s);
      ctx.stroke();
      ctx.fillStyle = '#fff0f6';
      ctx.beginPath(); ctx.arc(p.x + i * 38 * s + sway * 2, p.y - (118 - Math.abs(i) * 18) * s, 9 * s, 0, 7); ctx.fill();
    }
  } else {
    ctx.fillStyle = '#6b4226'; ctx.fillRect(p.x - 7 * s, p.y - 54 * s, 14 * s, 54 * s);
    ctx.fillStyle = mood === 'dusk' ? '#2f6b57' : '#2e7d5b';
    for (let i = 0; i < 3; i++) {
      const w = (86 - i * 20) * s, y = p.y - (44 + i * 52) * s;
      ctx.beginPath();
      ctx.moveTo(p.x - w / 2 + sway * i * 0.4, y); ctx.lineTo(p.x + sway * (i + 1) * 0.4, y - 74 * s);
      ctx.lineTo(p.x + w / 2 + sway * i * 0.4, y); ctx.closePath(); ctx.fill();
    }
  }
}

export function drawLamp(ctx, cam, l, mood, t) {
  const p = project(cam, l.x, l.z);
  if (p.x < -80 || p.x > VIEW.w + 80) return;
  ctx.strokeStyle = '#33475b'; ctx.lineWidth = 6 * p.s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x, p.y - 118 * p.s); ctx.stroke();
  const glow = mood === 'day' ? 0.35 : 0.9;
  ctx.fillStyle = `rgba(255,220,120,${glow * 0.35})`;
  ctx.beginPath(); ctx.arc(p.x, p.y - 132 * p.s, 34 * p.s, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffe9a3';
  ctx.beginPath(); ctx.arc(p.x, p.y - 132 * p.s, 13 * p.s, 0, 7); ctx.fill();
}

export function drawStall(ctx, cam, st) {
  const p = project(cam, st.x, st.z);
  if (p.x < -200 || p.x > VIEW.w + 200) return;
  const w = 150 * p.s, h = 92 * p.s;
  ctx.fillStyle = '#8a5a33'; ctx.fillRect(p.x - w / 2, p.y - h, w, h);
  ctx.fillStyle = '#f6e3c5'; ctx.fillRect(p.x - w / 2, p.y - h * 0.62, w, h * 0.2);
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? '#ffffff' : st.color;
    ctx.beginPath();
    ctx.moveTo(p.x - w * 0.58 + i * w * 0.193, p.y - h);
    ctx.lineTo(p.x - w * 0.42 + i * w * 0.193, p.y - h - 44 * p.s);
    ctx.lineTo(p.x - w * 0.23 + i * w * 0.193, p.y - h);
    ctx.closePath(); ctx.fill();
  }
  const cols = ['#ff5d5d', '#ffb84d', '#7ed957', '#4dd0c4'];
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = cols[i % 4];
    ctx.beginPath(); ctx.arc(p.x - w * 0.38 + i * w * 0.108, p.y - h * 0.72, 11 * p.s, 0, 7); ctx.fill();
  }
}

// Big set-piece landmarks: coral dome, clock tower, heart gears, lighthouse.
export function drawLandmark(ctx, cam, lm, mood, t, beamOn) {
  const p = project(cam, lm.x, lm.z);
  if (p.x < -560 || p.x > VIEW.w + 560) return;
  const s = p.s;
  if (lm.id === 'dome') {
    ctx.fillStyle = 'rgba(160,225,255,0.30)';
    ctx.beginPath(); ctx.arc(p.x, p.y, 235 * s, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(220,245,255,0.85)'; ctx.lineWidth = 6 * s;
    ctx.beginPath(); ctx.arc(p.x, p.y, 235 * s, Math.PI, 0); ctx.stroke();
    for (const a of [0.25, 0.5, 0.75]) {
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, 235 * s * Math.cos(a * Math.PI / 2) + 4, 235 * s, 0, Math.PI, 0);
      ctx.stroke();
    }
    ctx.fillStyle = '#ff7eb6';
    ctx.beginPath(); ctx.arc(p.x, p.y - 252 * s, 17 * s, 0, 7); ctx.fill();
  } else if (lm.id === 'clock') {
    const w = 128 * s, h = 470 * s;
    ctx.fillStyle = '#f1dcc0'; ctx.fillRect(p.x - w / 2, p.y - h, w, h);
    ctx.fillStyle = '#c1443c';
    ctx.beginPath(); ctx.moveTo(p.x - w * 0.66, p.y - h); ctx.lineTo(p.x, p.y - h - 120 * s);
    ctx.lineTo(p.x + w * 0.66, p.y - h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff8e7';
    ctx.beginPath(); ctx.arc(p.x, p.y - h + 92 * s, 52 * s, 0, 7); ctx.fill();
    ctx.strokeStyle = '#33475b'; ctx.lineWidth = 6 * s;
    ctx.beginPath(); ctx.arc(p.x, p.y - h + 92 * s, 52 * s, 0, 7); ctx.stroke();
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(p.x, p.y - h + 92 * s);
    ctx.lineTo(p.x + Math.sin(t * 0.5) * 34 * s, p.y - h + 92 * s - Math.cos(t * 0.5) * 34 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(p.x, p.y - h + 92 * s);
    ctx.lineTo(p.x + Math.sin(t * 0.04) * 24 * s, p.y - h + 92 * s - Math.cos(t * 0.04) * 24 * s); ctx.stroke();
  } else if (lm.id === 'gears') {
    ctx.fillStyle = '#8a6d3b'; ctx.fillRect(p.x - 190 * s, p.y - 190 * s, 380 * s, 190 * s);
    ctx.fillStyle = '#6e5527'; ctx.fillRect(p.x - 215 * s, p.y - 226 * s, 430 * s, 40 * s);
    drawGear(ctx, p.x - 95 * s, p.y - 300 * s, 118 * s, t * 0.7, '#d9a441');
    drawGear(ctx, p.x + 105 * s, p.y - 352 * s, 86 * s, -t * 0.95, '#b8862e');
    drawGear(ctx, p.x + 8 * s, p.y - 205 * s, 62 * s, t * 1.3, '#e8bc5a');
    // steam puffs
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (let i = 0; i < 4; i++) {
      const ph = (t * 0.35 + i * 0.27) % 1;
      ctx.beginPath();
      ctx.arc(p.x + 165 * s + ph * 60 * s, p.y - (250 + ph * 190) * s, (18 + ph * 30) * s, 0, 7);
      ctx.fill();
    }
    ctx.fillStyle = '#5d4a22'; ctx.fillRect(p.x + 148 * s, p.y - 300 * s, 34 * s, 130 * s);
  } else if (lm.id === 'lighthouse') {
    const h = 495 * s, w = 118 * s;
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? '#f7f3ea' : '#d94f5c';
      const y0 = p.y - (h / 6) * i, y1 = p.y - (h / 6) * (i + 1);
      const w0 = w * (1 - i * 0.055), w1 = w * (1 - (i + 1) * 0.055);
      ctx.beginPath();
      ctx.moveTo(p.x - w0 / 2, y0); ctx.lineTo(p.x + w0 / 2, y0);
      ctx.lineTo(p.x + w1 / 2, y1); ctx.lineTo(p.x - w1 / 2, y1);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#33475b'; ctx.fillRect(p.x - w * 0.44, p.y - h - 16 * s, w * 0.88, 18 * s);
    ctx.fillStyle = '#ffe9a3'; ctx.fillRect(p.x - w * 0.3, p.y - h - 78 * s, w * 0.6, 62 * s);
    ctx.fillStyle = '#33475b';
    ctx.beginPath(); ctx.moveTo(p.x - w * 0.46, p.y - h - 78 * s); ctx.lineTo(p.x, p.y - h - 148 * s);
    ctx.lineTo(p.x + w * 0.46, p.y - h - 78 * s); ctx.closePath(); ctx.fill();
    if (beamOn) {
      const ang = Math.sin(t * 0.55) * 0.5 - 0.12;
      ctx.save();
      ctx.translate(p.x, p.y - h - 47 * s); ctx.rotate(ang);
      const bg = ctx.createLinearGradient(0, 0, -760 * s, 0);
      bg.addColorStop(0, 'rgba(255,240,170,0.55)'); bg.addColorStop(1, 'rgba(255,240,170,0)');
      ctx.fillStyle = bg;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-760 * s, -120 * s); ctx.lineTo(-760 * s, 120 * s);
      ctx.closePath(); ctx.fill(); ctx.restore();
    }
  }
}

export function drawGear(ctx, cx, cy, r, rot, color) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
  ctx.fillStyle = color;
  for (let i = 0; i < 10; i++) {
    ctx.save(); ctx.rotate(i * Math.PI / 5);
    ctx.fillRect(-r * 0.13, -r * 1.14, r * 0.26, r * 0.34); ctx.restore();
  }
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(60,40,10,0.55)';
  ctx.beginPath(); ctx.arc(0, 0, r * 0.34, 0, 7); ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(0, 0, r * 0.16, 0, 7); ctx.fill();
  ctx.restore();
}

export { LANDMARKS };
