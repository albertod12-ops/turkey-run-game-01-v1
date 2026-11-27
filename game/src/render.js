// Every pixel the judge sees. Canvas-drawn autumn art: the turkey, the
// farmer, the farmyard-to-kitchen stages, the HUD, title and end screens.
import {
  VIEW_W, VIEW_H, GROUND_Y, TURKEY_X, TURKEY_W, TURKEY_H,
  ESCAPE_DISTANCE_M, FARMER_NEAR_WARN, START_LIVES,
} from './config.js';
import { stageFor, turkeyRect } from './world.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function text(ctx, s, x, y, size, color, align, weight, font) {
  ctx.fillStyle = color;
  ctx.font = `${weight || 800} ${size}px ${font || 'Trebuchet MS, Verdana, sans-serif'}`;
  ctx.textAlign = align || 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function outlineText(ctx, s, x, y, size, color, stroke, align, weight) {
  ctx.font = `${weight || 900} ${size}px Trebuchet MS, Verdana, sans-serif`;
  ctx.textAlign = align || 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = Math.max(3, size / 8);
  ctx.strokeStyle = stroke;
  ctx.lineJoin = 'round';
  ctx.strokeText(s, x, y);
  ctx.fillStyle = color;
  ctx.fillText(s, x, y);
}

export function drawTurkey(ctx, x, y, scale, opts) {
  const o = opts || {};
  const run = o.runPhase || 0;
  const duck = !!o.duck;
  const caught = !!o.caught;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const legSwing = o.moving ? Math.sin(run * 14) * 7 : 0;
  // Tail fan.
  ctx.fillStyle = '#8a5a2b';
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.translate(0, -6);
    ctx.rotate(i * 0.38);
    ctx.beginPath();
    ctx.ellipse(0, -26, 9, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#c98a3d';
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.translate(0, -4);
    ctx.rotate(i * 0.38);
    ctx.beginPath();
    ctx.ellipse(0, -24, 5, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Legs.
  ctx.strokeStyle = '#e8a13a';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, 26); ctx.lineTo(-8 + legSwing, 40);
  ctx.moveTo(8, 26); ctx.lineTo(8 - legSwing, 40);
  ctx.stroke();
  // Body.
  ctx.fillStyle = '#6b4423';
  ellipse(ctx, 0, 2, 30, 30);
  ctx.fillStyle = '#8a5a2b';
  ellipse(ctx, -4, 6, 24, 22);
  // Wing.
  ctx.fillStyle = '#5a3a1a';
  ctx.beginPath();
  ctx.ellipse(-6, 0, 16, 12, -0.5, 0, Math.PI * 2);
  ctx.fill();
  // Head.
  const hy = duck ? 6 : -26;
  ctx.fillStyle = '#6b4423';
  ellipse(ctx, 26, hy, 15, 14);
  // Beak + wattle.
  ctx.fillStyle = '#f5a623';
  ctx.beginPath();
  ctx.moveTo(38, hy - 2); ctx.lineTo(54, hy + 2); ctx.lineTo(38, hy + 6);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d9382b';
  ctx.beginPath();
  ctx.ellipse(34, hy + 10, 5, 9, 0.2, 0, Math.PI * 2);
  ctx.fill();
  // Eye.
  ctx.fillStyle = '#fff';
  ellipse(ctx, 30, hy - 5, 5, 5);
  ctx.fillStyle = '#1a1a1a';
  ellipse(ctx, 32, hy - 5, 2.6, 2.6);
  if (caught) {
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(26, hy - 9); ctx.lineTo(34, hy - 1);
    ctx.moveTo(34, hy - 9); ctx.lineTo(26, hy - 1);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawFarmer(ctx, x, y, scale, phase, grabbing) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const swing = Math.sin(phase * 12) * 6;
  // Legs (running).
  ctx.strokeStyle = '#3a3a5e';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, 30); ctx.lineTo(-8 + swing, 52);
  ctx.moveTo(8, 30); ctx.lineTo(8 - swing, 52);
  ctx.stroke();
  // Body: plaid shirt + overalls.
  ctx.fillStyle = '#c0392b';
  rr(ctx, -22, -18, 44, 52, 10); ctx.fill();
  ctx.fillStyle = '#2e4a8a';
  rr(ctx, -18, 2, 36, 34, 8); ctx.fill();
  ctx.fillStyle = '#f5d76e';
  ctx.fillRect(-22, 6, 44, 4);
  ctx.fillRect(-22, 18, 44, 4);
  // Arms reaching forward.
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(14, -8); ctx.lineTo(38 + (grabbing ? 10 : 0), -14);
  ctx.moveTo(14, 2); ctx.lineTo(38 + (grabbing ? 10 : 0), -2);
  ctx.stroke();
  // Head + straw hat.
  ctx.fillStyle = '#f2c89b';
  ellipse(ctx, 0, -32, 15, 15);
  ctx.fillStyle = '#e8c33a';
  ctx.beginPath();
  ctx.ellipse(0, -42, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a91e';
  ellipse(ctx, 0, -46, 13, 8);
  // Beard + angry eyes.
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.ellipse(2, -22, 11, 8, 0, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ellipse(ctx, -5, -34, 2.4, 2.4);
  ellipse(ctx, 6, -34, 2.4, 2.4);
  ctx.strokeStyle = '#1a1a1a';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-9, -40); ctx.lineTo(-1, -37);
  ctx.moveTo(10, -40); ctx.lineTo(2, -37);
  ctx.stroke();
  ctx.restore();
}

function drawHay(ctx, o) {
  ctx.fillStyle = '#d9a91e';
  ellipse(ctx, o.x + o.w / 2, o.y + o.h / 2, o.w / 2, o.h / 2);
  ctx.strokeStyle = '#a67c1a';
  ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.ellipse(o.x + o.w / 2, o.y + o.h / 2, o.w / 2 - 8, o.h / 2 - 8 + i * 4, 0, 0.3, Math.PI - 0.3);
    ctx.stroke();
  }
}

function drawOven(ctx, o, t) {
  ctx.fillStyle = '#4a4a52';
  rr(ctx, o.x, o.y, o.w, o.h, 8); ctx.fill();
  ctx.fillStyle = '#2c2c34';
  rr(ctx, o.x + 10, o.y + 34, o.w - 20, o.h - 46, 6); ctx.fill();
  // Fire glow.
  const glow = 0.55 + Math.sin(t * 6 + o.x) * 0.25;
  ctx.fillStyle = `rgba(255,${Math.floor(120 + glow * 80)},20,${0.75 + glow * 0.25})`;
  rr(ctx, o.x + 18, o.y + 46, o.w - 36, o.h - 66, 5); ctx.fill();
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath();
  ctx.moveTo(o.x + 28, o.y + o.h - 26);
  ctx.quadraticCurveTo(o.x + o.w / 2, o.y + 40 + Math.sin(t * 9) * 6, o.x + o.w - 28, o.y + o.h - 26);
  ctx.closePath(); ctx.fill();
  // Chimney + knobs.
  ctx.fillStyle = '#33333a';
  ctx.fillRect(o.x + o.w / 2 - 12, o.y - 22, 24, 24);
  ctx.fillStyle = '#e8e8e8';
  ellipse(ctx, o.x + 22, o.y + 18, 5, 5);
  ellipse(ctx, o.x + o.w - 22, o.y + 18, 5, 5);
  text(ctx, 'HOT!', o.x + o.w / 2, o.y - 34, 15, '#ff5a2a', 'center', 900);
}

function drawKnife(ctx, o) {
  ctx.save();
  ctx.translate(o.x + o.w / 2, o.y + o.h / 2);
  if (o.warn > 0) {
    ctx.globalAlpha = 0.35 + 0.35 * Math.sin(o.warn * 20);
  } else {
    ctx.rotate(Math.sin(o.rot) * 0.5);
  }
  ctx.fillStyle = '#dfe6ee';
  ctx.beginPath();
  ctx.moveTo(-6, -44); ctx.lineTo(10, -20); ctx.lineTo(10, 20); ctx.lineTo(-6, 44); ctx.lineTo(-14, 0);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#9aa5b1';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#5a3a1a';
  rr(ctx, -14, 22, 16, 22, 4); ctx.fill();
  ctx.restore();
  if (o.warn > 0) {
    ctx.fillStyle = 'rgba(217,56,43,0.25)';
    ellipse(ctx, o.x + o.w / 2, GROUND_Y + 6, 30, 8);
    text(ctx, '!', o.x + o.w / 2, o.y - 26, 26, '#d9382b', 'center', 900);
  }
}

function drawFence(ctx, o) {
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(o.x, o.y + 20, o.w, 12);
  ctx.fillRect(o.x, o.y + 56, o.w, 12);
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(o.x + 4, o.y, 10, o.h);
  ctx.fillRect(o.x + o.w - 14, o.y, 10, o.h);
}

function drawLine(ctx, o) {
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(o.x, o.y, 6, o.h);
  ctx.fillRect(o.x + o.w - 6, o.y, 6, o.h);
  ctx.strokeStyle = '#3a2a18';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(o.x, o.y + 8); ctx.lineTo(o.x + o.w, o.y + 8);
  ctx.stroke();
  // Hanging laundry the turkey must duck under.
  ctx.fillStyle = '#e8e8f5';
  ctx.fillRect(o.x + 14, o.y + 8, 34, 44);
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(o.x + 56, o.y + 8, 30, 38);
  ctx.fillStyle = '#2e7d32';
  ctx.fillRect(o.x + 92, o.y + 8, 26, 40);
}

function drawCorn(ctx, p) {
  const bobY = p.y + Math.sin(p.bob) * 4;
  ctx.fillStyle = '#f5c542';
  ellipse(ctx, p.x, bobY, 13, 16);
  ctx.strokeStyle = '#d9a91e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(p.x - 6, bobY - 8); ctx.lineTo(p.x - 6, bobY + 8);
  ctx.moveTo(p.x, bobY - 10); ctx.lineTo(p.x, bobY + 10);
  ctx.moveTo(p.x + 6, bobY - 8); ctx.lineTo(p.x + 6, bobY + 8);
  ctx.stroke();
  ctx.fillStyle = '#2e7d32';
  ctx.beginPath();
  ctx.moveTo(p.x - 8, bobY - 12); ctx.lineTo(p.x + 8, bobY - 12); ctx.lineTo(p.x, bobY - 22);
  ctx.closePath(); ctx.fill();
}

function drawPie(ctx, p) {
  const bobY = p.y + Math.sin(p.bob) * 4;
  ctx.fillStyle = '#e8a13a';
  ctx.beginPath();
  ctx.moveTo(p.x - 20, bobY + 12); ctx.lineTo(p.x + 20, bobY + 12); ctx.lineTo(p.x + 4, bobY - 16);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.moveTo(p.x - 14, bobY + 12); ctx.lineTo(p.x + 14, bobY + 12); ctx.lineTo(p.x + 2, bobY - 8);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff';
  ellipse(ctx, p.x, bobY - 14, 8, 6);
}

function drawBackground(ctx, w) {
  const stage = stageFor(w.distanceM);
  const grad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  grad.addColorStop(0, stage.skyTop);
  grad.addColorStop(1, stage.skyBot);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y + 2);
  // Sun.
  ctx.fillStyle = '#fff3b0';
  ellipse(ctx, 1120, 90, 52, 52);
  ctx.fillStyle = '#ffe27a';
  ellipse(ctx, 1120, 90, 40, 40);
  // Clouds.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (const c of w.clouds) {
    ellipse(ctx, c.x, c.y, 52 * c.s, 20 * c.s);
    ellipse(ctx, c.x + 30 * c.s, c.y + 6, 36 * c.s, 16 * c.s);
    ellipse(ctx, c.x - 32 * c.s, c.y + 8, 30 * c.s, 14 * c.s);
  }
  // Birds.
  ctx.strokeStyle = '#3a2a18';
  ctx.lineWidth = 3;
  for (const b of w.birds) {
    const flap = Math.sin(b.f) * 5;
    ctx.beginPath();
    ctx.moveTo(b.x - 12, b.y + flap); ctx.quadraticCurveTo(b.x, b.y - 6, b.x + 12, b.y + flap);
    ctx.stroke();
  }
  // Far hills.
  ctx.fillStyle = stage.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, 480);
  for (let x = 0; x <= VIEW_W; x += 80) {
    ctx.quadraticCurveTo(x + 40, 430 - ((x / 80) % 2) * 24, x + 80, 480);
  }
  ctx.lineTo(VIEW_W, GROUND_Y); ctx.lineTo(0, GROUND_Y);
  ctx.closePath(); ctx.fill();
  // Near hills + trees.
  ctx.fillStyle = stage.hill;
  ctx.beginPath();
  ctx.moveTo(0, 540);
  for (let x = 0; x <= VIEW_W; x += 160) {
    ctx.quadraticCurveTo(x + 80, 500 - ((x / 160) % 2) * 30, x + 160, 540);
  }
  ctx.lineTo(VIEW_W, GROUND_Y); ctx.lineTo(0, GROUND_Y);
  ctx.closePath(); ctx.fill();
  // Fence posts scrolling by.
  ctx.fillStyle = '#7a4a1e';
  const off = (w.distancePx * 0.9) % 130;
  for (let x = -off; x < VIEW_W; x += 130) {
    ctx.fillRect(x, 520, 10, 80);
    ctx.fillRect(x - 4, 512, 18, 10);
  }
  ctx.fillRect(0, 540, VIEW_W, 8);
  // Ground.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = stage.groundLine;
  ctx.fillRect(0, GROUND_Y, VIEW_W, 6);
  const goff = w.distancePx % 46;
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let x = -goff; x < VIEW_W; x += 46) {
    ctx.fillRect(x, GROUND_Y + 26, 26, 5);
    ctx.fillRect(x + 12, GROUND_Y + 70, 20, 5);
  }
  // Stage banner.
  if (w.state === 'play') {
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    rr(ctx, VIEW_W / 2 - 150, 84, 300, 34, 17); ctx.fill();
    text(ctx, stage.label, VIEW_W / 2, 102, 20, '#ffe9a8', 'center', 900);
  }
}

