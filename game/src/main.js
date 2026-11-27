// Gobble Dash — boot and main loop. Reads ?seed=N and ?shot=<scene> from
// the URL: a shot stages that scene, paints it and stops, so a screenshot
// is a deterministic render of the game. Otherwise it runs the live game.
import { VIEW_W, VIEW_H } from './config.js';
import { createWorld, startRun, updateWorld, updateCaught } from './world.js';
import { createInput, ACTION_JUMP, ACTION_START, ACTION_RESTART, ACTION_PAUSE, ACTION_MUTE } from './input.js';
import { createAudio } from './audio.js';
import { drawScene } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || '7') || 7;
const shot = params.get('shot');

const input = createInput(canvas);
const sfx = createAudio();
const muteBtn = document.getElementById('mute');
if (muteBtn) {
  muteBtn.addEventListener('click', () => {
    const muted = sfx.toggleMute();
    muteBtn.textContent = muted ? 'SOUND: OFF (M)' : 'SOUND: ON (M)';
  });
}

let world = createWorld(seed);
world.best = 0;
try {
  world.best = Number(localStorage.getItem('gobble-dash-best') || '0') || 0;
} catch {
  world.best = 0;
}
function saveBest() {
  try {
    localStorage.setItem('gobble-dash-best', String(Math.max(world.best, Math.floor(world.distanceM))));
  } catch { /* storage unavailable: best score is session-only */ }
}

if (shot) {
  const staged = stageShot(shot, seed);
  if (staged) {
    world = staged;
    drawScene(ctx, world);
    drawScene(ctx, world);
    window.__shotReady = true;
    document.title = `Gobble Dash — shot ${shot}`;
  }
} else {
  world.state = 'title';
  // A calm farmyard behind the title card.
  world.clouds = [
    { x: 200, y: 80, s: 1.1 }, { x: 520, y: 130, s: 0.8 }, { x: 900, y: 60, s: 1.3 },
    { x: 1100, y: 150, s: 0.9 },
  ];
  world.birds = [{ x: 700, y: 120, f: 1.0 }, { x: 760, y: 100, f: 2.0 }];

  let last = performance.now();
  let paused = false;

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const pressed = input.takePressed();
    const click = input.takeClick();

    if (pressed & ACTION_MUTE) {
      const muted = sfx.toggleMute();
      document.getElementById('mute').textContent = muted ? 'SOUND: OFF (M)' : 'SOUND: ON (M)';
    }
    if (pressed & ACTION_PAUSE) {
      if (world.state === 'play') { world.state = 'paused'; paused = true; }
      else if (world.state === 'paused') { world.state = 'play'; paused = false; }
    }

    if (world.state === 'title') {
      world.time += dt;
      if ((pressed & ACTION_START) || (click && click.y > 540 && click.y < 602 && click.x > 470 && click.x < 810)) {
        sfx.unlock();
        sfx.click();
        world = startRun(world, (Math.random() * 1e9) | 0);
      }
    } else if (world.state === 'play') {
      const live = { duckHeld: () => input.duckHeld(), jumpPressed: !!(pressed & ACTION_JUMP) };
      updateWorld(world, dt, live, sfx);
      if (world.state === 'caught' || world.state === 'escaped') saveBest();
    } else if (world.state === 'caught') {
      updateCaught(world, dt);
      if (pressed & ACTION_RESTART) {
        sfx.click();
        world = startRun(world, (Math.random() * 1e9) | 0);
      }
    } else if (world.state === 'escaped') {
      world.time += dt;
      if (pressed & ACTION_RESTART) {
        sfx.click();
        world = startRun(world, (Math.random() * 1e9) | 0);
      }
    } else if (world.state === 'paused') {
      // Frozen frame; nothing moves.
    }

    drawScene(ctx, world);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// Keep the page honest: no network, no external assets.
window.addEventListener('error', (e) => {
  const el = document.getElementById('err');
  if (el) el.textContent = `Error: ${e.message}`;
});
