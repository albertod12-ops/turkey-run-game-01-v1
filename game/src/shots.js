// Deterministic screenshot scenes behind ?shot=start|play|kitchen|end.
// Each scene is built directly from the real game state (same world,
// same renderer, same HUD as live play) and frozen, so a screenshot is
// a render of the game itself, repeatable for a fixed seed.
import { GROUND_Y, TURKEY_H } from './config.js';
import { createWorld } from './world.js';

function skyDressing(w) {
  w.clouds = [
    { x: 180, y: 80, s: 1.1 }, { x: 520, y: 130, s: 0.8 }, { x: 900, y: 60, s: 1.3 },
    { x: 1120, y: 150, s: 0.9 },
  ];
  w.birds = [{ x: 700, y: 120, f: 1.0 }, { x: 760, y: 100, f: 2.0 }];
}

function busyRun(w) {
  // A busy, readable mid-run frame: hay + oven + falling knife + laundry
  // line + a corn arc and a pie, with the farmer closing in behind.
  w.obstacles = [
    { kind: 'hay', x: 560, y: GROUND_Y - 74, w: 74, h: 74, passed: false, vy: 0, rot: 0, warn: 0 },
    { kind: 'oven', x: 830, y: GROUND_Y - 118, w: 96, h: 118, passed: false, vy: 0, rot: 0, warn: 0 },
    { kind: 'knife', x: 1060, y: 210, w: 34, h: 92, passed: false, vy: 0, rot: 0.4, warn: 0.4, targetY: GROUND_Y - 92 },
    { kind: 'line', x: 1210, y: GROUND_Y - 150, w: 120, h: 150, passed: false, vy: 0, rot: 0, warn: 0 },
  ];
  w.pickups = [
    { kind: 'corn', x: 420, y: GROUND_Y - 130, taken: false, bob: 0.5 },
    { kind: 'corn', x: 464, y: GROUND_Y - 160, taken: false, bob: 1.2 },
    { kind: 'corn', x: 508, y: GROUND_Y - 160, taken: false, bob: 2.0 },
    { kind: 'pie', x: 700, y: GROUND_Y - 210, taken: false, bob: 0.9 },
  ];
}

function playScene(seed, time, distanceM, score, lives, farmerGap, midJump) {
  const w = createWorld(seed);
  w.state = 'play';
  w.time = time;
  w.distanceM = distanceM;
  w.distancePx = distanceM * 50;
  w.score = score;
  w.lives = lives;
  w.best = Math.max(412, Math.floor(distanceM));
  w.farmerGap = farmerGap;
  w.speed = 330 + distanceM * 0.22;
  skyDressing(w);
  if (midJump) {
    w.turkeyY = GROUND_Y - TURKEY_H - 95;
    w.turkeyV = -260;
    w.grounded = false;
  }
  busyRun(w);
  return w;
}

export function stageShot(name, seed) {
  if (name === 'start') {
    const w = createWorld(seed);
    w.state = 'title';
    w.time = 1.2;
    w.best = 412;
    skyDressing(w);
    return w;
  }
  if (name === 'play') {
    return playScene(seed, 6.5, 322, 486, 3, 132, true);
  }
  if (name === 'kitchen') {
    const w = playScene(seed, 24, 1150, 1740, 2, 64, true);
    w.obstacles[1].x = 780;
    return w;
  }
  if (name === 'end' || name === 'caught') {
    const w = createWorld(seed);
    w.state = 'caught';
    w.endReason = 'farmer';
    w.time = 9;
    w.distanceM = 486;
    w.distancePx = 486 * 50;
    w.score = 612;
    w.lives = 0;
    w.best = 486;
    w.farmerGap = 0;
    w.farmerGrab = 1;
    skyDressing(w);
    return w;
  }
  if (name === 'escaped') {
    const w = createWorld(seed);
    w.state = 'escaped';
    w.time = 30;
    w.distanceM = 1500;
    w.distancePx = 1500 * 50;
    w.score = 2480;
    w.lives = 2;
    w.best = 1500;
    skyDressing(w);
    return w;
  }
  return null;
}

export function shotNames() {
  return ['start', 'play', 'kitchen', 'end'];
}
