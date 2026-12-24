// hud.js — objective banner, whale minimap, hearts, boss bar and the full map.
// Everything is sized to stay readable when the screenshot shrinks to a thumbnail.

import { DISTRICTS, LANDMARKS } from './world.js';
import { VIEW } from './render.js';

function panel(ctx, x, y, w, h, r = 18) {
  ctx.fillStyle = 'rgba(10,34,50,0.84)';
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); ctx.stroke();
}

export function drawObjective(ctx, title, line, sub) {
  ctx.font = '800 30px system-ui, sans-serif';
  const w = Math.max(ctx.measureText(line).width, 330) + 86;
  panel(ctx, 22, 20, w, sub ? 118 : 92);
  ctx.fillStyle = '#ffd94d'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.font = '900 19px system-ui, sans-serif';
  ctx.fillText('★ ' + title.toUpperCase(), 46, 52);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 30px system-ui, sans-serif';
  ctx.fillText(line, 46, 90);
  if (sub) {
    ctx.fillStyle = '#bfe3f2'; ctx.font = '700 21px system-ui, sans-serif';
    ctx.fillText(sub, 46, 122);
  }
}

export function drawHearts(ctx, hp, maxHp, coins, bells) {
  const y = VIEW.h - 58;
  panel(ctx, 22, y - 34, 66 + maxHp * 40 + 210, 52, 26);
  for (let i = 0; i < maxHp; i++) {
    drawHeart(ctx, 58 + i * 40, y - 8, 15, i < hp ? '#ff5d7a' : 'rgba(255,255,255,0.25)');
  }
  ctx.fillStyle = '#ffd94d'; ctx.font = '900 25px system-ui, sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('◉ ' + coins, 66 + maxHp * 40, y - 7);
  ctx.fillStyle = '#ffffff';
  ctx.fillText('🔔 ' + bells + '/3', 66 + maxHp * 40 + 104, y - 7);
}

function drawHeart(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y + r * 0.95);
  ctx.bezierCurveTo(x - r * 1.5, y - r * 0.1, x - r * 0.75, y - r * 1.25, x, y - r * 0.35);
  ctx.bezierCurveTo(x + r * 0.75, y - r * 1.25, x + r * 1.5, y - r * 0.1, x, y + r * 0.95);
  ctx.fill();
}

export function drawControlsHint(ctx, text) {
  ctx.font = '700 19px system-ui, sans-serif';
  const w = ctx.measureText(text).width + 40;
  panel(ctx, VIEW.w - w - 22, VIEW.h - 74, w, 44, 22);
  ctx.fillStyle = '#eaf6fb'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, VIEW.w - w / 2 - 22, VIEW.h - 51);
}

export function drawBossBar(ctx, name, frac) {
  const w = 780, x = (VIEW.w - w) / 2, y = 26;
  ctx.font = '900 30px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = 'rgba(10,20,32,0.65)';
  ctx.fillText(name, VIEW.w / 2 + 2, y + 30 + 2);
  ctx.fillStyle = '#a7f3ea';
  ctx.fillText(name, VIEW.w / 2, y + 30);
  panel(ctx, x, y + 44, w, 34, 17);
  const g = ctx.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, '#ff5d5d'); g.addColorStop(1, '#ff9e5e');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(x + 5, y + 49, Math.max(0, (w - 10) * frac), 24, 12); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.font = '900 20px system-ui, sans-serif';
  ctx.fillText(Math.ceil(frac * 100) + '%', VIEW.w / 2, y + 68);
}

// The minimap is the whale itself: tail left, head right, route and objective marked.
export function drawMinimap(ctx, state, t) {
  const w = 372, h = 148, x = VIEW.w - w - 22, y = 20;
  panel(ctx, x, y, w, h);
  ctx.fillStyle = '#ffd94d'; ctx.font = '900 18px system-ui, sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillText('WHALEBOUND CITY', x + 18, y + 28);
  ctx.fillStyle = '#bfe3f2'; ctx.font = '700 17px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(state.district, x + w - 18, y + 28);
  drawWhaleMap(ctx, x + 16, y + 42, w - 32, h - 56, state, t, false);
}

