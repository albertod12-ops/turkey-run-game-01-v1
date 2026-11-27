// Keyboard and pointer input. Held keys steer, pressed keys fire once.
// Clicks count as a jump and also hit the on-screen buttons.
export const ACTION_JUMP = 1;
export const ACTION_DUCK = 2;
export const ACTION_START = 4;
export const ACTION_RESTART = 8;
export const ACTION_PAUSE = 16;
export const ACTION_MUTE = 32;

export function createInput(canvas) {
  const held = new Set();
  let pressed = 0;
  let click = null;

  function keyName(e) {
    const k = e.key;
    if (k === ' ' || k === 'ArrowUp' || k === 'ArrowDown' || k === 'ArrowLeft' || k === 'ArrowRight') {
      e.preventDefault();
    }
    return k;
  }

  window.addEventListener('keydown', (e) => {
    const k = keyName(e);
    if (e.repeat) return;
    held.add(k);
    if (k === ' ' || k === 'ArrowUp' || k === 'w' || k === 'W') pressed |= ACTION_JUMP | ACTION_START | ACTION_RESTART;
    if (k === 'ArrowDown' || k === 's' || k === 'S') pressed |= ACTION_DUCK;
    if (k === 'Enter') pressed |= ACTION_START | ACTION_RESTART;
    if (k === 'p' || k === 'P' || k === 'Escape') pressed |= ACTION_PAUSE;
    if (k === 'm' || k === 'M') pressed |= ACTION_MUTE;
    if (k === 'r' || k === 'R') pressed |= ACTION_RESTART;
  });
  window.addEventListener('keyup', (e) => held.delete(keyName(e)));

  function pointer(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    click = { x: (e.clientX - rect.left) * scaleX, y: (e.clientY - rect.top) * scaleY };
    pressed |= ACTION_JUMP | ACTION_START | ACTION_RESTART;
  }
  canvas.addEventListener('pointerdown', pointer);
  canvas.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    pressed |= ACTION_DUCK;
  });

  return {
    duckHeld() {
      return held.has('ArrowDown') || held.has('s') || held.has('S');
    },
    takePressed() {
      const p = pressed;
      pressed = 0;
      return p;
    },
    takeClick() {
      const c = click;
      click = null;
      return c;
    },
    clear() {
      pressed = 0;
      click = null;
    },
  };
}
