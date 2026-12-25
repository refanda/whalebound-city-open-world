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

export function drawHearts(ctx, hp, maxHp, coins, bells, level = 1, xpFrac = 0) {
  const y = VIEW.h - 58;
  panel(ctx, 22, y - 34, 66 + maxHp * 40 + 330, 52, 26);
  for (let i = 0; i < maxHp; i++) {
    drawHeart(ctx, 58 + i * 40, y - 8, 15, i < hp ? '#ff5d7a' : 'rgba(255,255,255,0.25)');
  }
  ctx.fillStyle = '#ffd94d'; ctx.font = '900 25px system-ui, sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('◉ ' + coins, 66 + maxHp * 40, y - 7);
  ctx.fillStyle = '#ffffff';
  ctx.fillText('🔔 ' + bells + '/3', 66 + maxHp * 40 + 104, y - 7);
  // keeper level + XP bar
  const lx = 66 + maxHp * 40 + 218;
  ctx.fillStyle = '#a7f3ea'; ctx.font = '900 23px system-ui, sans-serif';
  ctx.fillText('LV ' + level, lx, y - 14);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.beginPath(); ctx.roundRect(lx, y + 2, 92, 10, 5); ctx.fill();
  ctx.fillStyle = '#4dd0c4';
  ctx.beginPath(); ctx.roundRect(lx, y + 2, Math.max(6, 92 * xpFrac), 10, 5); ctx.fill();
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
    const bh = h * (0.055 + ((i * 37) % 10) / 10 * 0.075), bw = w * 0.02;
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
  ctx.font = '900 21px system-ui, sans-serif'; ctx.textAlign = 'center';
  for (const d of DISTRICTS) {
    if (labels) {
      const cx = px((d.x0 + d.x1) / 2), tw = ctx.measureText(d.name).width + 26;
      ctx.fillStyle = 'rgba(8,28,42,0.88)';
      ctx.beginPath(); ctx.roundRect(cx - tw / 2, midY + h * 0.13, tw, 34, 17); ctx.fill();
      ctx.strokeStyle = d.tint; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.fillText(d.name, cx, midY + h * 0.13 + 24);
    }
    ctx.fillStyle = d.tint;
    ctx.beginPath(); ctx.arc(px((d.x0 + d.x1) / 2), midY - h * 0.16, labels ? 8 : 5.5, 0, 7); ctx.fill();
  }
  for (const lm of LANDMARKS) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(px(lm.x), midY - h * 0.26, labels ? 6 : 4, 0, 7); ctx.fill();
  }
  // the whole road network: spine highway plus branches to every landmark,
  // so the map reads as a free-roam world, not a one-way track
  if (labels) {
    // three solid lanes + cross streets: a street grid on the whale's back
    ctx.strokeStyle = 'rgba(255,248,231,0.92)'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    for (const dy of [-0.26, -0.14, -0.02]) {
      ctx.beginPath();
      ctx.moveTo(px(240), midY + h * dy);
      ctx.quadraticCurveTo(px(2600), midY + h * (dy - 0.10), px(4920), midY + h * dy);
      ctx.stroke();
    }
    ctx.lineWidth = 6;
    for (let wx = 700; wx < 5000; wx += 620) {
      ctx.beginPath();
      ctx.moveTo(px(wx), midY - h * 0.30);
      ctx.quadraticCurveTo(px(wx + 90), midY - h * 0.14, px(wx + 180), midY + h * 0.02);
      ctx.stroke();
    }
    ctx.setLineDash([3, 13]); ctx.lineWidth = 5;
    for (const lm of LANDMARKS) {
      ctx.beginPath();
      ctx.moveTo(px(lm.x), midY - h * 0.18);
      ctx.quadraticCurveTo(px(lm.x + 160), midY - h * 0.02, px(lm.x + 330), midY + h * 0.10);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(px(lm.x), midY - h * 0.18);
      ctx.quadraticCurveTo(px(lm.x - 180), midY - h * 0.34, px(lm.x - 360), midY - h * 0.22);
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }
  // route hero -> objective
  if (state.objectiveX != null && Math.abs(state.objectiveX - state.heroX) > 80) {
    ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = labels ? 11 : 5; ctx.lineCap = 'round';
    ctx.setLineDash([12, 9]); ctx.lineDashOffset = -t * 40;
    ctx.beginPath();
    ctx.moveTo(px(state.heroX), midY - h * 0.16);
    ctx.quadraticCurveTo(px((state.heroX + state.objectiveX) / 2), midY - h * 0.34,
                         px(state.objectiveX), midY - h * 0.16);
    ctx.stroke(); ctx.setLineDash([]);
    if (labels) { // arrowhead on the gold route, direction of travel
      const dir = Math.sign(state.objectiveX - state.heroX) || 1;
      const ax = px(state.objectiveX) - dir * 46, ay = midY - h * 0.20;
      ctx.fillStyle = '#ffd94d'; ctx.beginPath();
      ctx.moveTo(ax + dir * 30, ay); ctx.lineTo(ax - dir * 16, ay - 17);
      ctx.lineTo(ax - dir * 16, ay + 17); ctx.closePath(); ctx.fill();
    }
    const bob = Math.sin(t * 5) * 4;
    ctx.fillStyle = '#ffd94d'; ctx.font = (labels ? '900 34px' : '900 26px') + ' system-ui, sans-serif';
    ctx.fillText('★', px(state.objectiveX), midY - h * 0.30 + bob);
  }
  // hero marker
  ctx.fillStyle = '#ff5d7a'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(px(state.heroX), midY - h * 0.16, labels ? 13 : 8.5, 0, 7);
  ctx.fill(); ctx.stroke();
  if (labels) {
    ctx.fillStyle = '#ff5d7a'; ctx.font = '900 24px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('▼ YOU', px(state.heroX), midY - h * 0.16 - 30);
  }
}

