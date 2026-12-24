// actors.js — the hero, townsfolk, crabs, the cloud scooter and the storm eel.
// Everyone is drawn big and chibi so the character reads at thumbnail size.

import { project, VIEW } from './render.js';

// A round-headed little person, ~215 world px tall. opts: coat, hat, scarf, staff, walk phase.
export function drawPerson(ctx, cam, a, t) {
  const p = project(cam, a.x, a.z, a.lift || 0);
  if (p.x < -220 || p.x > VIEW.w + 220) return p;
  const s = p.s * (a.big || 1), face = a.face || 1;
  const walk = a.moving ? Math.sin(t * 11 + (a.phase || 0)) : 0;
  const bob = a.moving ? Math.abs(Math.sin(t * 11 + (a.phase || 0))) * 7 * s : Math.sin(t * 2 + (a.phase || 0)) * 2.5 * s;
  ctx.fillStyle = 'rgba(20,40,55,0.30)';
  ctx.beginPath(); ctx.ellipse(p.x, p.y + 6 * s, 52 * s, 12 * s, 0, 0, 7); ctx.fill();
  ctx.save(); ctx.translate(p.x, p.y - bob); ctx.scale(face, 1);
  // legs + boots
  ctx.strokeStyle = '#33475b'; ctx.lineWidth = 17 * s; ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(side * 15 * s, -72 * s);
    ctx.lineTo(side * 17 * s + walk * side * 26 * s, -8 * s); ctx.stroke();
  }
  ctx.fillStyle = '#5d3a1a';
  for (const side of [-1, 1])
    ctx.fillRect(side * 17 * s + walk * side * 26 * s - 13 * s, -14 * s, 30 * s, 13 * s);
  // coat body
  ctx.fillStyle = a.coat;
  ctx.beginPath();
  ctx.moveTo(-40 * s, -66 * s); ctx.quadraticCurveTo(-46 * s, -140 * s, -26 * s, -158 * s);
  ctx.lineTo(28 * s, -158 * s); ctx.quadraticCurveTo(48 * s, -138 * s, 42 * s, -66 * s);
  ctx.quadraticCurveTo(0, -52 * s, -40 * s, -66 * s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillRect(-4 * s, -156 * s, 9 * s, 92 * s);
  ctx.fillStyle = '#ffd94d'; ctx.fillRect(-24 * s, -92 * s, 50 * s, 11 * s);
  // arms
  ctx.strokeStyle = a.coat; ctx.lineWidth = 16 * s;
  ctx.beginPath(); ctx.moveTo(-30 * s, -146 * s);
  ctx.lineTo(-52 * s - walk * 16 * s, -92 * s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(32 * s, -146 * s);
  if (a.aiming) ctx.lineTo(78 * s, -138 * s);
  else ctx.lineTo(54 * s + walk * 16 * s, -92 * s);
  ctx.stroke();
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(-52 * s - walk * 16 * s, -90 * s, 10 * s, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(a.aiming ? 80 * s : 54 * s + walk * 16 * s, a.aiming ? -138 * s : -90 * s, 10 * s, 0, 7); ctx.fill();
  // head
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(2 * s, -196 * s, 42 * s, 0, 7); ctx.fill();
  // hair / beard / hats
  if (a.hat === 'top') {
    ctx.fillStyle = '#e8e2d4';
    ctx.beginPath(); ctx.arc(6 * s, -168 * s, 30 * s, 0.15, Math.PI - 0.4); ctx.fill(); // beard
    ctx.fillStyle = '#3b2d5c';
    ctx.fillRect(-30 * s, -282 * s, 64 * s, 58 * s);
    ctx.fillRect(-48 * s, -228 * s, 100 * s, 12 * s);
    ctx.fillStyle = '#ffd94d'; ctx.fillRect(-30 * s, -240 * s, 64 * s, 13 * s);
  } else if (a.hat === 'gear') {
    ctx.fillStyle = '#8a6d3b';
    ctx.beginPath(); ctx.arc(2 * s, -232 * s, 40 * s, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#d9a441';
    ctx.beginPath(); ctx.arc(34 * s, -238 * s, 15 * s, 0, 7); ctx.fill();
  } else if (a.hat === 'hood') {
    ctx.fillStyle = a.coat;
    ctx.beginPath(); ctx.arc(0, -198 * s, 50 * s, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
    ctx.fillStyle = '#f2c49b';
    ctx.beginPath(); ctx.arc(6 * s, -194 * s, 36 * s, 0, 7); ctx.fill();
  } else if (a.hat === 'cap') {
    ctx.fillStyle = '#22384c';
    ctx.beginPath(); ctx.arc(2 * s, -222 * s, 42 * s, Math.PI, 0); ctx.fill();
    ctx.fillRect(18 * s, -228 * s, 48 * s, 10 * s);
  } else {
    ctx.fillStyle = '#4a2c17'; // hero hair tuft
    ctx.beginPath(); ctx.arc(-4 * s, -224 * s, 40 * s, Math.PI * 0.95, Math.PI * 2.0); ctx.fill();
    ctx.beginPath(); ctx.arc(30 * s, -238 * s, 16 * s, 0, 7); ctx.fill();
  }
  // face
  ctx.fillStyle = '#22384c';
  ctx.beginPath(); ctx.arc(20 * s, -198 * s, 5.5 * s, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(-8 * s, -198 * s, 5.5 * s, 0, 7); ctx.fill();
  ctx.strokeStyle = '#22384c'; ctx.lineWidth = 4 * s;
  ctx.beginPath(); ctx.arc(8 * s, -182 * s, 11 * s, 0.25, Math.PI - 0.7); ctx.stroke();
  ctx.fillStyle = 'rgba(244,140,140,0.75)';
  ctx.beginPath(); ctx.arc(32 * s, -182 * s, 9 * s, 0, 7); ctx.fill();
  // scarf streaming behind (hero)
  if (a.scarf) {
    const fl = Math.sin(t * 7) * 9 * s;
    ctx.fillStyle = '#e63946';
    ctx.beginPath();
    ctx.moveTo(-24 * s, -164 * s);
    ctx.quadraticCurveTo(-84 * s, -158 * s + fl, -118 * s, -128 * s + fl * 1.7);
    ctx.quadraticCurveTo(-74 * s, -122 * s + fl, -26 * s, -140 * s);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(-30 * s, -172 * s, 62 * s, 18 * s);
  }
  // lantern staff (hero)
  if (a.staff) {
    ctx.strokeStyle = '#6b4226'; ctx.lineWidth = 8 * s;
    ctx.beginPath(); ctx.moveTo(66 * s, -6 * s); ctx.lineTo(86 * s, -196 * s); ctx.stroke();
    ctx.fillStyle = 'rgba(255,220,120,0.35)';
    ctx.beginPath(); ctx.arc(92 * s, -212 * s, 40 * s, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath(); ctx.arc(92 * s, -212 * s, 17 * s, 0, 7); ctx.fill();
    ctx.strokeStyle = '#8a5a00'; ctx.lineWidth = 4 * s;
    ctx.strokeRect(78 * s, -230 * s, 28 * s, 36 * s);
  }
  ctx.restore();
  if (a.name) drawNameTag(ctx, p.x, p.y - 300 * s, a.name);
  return p;
}

export function drawNameTag(ctx, x, y, text) {
  ctx.font = '700 21px system-ui, sans-serif';
  const w = ctx.measureText(text).width + 26;
  ctx.fillStyle = 'rgba(13,38,54,0.82)';
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - 20, w, 34, 17); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y - 2);
}

export function drawSpeech(ctx, x, y, lines) {
  ctx.font = '800 27px system-ui, sans-serif';
  const w = Math.max(...lines.map(l => ctx.measureText(l).width)) + 44;
  const h = lines.length * 36 + 30;
  x = Math.min(Math.max(x, w / 2 + 12), VIEW.w - w / 2 - 12);
  ctx.fillStyle = 'rgba(255,252,244,0.97)';
  ctx.strokeStyle = '#22384c'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - h, w, h, 20); ctx.fill(); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 14, y - 2); ctx.lineTo(x + 14, y - 2); ctx.lineTo(x, y + 22);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 13, y - 8, 26, 8);
  ctx.fillStyle = '#17384e'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  lines.forEach((l, i) => ctx.fillText(l, x, y - h + 32 + i * 36));
}

export function drawCrab(ctx, cam, c, t) {
  const p = project(cam, c.x, c.z);
  if (p.x < -160 || p.x > VIEW.w + 160) return;
  const s = p.s, scuttle = Math.sin(t * 9 + c.phase) * 6 * s;
  ctx.fillStyle = 'rgba(20,40,55,0.3)';
  ctx.beginPath(); ctx.ellipse(p.x, p.y + 5 * s, 58 * s, 11 * s, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#b23a48'; ctx.lineWidth = 9 * s; ctx.lineCap = 'round';
  for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(p.x + side * 34 * s, p.y - 26 * s);
    ctx.lineTo(p.x + side * (62 + i * 12) * s, p.y - 4 * s + (i % 2) * scuttle); ctx.stroke();
  }
  ctx.fillStyle = '#d94f5c';
  ctx.beginPath(); ctx.ellipse(p.x, p.y - 42 * s, 56 * s, 38 * s, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#f2787f';
  ctx.beginPath(); ctx.ellipse(p.x - 12 * s, p.y - 58 * s, 34 * s, 20 * s, -0.3, 0, 7); ctx.fill();
  // barnacle shell + claws
  ctx.fillStyle = '#e8e2d4';
  ctx.beginPath(); ctx.arc(p.x + 8 * s, p.y - 78 * s, 17 * s, Math.PI, 0); ctx.fill();
  for (const side of [-1, 1]) {
    const snap = Math.abs(Math.sin(t * 5 + c.phase)) * 0.5;
    ctx.fillStyle = '#c1443c';
    ctx.save(); ctx.translate(p.x + side * 66 * s, p.y - 62 * s); ctx.rotate(side * (0.5 + snap));
    ctx.beginPath(); ctx.ellipse(0, 0, 26 * s, 17 * s, 0, 0, 7); ctx.fill(); ctx.restore();
  }
  ctx.fillStyle = '#ffffff';
  for (const side of [-1, 1]) {
    ctx.beginPath(); ctx.arc(p.x + side * 18 * s, p.y - 88 * s, 11 * s, 0, 7); ctx.fill();
    ctx.fillStyle = '#22384c';
    ctx.beginPath(); ctx.arc(p.x + side * 18 * s + 3 * s, p.y - 88 * s, 5 * s, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffffff';
  }
  if (c.hp < c.maxHp) drawMiniBar(ctx, p.x, p.y - 128 * s, 84 * s, c.hp / c.maxHp, '#ff5d5d');
}

export function drawMiniBar(ctx, x, y, w, frac, color) {
  ctx.fillStyle = 'rgba(13,38,54,0.85)';
  ctx.beginPath(); ctx.roundRect(x - w / 2, y, w, 13, 6); ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.roundRect(x - w / 2 + 2, y + 2, Math.max(0, (w - 4) * frac), 9, 4); ctx.fill();
}

// The cloud scooter: a little brass-and-wood vehicle that rides a puff of cloud.
export function drawScooter(ctx, cam, v, t) {
  const p = project(cam, v.x, v.z, 26 + Math.sin(t * 3.2) * 7);
  if (p.x < -240 || p.x > VIEW.w + 240) return p;
  const s = p.s * 1.38, face = v.face || 1;
  ctx.fillStyle = 'rgba(20,40,55,0.25)';
  ctx.beginPath(); ctx.ellipse(p.x, p.y + 52 * s, 86 * s, 13 * s, 0, 0, 7); ctx.fill();
  ctx.save(); ctx.translate(p.x, p.y); ctx.scale(face, 1);
  ctx.fillStyle = 'rgba(255,251,244,0.95)';
  for (const [cx, cy, r] of [[-58, 26, 30], [0, 34, 38], [58, 26, 30], [-24, 16, 28], [30, 14, 26]]) {
    ctx.beginPath(); ctx.arc(cx * s, cy * s, r * s, 0, 7); ctx.fill();
  }
  ctx.fillStyle = '#2a7f8f';
  ctx.beginPath();
  ctx.moveTo(-84 * s, 8 * s); ctx.quadraticCurveTo(-30 * s, -34 * s, 44 * s, -30 * s);
  ctx.quadraticCurveTo(96 * s, -26 * s, 104 * s, 4 * s);
  ctx.quadraticCurveTo(40 * s, 22 * s, -84 * s, 8 * s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a5a33'; ctx.fillRect(-44 * s, -52 * s, 62 * s, 20 * s); // seat
  ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 9 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(72 * s, -24 * s); ctx.lineTo(92 * s, -84 * s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(66 * s, -88 * s); ctx.lineTo(112 * s, -88 * s); ctx.stroke();
  ctx.fillStyle = '#ffe9a3';
  ctx.beginPath(); ctx.arc(104 * s, -34 * s, 14 * s, 0, 7); ctx.fill();
  // spinning rear fan
  ctx.save(); ctx.translate(-92 * s, -16 * s); ctx.rotate(t * 22);
  ctx.fillStyle = 'rgba(217,164,65,0.9)';
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.beginPath(); ctx.ellipse(0, -24 * s, 10 * s, 26 * s, 0.4, 0, 7); ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = '#8a5a00';
  ctx.beginPath(); ctx.arc(-92 * s, -16 * s, 11 * s, 0, 7); ctx.fill();
  ctx.restore();
  return p;
}

export function drawBell(ctx, cam, b, t) {
  const p = project(cam, b.x, b.z, 120 + Math.sin(t * 2.4) * 14);
  if (p.x < -140 || p.x > VIEW.w + 140) return;
  const s = p.s;
  ctx.fillStyle = 'rgba(255,217,77,0.30)';
  ctx.beginPath(); ctx.arc(p.x, p.y, 74 * s, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffd94d'; ctx.strokeStyle = '#8a5a00'; ctx.lineWidth = 5 * s;
  ctx.beginPath();
  ctx.moveTo(p.x - 38 * s, p.y + 34 * s);
  ctx.quadraticCurveTo(p.x - 34 * s, p.y - 34 * s, p.x, p.y - 46 * s);
  ctx.quadraticCurveTo(p.x + 34 * s, p.y - 34 * s, p.x + 38 * s, p.y + 34 * s);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff3c4'; ctx.fillRect(p.x - 44 * s, p.y + 30 * s, 88 * s, 13 * s);
  ctx.fillStyle = '#8a5a00';
  ctx.beginPath(); ctx.arc(p.x, p.y + 56 * s, 12 * s, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(p.x, p.y - 56 * s, 10 * s, 0, 7); ctx.fill();
  // song rings
  ctx.strokeStyle = 'rgba(255,217,77,0.8)'; ctx.lineWidth = 4;
  for (let i = 0; i < 2; i++) {
    const r = ((t * 46 + i * 44) % 88) + 30;
    ctx.globalAlpha = 1 - r / 130;
    ctx.beginPath(); ctx.arc(p.x, p.y, r * s, 0, 7); ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

export function drawLantern(ctx, cam, l, t) {
  const p = project(cam, l.x, l.z, 96 + Math.sin(t * 2 + l.x) * 10);
  if (p.x < -100 || p.x > VIEW.w + 100) return;
  const s = p.s;
  ctx.fillStyle = 'rgba(255,190,90,0.35)';
  ctx.beginPath(); ctx.arc(p.x, p.y, 46 * s, 0, 7); ctx.fill();
  ctx.fillStyle = '#ff9e5e';
  ctx.beginPath(); ctx.ellipse(p.x, p.y, 26 * s, 33 * s, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(138,60,0,0.6)'; ctx.lineWidth = 3 * s;
  for (const dx of [-14, 0, 14]) {
    ctx.beginPath(); ctx.ellipse(p.x + dx * s, p.y, 8 * s, 32 * s, 0, 0, 7); ctx.stroke();
  }
  ctx.fillStyle = '#8a5a00'; ctx.fillRect(p.x - 12 * s, p.y + 32 * s, 24 * s, 8 * s);
}

// VESSKAR, the storm eel: a coiling segmented serpent, drawn huge for the finale.
export function drawEel(ctx, cam, eel, t) {
  const head = project(cam, eel.x, eel.z, eel.lift);
  const s = cam.zoom;
  const pts = [];
  for (let i = 0; i <= 26; i++) {
    const f = i / 26;
    pts.push({
      x: head.x + f * 760 * s + Math.sin(t * 2.1 - f * 7) * 60 * s * f,
      y: head.y + Math.sin(f * 9 - t * 2.6) * 120 * s * f + f * 210 * s,
      r: (86 - f * 58) * s,
    });
  }
  // tail fin
  const tail = pts[26];
  ctx.fillStyle = 'rgba(94,234,212,0.75)';
  ctx.beginPath();
  ctx.moveTo(tail.x, tail.y);
  ctx.lineTo(tail.x + 150 * s, tail.y - 110 * s);
  ctx.lineTo(tail.x + 120 * s, tail.y + 30 * s);
  ctx.lineTo(tail.x + 160 * s, tail.y + 140 * s);
  ctx.closePath(); ctx.fill();
  // body segments, tail to head
  for (let i = 26; i >= 0; i--) {
    const q = pts[i];
    const g = ctx.createRadialGradient(q.x - q.r * 0.3, q.y - q.r * 0.4, q.r * 0.2, q.x, q.y, q.r);
    g.addColorStop(0, '#3f7d8c'); g.addColorStop(0.6, '#26586b'); g.addColorStop(1, '#173d4f');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, 7); ctx.fill();
    if (i % 2 === 0) { // glowing storm stripe
      ctx.strokeStyle = 'rgba(94,234,212,0.85)'; ctx.lineWidth = 7 * s;
      ctx.beginPath(); ctx.arc(q.x, q.y, q.r * 0.82, -0.7, 0.9); ctx.stroke();
    }
    if (i % 3 === 0 && i > 2) { // dorsal fin
      ctx.fillStyle = 'rgba(94,234,212,0.65)';
      ctx.beginPath();
      ctx.moveTo(q.x - q.r * 0.5, q.y - q.r * 0.8);
      ctx.lineTo(q.x, q.y - q.r * 1.75);
      ctx.lineTo(q.x + q.r * 0.55, q.y - q.r * 0.75);
      ctx.closePath(); ctx.fill();
    }
  }
  // head: jaw, teeth, angry eye, lure
  ctx.save(); ctx.translate(head.x, head.y);
  const jaw = (Math.sin(t * 3.4) * 0.5 + 0.5) * 0.42;
  ctx.fillStyle = '#2b6478';
  ctx.beginPath(); ctx.ellipse(-30 * s, 6 * s, 118 * s, 82 * s, 0, 0, 7); ctx.fill();
  ctx.save(); ctx.rotate(jaw);
  ctx.fillStyle = '#26586b';
  ctx.beginPath(); ctx.ellipse(-52 * s, 52 * s, 96 * s, 34 * s, 0.12, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 6; i++) {
    const tx = (-128 + i * 30) * s;
    ctx.beginPath(); ctx.moveTo(tx, 30 * s); ctx.lineTo(tx + 12 * s, 30 * s);
    ctx.lineTo(tx + 6 * s, 4 * s); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 7; i++) {
    const tx = (-138 + i * 30) * s;
    ctx.beginPath(); ctx.moveTo(tx, 34 * s); ctx.lineTo(tx + 13 * s, 34 * s);
    ctx.lineTo(tx + 6 * s, 66 * s); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#ff5d5d';
  ctx.beginPath(); ctx.arc(-38 * s, -34 * s, 17 * s, 0, 7); ctx.fill();
  ctx.fillStyle = '#1a0d0d';
  ctx.beginPath(); ctx.ellipse(-42 * s, -34 * s, 6 * s, 13 * s, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#173d4f'; ctx.lineWidth = 11 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-74 * s, -62 * s); ctx.lineTo(-8 * s, -44 * s); ctx.stroke();
  // electric lure
  ctx.strokeStyle = '#26586b'; ctx.lineWidth = 9 * s;
  ctx.beginPath(); ctx.moveTo(6 * s, -70 * s);
  ctx.quadraticCurveTo(-40 * s, -150 * s, -108 * s, -138 * s); ctx.stroke();
  const pulse = 0.7 + Math.sin(t * 9) * 0.3;
  ctx.fillStyle = `rgba(94,234,212,${0.35 * pulse})`;
  ctx.beginPath(); ctx.arc(-116 * s, -136 * s, 52 * s, 0, 7); ctx.fill();
  ctx.fillStyle = '#a7f3ea';
  ctx.beginPath(); ctx.arc(-116 * s, -136 * s, 20 * s, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(167,243,234,0.9)'; ctx.lineWidth = 3.5 * s;
  for (let i = 0; i < 3; i++) {
    const a = t * 7 + i * 2.1;
    ctx.beginPath(); ctx.moveTo(-116 * s, -136 * s);
    ctx.lineTo((-116 + Math.cos(a) * 46) * s, (-136 + Math.sin(a) * 46) * s); ctx.stroke();
  }
  ctx.restore();
  return head;
}
