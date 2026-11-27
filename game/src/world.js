// The run itself: turkey physics, obstacle and corn spawning, the farmer's
// chase, collisions, score, and the caught / escaped endings.
import {
  VIEW_W, GROUND_Y, TURKEY_X, TURKEY_W, TURKEY_H, TURKEY_DUCK_H,
  GRAVITY, JUMP_V, START_SPEED, MAX_SPEED, SPEED_PER_METER, METERS_PER_PX,
  ESCAPE_DISTANCE_M, FARMER_START_GAP, FARMER_RECOVER_PER_SEC,
  FARMER_HIT_PENALTY, START_LIVES, CORN_SCORE, PIE_SCORE, METER_SCORE, STAGES,
} from './config.js';
import { mulberry32, range, pick, chance } from './random.js';

export function stageFor(distanceM) {
  let stage = STAGES[0];
  for (const s of STAGES) if (distanceM >= s.from) stage = s;
  return stage;
}

export function createWorld(seed) {
  const rng = mulberry32(seed);
  return {
    seed,
    rng,
    state: 'title',
    time: 0,
    distancePx: 0,
    distanceM: 0,
    score: 0,
    lives: START_LIVES,
    speed: START_SPEED,
    turkeyY: GROUND_Y - TURKEY_H,
    turkeyV: 0,
    grounded: true,
    ducking: false,
    duckTimer: 0,
    farmerGap: FARMER_START_GAP,
    farmerGrab: 0,
    obstacles: [],
    pickups: [],
    clouds: [],
    birds: [],
    nextSpawnPx: 700,
    invulnerableUntil: 0,
    flash: 0,
    shake: 0,
    endReason: '',
    best: 0,
    gobble: 0,
  };
}

export function turkeyRect(w) {
  const h = w.ducking ? TURKEY_DUCK_H : TURKEY_H;
  return { x: TURKEY_X, y: w.turkeyY + (TURKEY_H - h), w: TURKEY_W, h };
}

function spawnObstacle(w, x) {
  const d = w.distanceM;
  const kinds = ['hay', 'hay', 'fence', 'oven', 'knife', 'line'];
  if (d > 300) kinds.push('oven', 'knife');
  if (d > 700) kinds.push('oven', 'knife', 'line');
  const kind = pick(w.rng, kinds);
  const base = { kind, x, passed: false, vy: 0, rot: 0, warn: 0 };
  if (kind === 'hay') Object.assign(base, { w: 74, h: 74, y: GROUND_Y - 74 });
  if (kind === 'fence') Object.assign(base, { w: 46, h: 96, y: GROUND_Y - 96 });
  if (kind === 'oven') Object.assign(base, { w: 96, h: 118, y: GROUND_Y - 118 });
  if (kind === 'line') Object.assign(base, { w: 120, h: 150, y: GROUND_Y - 150 });
  if (kind === 'knife') {
    Object.assign(base, { w: 34, h: 92, y: -120, vy: 0, warn: 0.55 });
    base.targetY = GROUND_Y - 92;
  }
  return base;
}

function spawnPickupRow(w, x) {
  const kind = chance(w.rng, 0.16) ? 'pie' : 'corn';
  const n = kind === 'pie' ? 1 : 4;
  const y = kind === 'pie' ? GROUND_Y - 210 : GROUND_Y - 130 - Math.floor(range(w.rng, 0, 2)) * 60;
  for (let i = 0; i < n; i++) {
    w.pickups.push({ kind, x: x + i * 44, y, taken: false, bob: range(w.rng, 0, 6.28) });
  }
}

function spawnClouds(w) {
  for (let i = 0; i < 6; i++) {
    w.clouds.push({ x: range(w.rng, 0, VIEW_W), y: range(w.rng, 30, 190), s: range(w.rng, 0.6, 1.4) });
  }
  for (let i = 0; i < 3; i++) {
    w.birds.push({ x: range(w.rng, 0, VIEW_W), y: range(w.rng, 60, 200), f: range(w.rng, 0, 6.28) });
  }
}

export function startRun(w, seed) {
  const fresh = createWorld(seed == null ? (Math.random() * 1e9) | 0 : seed);
  fresh.state = 'play';
  fresh.best = w.best;
  spawnClouds(fresh);
  // A friendly opening: corn first, then a low hay bale to teach the jump.
  spawnPickupRow(fresh, 560);
  fresh.obstacles.push(spawnObstacle(fresh, 980));
  fresh.obstacles[0].kind = 'hay';
  fresh.obstacles[0].w = 74; fresh.obstacles[0].h = 74; fresh.obstacles[0].y = GROUND_Y - 74;
  fresh.nextSpawnPx = 1500;
  return fresh;
}

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function obstacleRect(o) {
  if (o.kind === 'knife') return { x: o.x + 4, y: o.y + 8, w: o.w - 8, h: o.h - 8 };
  if (o.kind === 'line') return { x: o.x, y: o.y + 118, w: o.w, h: 32 };
  return { x: o.x + 6, y: o.y + 4, w: o.w - 12, h: o.h - 4 };
}

