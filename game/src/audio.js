// Tiny synthesized sound effects. No audio files, no network: every sound
// is an oscillator shaped in code, created on the first user gesture.
export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    const t = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    gain.gain.setValueAtTime(vol || 0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain).connect(c.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    isMuted() { return muted; },
    jump() { tone(300, 0.16, 'square', 0.07, 620); },
    corn() { tone(880, 0.09, 'sine', 0.1, 1320); },
    pie() { tone(523, 0.12, 'triangle', 0.12, 784); setTimeout(() => tone(1046, 0.16, 'triangle', 0.1), 90); },
    hit() { tone(160, 0.25, 'sawtooth', 0.14, 60); },
    caught() { tone(220, 0.5, 'sawtooth', 0.14, 55); setTimeout(() => tone(110, 0.7, 'sawtooth', 0.12, 40), 220); },
    escaped() {
      [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.12), i * 130));
    },
    click() { tone(700, 0.05, 'sine', 0.08); },
  };
}