export function drawFullMap(ctx, state, t) {
  ctx.fillStyle = 'rgba(8,28,42,0.985)'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.fillStyle = '#ffd94d'; ctx.font = '900 50px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MAP OF THE WHALE — FREE-ROAM', VIEW.w / 2, 78);
  ctx.fillStyle = '#ffffff'; ctx.font = '800 27px system-ui, sans-serif';
  ctx.fillText('5 districts · branching roads · roam any direction, on foot or by scooter',
               VIEW.w / 2, 122);
  drawWhaleMap(ctx, 70, 168, VIEW.w - 140, 360, state, t, true);
  // quest + inventory strip: what you carry and where the gold route leads
  panel(ctx, 120, 612, VIEW.w - 240, 132, 24);
  ctx.fillStyle = '#ffd94d'; ctx.font = '900 28px system-ui, sans-serif';
  ctx.fillText(state.objectiveLine || 'Explore the whale!', VIEW.w / 2, 656);
  ctx.fillStyle = '#ffffff';
  fitFont(ctx, state.inventoryLine || '', VIEW.w - 300, 26);
  ctx.fillText(state.inventoryLine || '', VIEW.w / 2, 700);
  ctx.fillStyle = '#bfe3f2'; ctx.font = '700 20px system-ui, sans-serif';
  ctx.fillText('★ objective     ● you     M / Esc to close', VIEW.w / 2, 778);
}

// Shrink a bold line until it fits its panel — never clipped at the edges.
function fitFont(ctx, text, maxWidth, size) {
  let s = size;
  ctx.font = `900 ${s}px system-ui, sans-serif`;
  while (ctx.measureText(text).width > maxWidth && s > 15) {
    s -= 1;
    ctx.font = `900 ${s}px system-ui, sans-serif`;
  }
}

// Victory panel: the saved world, your level and everything you collected.
export function drawVictory(ctx, stats) {
  panel(ctx, VIEW.w / 2 - 470, 44, 940, 282, 30);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd94d'; ctx.font = '900 68px system-ui, sans-serif';
  ctx.fillText('★ WORLD SAVED! ★', VIEW.w / 2, 134);
  ctx.fillStyle = '#ffffff'; ctx.font = '800 29px system-ui, sans-serif';
  ctx.fillText('Vesskar fled — the whale sings again!', VIEW.w / 2, 182);
  ctx.fillStyle = '#a7f3ea';
  fitFont(ctx, stats, 830, 28);
  ctx.fillText(stats, VIEW.w / 2, 232);
  ctx.fillStyle = '#7bf1a8'; ctx.font = '900 25px system-ui, sans-serif';
  ctx.fillText('✓ QUEST COMPLETE   ✓ 3/3 Song Bells   ✓ Boss driven off', VIEW.w / 2, 286);
  ctx.fillStyle = '#bfe3f2'; ctx.font = '700 22px system-ui, sans-serif';
  ctx.fillText('Free-roam the whole city · M map · R play again', VIEW.w / 2, 316);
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