export function updateWorld(w, dt, input, sfx) {
  w.time += dt;
  if (w.flash > 0) w.flash -= dt;
  if (w.shake > 0) w.shake -= dt * 2;

  if (w.state !== 'play') return;

  const duckHeld = input.duckHeld();
  w.ducking = duckHeld && w.grounded;
  if (w.ducking) w.duckTimer += dt; else w.duckTimer = 0;

  // Jump.
  if ((input.jumpPressed) && w.grounded && !w.ducking) {
    w.turkeyV = JUMP_V;
    w.grounded = false;
    if (sfx) sfx.jump();
  }
  // Physics.
  w.turkeyV += GRAVITY * dt;
  w.turkeyY += w.turkeyV * dt;
  if (w.turkeyY >= GROUND_Y - TURKEY_H) {
    w.turkeyY = GROUND_Y - TURKEY_H;
    w.turkeyV = 0;
    w.grounded = true;
  }

  // Speed and distance.
  w.speed = Math.min(MAX_SPEED, START_SPEED + w.distanceM * SPEED_PER_METER);
  const dx = w.speed * dt;
  w.distancePx += dx;
  w.distanceM = w.distancePx * METERS_PER_PX;
  w.score += dx * METERS_PER_PX * METER_SCORE;

  // The farmer recovers ground while the turkey runs clean.
  w.farmerGap = Math.min(FARMER_START_GAP + 60, w.farmerGap + FARMER_RECOVER_PER_SEC * dt);
  w.gobble += dt;

  // Spawn ahead.
  if (w.distancePx + VIEW_W > w.nextSpawnPx) {
    const x = VIEW_W + range(w.rng, 40, 200);
    if (chance(w.rng, 0.42)) spawnPickupRow(w, x);
    else w.obstacles.push(spawnObstacle(w, x));
    w.nextSpawnPx = w.distancePx + VIEW_W + range(w.rng, 380, 620);
  }

  // Move world.
  for (const o of w.obstacles) {
    o.x -= dx;
    if (o.kind === 'knife') {
      if (o.warn > 0) { o.warn -= dt; }
      else if (o.y < o.targetY) { o.vy += 4200 * dt; o.y += o.vy * dt; if (o.y > o.targetY) o.y = o.targetY; }
      o.rot += dt * 9;
    }
  }
  for (const p of w.pickups) { p.x -= dx; p.bob += dt * 5; }
  for (const c of w.clouds) { c.x -= dx * 0.12; if (c.x < -160) { c.x = VIEW_W + 80; c.y = range(w.rng, 30, 190); } }
  for (const b of w.birds) { b.x -= dx * 0.5 + 30 * dt; b.f += dt * 8; if (b.x < -40) { b.x = VIEW_W + 40; b.y = range(w.rng, 60, 200); } }
  w.obstacles = w.obstacles.filter((o) => o.x + o.w > -80);
  w.pickups = w.pickups.filter((p) => p.x > -40);

  // Pickups.
  const tr = turkeyRect(w);
  for (const p of w.pickups) {
    if (p.taken) continue;
    const pr = { x: p.x - 16, y: p.y - 16 + Math.sin(p.bob) * 4, w: 32, h: 32 };
    if (rectsOverlap(tr, pr)) {
      p.taken = true;
      if (p.kind === 'corn') { w.score += CORN_SCORE; if (sfx) sfx.corn(); }
      else {
        w.score += PIE_SCORE;
        if (w.lives < START_LIVES) w.lives += 1;
        if (sfx) sfx.pie();
      }
    }
  }
  w.pickups = w.pickups.filter((p) => !p.taken);

  // Collisions.
  if (w.time > w.invulnerableUntil) {
    for (const o of w.obstacles) {
      if (o.passed) continue;
      if (rectsOverlap(tr, obstacleRect(o))) {
        o.passed = true;
        w.lives -= 1;
        w.farmerGap -= FARMER_HIT_PENALTY;
        w.invulnerableUntil = w.time + 1.1;
        w.flash = 0.35;
        w.shake = 0.5;
        if (sfx) sfx.hit();
        if (w.lives <= 0 || w.farmerGap <= 0) {
          w.state = 'caught';
          w.endReason = w.farmerGap <= 0 ? 'farmer' : 'lives';
          w.farmerGrab = 0;
          if (sfx) sfx.caught();
        }
        break;
      }
    }
  }

  // Escape!
  if (w.distanceM >= ESCAPE_DISTANCE_M) {
    w.state = 'escaped';
    if (sfx) sfx.escaped();
  }
  if (w.distanceM > w.best) w.best = Math.floor(w.distanceM);
}

export function updateCaught(w, dt) {
  w.farmerGrab = Math.min(1, w.farmerGrab + dt * 1.4);
  w.time += dt;
}