export function drawWhaleMap(ctx, x, y, w, h, state, t, labels) {
  const px = wx => x + (wx / 5200) * w;
  const midY = y + h * 0.42;
  // body
  ctx.beginPath();
  for (let i = 0; i <= 40; i++) {
    const f = i / 40, wx = f * 5200;
    const top = midY - Math.sin(Math.PI * Math.pow(f, 0.85)) * h * 0.30 - h * 0.06;
    i === 0 ? ctx.moveTo(px(wx), top) : ctx.lineTo(px(wx), top);
  }
  for (let i = 40; i >= 0; i--) {
    const f = i / 40, wx = f * 5200;
    const bot = midY + Math.sin(Math.PI * Math.pow(f, 0.82)) * h * 0.42;
    ctx.lineTo(px(wx), bot);
  }
  ctx.closePath();
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#58a06b'); g.addColorStop(0.35, '#4f86a8'); g.addColorStop(1, '#274e6e');
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2; ctx.stroke();
  // tail fluke + fin
  ctx.fillStyle = '#38698c';
  ctx.beginPath();
  ctx.moveTo(px(150), midY); ctx.lineTo(px(-160), midY - h * 0.34);
  ctx.lineTo(px(-60), midY); ctx.lineTo(px(-160), midY + h * 0.34);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(px(1500), midY + h * 0.2); ctx.lineTo(px(1980), midY + h * 0.52);
  ctx.lineTo(px(1560), midY + h * 0.34); ctx.closePath(); ctx.fill();
  // tiny city skyline riding the back, plus the striped lighthouse on the head
  const roofCols = ['#f9c784', '#f4a7b9', '#a8dadc', '#ffe5d9', '#cdeac0'];
  for (let i = 0; i < 22; i++) {
    const f = 0.16 + i * 0.032, wx = f * 5200;
    const top = midY - Math.sin(Math.PI * Math.pow(f, 0.85)) * h * 0.30 - h * 0.06;
    const bh = h * (0.10 + ((i * 37) % 10) / 10 * 0.13), bw = w * 0.016;
    ctx.fillStyle = roofCols[i % roofCols.length];
    ctx.fillRect(px(wx) - bw / 2, top - bh, bw, bh);
    ctx.fillStyle = '#c1443c';
    ctx.beginPath();
    ctx.moveTo(px(wx) - bw * 0.62, top - bh); ctx.lineTo(px(wx), top - bh - h * 0.055);
    ctx.lineTo(px(wx) + bw * 0.62, top - bh); ctx.closePath(); ctx.fill();
  }
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 ? '#f7f3ea' : '#d94f5c';
    ctx.fillRect(px(4720) - w * 0.008, midY - h * 0.30 - i * h * 0.085, w * 0.016, h * 0.085);
  }
  // eye
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(px(4960), midY - h * 0.02, h * 0.075, 0, 7); ctx.fill();
  ctx.fillStyle = '#17384e';
  ctx.beginPath(); ctx.arc(px(4975), midY - h * 0.02, h * 0.04, 0, 7); ctx.fill();
  // district dividers + labels
  ctx.font = '800 16px system-ui, sans-serif'; ctx.textAlign = 'center';
  for (const d of DISTRICTS) {
    if (labels) {
      ctx.fillStyle = '#ffffff';
      ctx.fillText(d.name, px((d.x0 + d.x1) / 2), y + h + 24);
    }
    ctx.fillStyle = d.tint;
    ctx.beginPath(); ctx.arc(px((d.x0 + d.x1) / 2), midY - h * 0.16, labels ? 8 : 5.5, 0, 7); ctx.fill();
  }
  for (const lm of LANDMARKS) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(px(lm.x), midY - h * 0.26, labels ? 6 : 4, 0, 7); ctx.fill();
  }
  // route hero -> objective
  if (state.objectiveX != null && Math.abs(state.objectiveX - state.heroX) > 80) {
    ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = labels ? 6 : 4.5; ctx.lineCap = 'round';
    ctx.setLineDash([12, 9]); ctx.lineDashOffset = -t * 40;
    ctx.beginPath();
    ctx.moveTo(px(state.heroX), midY - h * 0.16);
    ctx.quadraticCurveTo(px((state.heroX + state.objectiveX) / 2), midY - h * 0.34,
                         px(state.objectiveX), midY - h * 0.16);
    ctx.stroke(); ctx.setLineDash([]);
    const bob = Math.sin(t * 5) * 4;
    ctx.fillStyle = '#ffd94d'; ctx.font = (labels ? '900 34px' : '900 26px') + ' system-ui, sans-serif';
    ctx.fillText('★', px(state.objectiveX), midY - h * 0.30 + bob);
  }
  // hero marker
  ctx.fillStyle = '#ff5d7a'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(px(state.heroX), midY - h * 0.16, labels ? 11 : 8.5, 0, 7);
  ctx.fill(); ctx.stroke();
}

export function drawFullMap(ctx, state, t) {
  ctx.fillStyle = 'rgba(8,28,42,0.88)'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.fillStyle = '#ffd94d'; ctx.font = '900 44px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('WHALEBOUND CITY — MAP OF THE WHALE', VIEW.w / 2, 92);
  ctx.fillStyle = '#bfe3f2'; ctx.font = '700 23px system-ui, sans-serif';
  ctx.fillText('Tail Reef  ·  Fin Harbor  ·  Spine Market  ·  Heart Engine  ·  Head Lighthouse', VIEW.w / 2, 132);
  drawWhaleMap(ctx, 90, 210, VIEW.w - 180, 330, state, t, true);
  ctx.fillStyle = '#ffffff'; ctx.font = '700 23px system-ui, sans-serif';
  ctx.fillText('★ objective      ● you      M / Esc to close', VIEW.w / 2, 640);
}

export function drawBanner(ctx, title, line, color = '#ffd94d') {
  panel(ctx, VIEW.w / 2 - 430, 250, 860, 190, 28);
  ctx.textAlign = 'center';
  ctx.fillStyle = color; ctx.font = '900 58px system-ui, sans-serif';
  ctx.fillText(title, VIEW.w / 2, 340);
  ctx.fillStyle = '#ffffff'; ctx.font = '700 27px system-ui, sans-serif';
  ctx.fillText(line, VIEW.w / 2, 396);
}

export function drawDistrictToast(ctx, name, alpha) {
  if (alpha <= 0) return;
  ctx.save(); ctx.globalAlpha = Math.min(1, alpha);
  ctx.font = '900 46px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(10,34,50,0.55)';
  ctx.fillText(name.toUpperCase(), VIEW.w / 2 + 3, 183);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(name.toUpperCase(), VIEW.w / 2, 180);
  ctx.restore();
}