function drawHUD(ctx, w) {
  // Top bar.
  ctx.fillStyle = 'rgba(20,12,4,0.55)';
  rr(ctx, 16, 14, 560, 64, 14); ctx.fill();
  text(ctx, `SCORE ${Math.floor(w.score)}`, 34, 34, 24, '#fff', 'left', 900);
  text(ctx, `DIST ${Math.floor(w.distanceM)} m / ${ESCAPE_DISTANCE_M} m`, 34, 62, 17, '#ffd23e', 'left', 800);
  // Lives as hearts.
  for (let i = 0; i < START_LIVES; i++) {
    const x = 480 + i * 30;
    const y = 46;
    ctx.fillStyle = i < w.lives ? '#ff4d6d' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(x, y + 8);
    ctx.bezierCurveTo(x - 12, y - 4, x - 6, y - 14, x, y - 5);
    ctx.bezierCurveTo(x + 6, y - 14, x + 12, y - 4, x, y + 8);
    ctx.fill();
  }
  // Farmer gap bar (right side).
  ctx.fillStyle = 'rgba(20,12,4,0.55)';
  rr(ctx, VIEW_W - 336, 14, 320, 64, 14); ctx.fill();
  text(ctx, 'FARMER', VIEW_W - 318, 34, 15, '#ffb3a0', 'left', 900);
  const gapFrac = Math.max(0, Math.min(1, w.farmerGap / 210));
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  rr(ctx, VIEW_W - 318, 48, 176, 12, 6); ctx.fill();
  ctx.fillStyle = gapFrac > 0.35 ? '#7ddc5a' : '#ff4d3d';
  rr(ctx, VIEW_W - 318, 48, Math.max(8, 176 * gapFrac), 12, 6); ctx.fill();
  text(ctx, gapFrac > 0.35 ? 'BEHIND YOU' : 'TOO CLOSE!', VIEW_W - 18, 54, 14, gapFrac > 0.35 ? '#c9f7b0' : '#ffb3a0', 'right', 900);
  // Escape progress.
  const prog = Math.min(1, w.distanceM / ESCAPE_DISTANCE_M);
  ctx.fillStyle = 'rgba(20,12,4,0.55)';
  rr(ctx, 16, VIEW_H - 34, 420, 20, 10); ctx.fill();
  ctx.fillStyle = '#7ddc5a';
  rr(ctx, 18, VIEW_H - 32, Math.max(8, 416 * prog), 16, 8); ctx.fill();
  text(ctx, `ESCAPE ${Math.floor(prog * 100)}%`, 440, VIEW_H - 24, 15, '#fff', 'left', 900);
  if (w.farmerGap < FARMER_NEAR_WARN && w.state === 'play') {
    const blink = 0.5 + 0.5 * Math.sin(w.time * 10);
    ctx.fillStyle = `rgba(217,56,43,${0.08 + blink * 0.1})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    outlineText(ctx, 'HE IS RIGHT BEHIND YOU — RUN!', VIEW_W / 2, 150, 30, '#fff', '#7a1508');
  }
}

function drawTitle(ctx, w) {
  ctx.fillStyle = 'rgba(30,10,2,0.45)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Title card.
  ctx.fillStyle = 'rgba(255,244,214,0.96)';
  rr(ctx, 190, 96, 900, 300, 24); ctx.fill();
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 5;
  rr(ctx, 190, 96, 900, 300, 24); ctx.stroke();
  outlineText(ctx, 'GOBBLE DASH', 640, 168, 84, '#c0392b', '#7a1508');
  text(ctx, 'A TURKEY ESCAPE GAME', 640, 226, 26, '#6b4423', 'center', 900);
  text(ctx, 'Thanksgiving is coming. The farmer is coming faster.', 640, 264, 22, '#3a2a18', 'center', 700);
  text(ctx, 'Outrun him from the farmyard to the forest — dodge the ovens,', 640, 296, 20, '#3a2a18', 'center', 700);
  text(ctx, 'duck the laundry lines, catch the corn, and do NOT get carved.', 640, 324, 20, '#3a2a18', 'center', 700);
  // Controls.
  ctx.fillStyle = 'rgba(20,12,4,0.55)';
  rr(ctx, 330, 420, 620, 92, 16); ctx.fill();
  text(ctx, 'SPACE / CLICK — JUMP        S / ↓ — DUCK', 640, 448, 22, '#fff', 'center', 800);
  text(ctx, 'P — PAUSE        M — MUTE        R — RESTART', 640, 482, 20, '#ffe9a8', 'center', 800);
  const pulse = 0.6 + 0.4 * Math.sin(w.time * 4);
  ctx.fillStyle = `rgba(192,57,43,${pulse})`;
  rr(ctx, 470, 540, 340, 62, 31); ctx.fill();
  text(ctx, '▶  START THE RUN', 640, 572, 26, '#fff', 'center', 900);
  if (w.best > 0) text(ctx, `BEST ESCAPE: ${w.best} m`, 640, 636, 20, '#ffe9a8', 'center', 900);
  text(ctx, '3 lives. 1500 m to freedom. The oven is always on.', 640, 668, 17, '#fff', 'center', 700);
}

function drawEnd(ctx, w) {
  const escaped = w.state === 'escaped';
  ctx.fillStyle = escaped ? 'rgba(20,60,20,0.55)' : 'rgba(40,8,4,0.6)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = 'rgba(255,244,214,0.97)';
  rr(ctx, 240, 130, 800, 330, 24); ctx.fill();
  ctx.strokeStyle = escaped ? '#2e7d32' : '#c0392b';
  ctx.lineWidth = 5;
  rr(ctx, 240, 130, 800, 330, 24); ctx.stroke();
  if (escaped) {
    outlineText(ctx, 'ESCAPED!', 640, 200, 76, '#2e7d32', '#123d16');
    text(ctx, 'The turkey reached the forest. No dinner tonight.', 640, 262, 24, '#3a2a18', 'center', 800);
    text(ctx, 'The farmer is still looking for his carving knife.', 640, 296, 20, '#3a2a18', 'center', 700);
  } else {
    outlineText(ctx, 'CAUGHT!', 640, 200, 76, '#c0392b', '#7a1508');
    text(ctx, w.endReason === 'farmer' ? 'The farmer grabbed you by the tail feathers.' : 'Three stumbles — and the farmer caught up.', 640, 262, 24, '#3a2a18', 'center', 800);
    text(ctx, 'Thanksgiving dinner is served. Better luck next run.', 640, 296, 20, '#3a2a18', 'center', 700);
  }
  text(ctx, `SCORE ${Math.floor(w.score)}      DISTANCE ${Math.floor(w.distanceM)} m`, 640, 348, 26, '#1a1a1a', 'center', 900);
  text(ctx, `BEST ${Math.max(w.best, Math.floor(w.distanceM))} m`, 640, 388, 20, '#6b4423', 'center', 800);
  const pulse = 0.6 + 0.4 * Math.sin(w.time * 4);
  ctx.fillStyle = escaped ? `rgba(46,125,50,${pulse})` : `rgba(192,57,43,${pulse})`;
  rr(ctx, 470, 490, 340, 62, 31); ctx.fill();
  text(ctx, '↻  RUN AGAIN  (SPACE)', 640, 522, 24, '#fff', 'center', 900);
  text(ctx, 'Tip: jump late over ovens, duck early under laundry lines.', 640, 580, 18, '#ffe9a8', 'center', 700);
}

function drawPaused(ctx, w) {
  ctx.fillStyle = 'rgba(20,12,4,0.6)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  outlineText(ctx, 'PAUSED', 640, 330, 64, '#fff', '#1a1a1a');
  text(ctx, 'Press P to keep running', 640, 396, 22, '#ffe9a8', 'center', 800);
}

export function drawScene(ctx, w) {
  ctx.save();
  if (w.shake > 0) {
    ctx.translate((Math.random() - 0.5) * w.shake * 14, (Math.random() - 0.5) * w.shake * 14);
  }
  drawBackground(ctx, w);

  // Pickups.
  for (const p of w.pickups) {
    if (p.kind === 'corn') drawCorn(ctx, p);
    else drawPie(ctx, p);
  }
  // Obstacles.
  for (const o of w.obstacles) {
    if (o.kind === 'hay') drawHay(ctx, o);
    else if (o.kind === 'oven') drawOven(ctx, o, w.time);
    else if (o.kind === 'knife') drawKnife(ctx, o);
    else if (o.kind === 'fence') drawFence(ctx, o);
    else if (o.kind === 'line') drawLine(ctx, o);
  }

  // Farmer: chases from the left, gap in pixels behind the turkey.
  const farmerX = TURKEY_X - 90 - w.farmerGap;
  const farmerScale = 1.05;
  if (w.state === 'caught') {
    const grab = w.farmerGrab;
    const fx = TURKEY_X - 90 - w.farmerGap + grab * (w.farmerGap + 40);
    drawFarmer(ctx, fx, GROUND_Y - 58, farmerScale, w.time, true);
    drawTurkey(ctx, TURKEY_X + 32, GROUND_Y - TURKEY_H + 10 + grab * 6, 1, { caught: true, runPhase: 0 });
  } else {
    drawFarmer(ctx, farmerX, GROUND_Y - 58, farmerScale, w.time, false);
    const tr = turkeyRect(w);
    drawTurkey(ctx, tr.x + tr.w / 2, tr.y + tr.h - 8, w.ducking ? 0.92 : 1, {
      duck: w.ducking,
      moving: w.state === 'play',
      runPhase: w.time,
    });
  }

  // Hit flash.
  if (w.flash > 0) {
    ctx.fillStyle = `rgba(255,40,20,${w.flash * 0.8})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }

  if (w.state === 'play' || w.state === 'paused') drawHUD(ctx, w);
  if (w.state === 'title') {
    drawTurkey(ctx, 300, GROUND_Y - 40, 1.6, { moving: false, runPhase: 0 });
    drawFarmer(ctx, 980, GROUND_Y - 58, 1.1, w.time, false);
    drawTitle(ctx, w);
  }
  if (w.state === 'caught' || w.state === 'escaped') drawEnd(ctx, w);
  if (w.state === 'paused') drawPaused(ctx, w);
  ctx.restore();
}
