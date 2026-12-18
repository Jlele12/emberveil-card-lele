// audio.js — original sound, synthesised with WebAudio: no audio files. A soft chime for
// a commit, a low thud for damage, a rising arpeggio for victory, a falling one for loss.

let ctx = null;
let enabled = true;

function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

/** One note: `freq` Hz, starting `when` s from now, lasting `dur` s, at `vol`. */
function tone(freq, dur = 0.15, vol = 0.15, type = 'sine', when = 0) {
  if (!enabled) return;
  const c = ac();
  const t0 = c.currentTime + when;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  pick: () => tone(520, 0.08, 0.08, 'triangle'),
  commit: () => { tone(330, 0.12, 0.1, 'triangle'); tone(440, 0.12, 0.08, 'triangle', 0.06); },
  clash: () => { tone(150, 0.25, 0.2, 'sawtooth'); tone(90, 0.3, 0.15, 'square', 0.02); },
  damage: () => tone(110, 0.35, 0.25, 'square'),
  mend: () => { tone(660, 0.1, 0.08, 'sine'); tone(880, 0.14, 0.08, 'sine', 0.08); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.28, 0.14, 'triangle', i * 0.13)),
  loss: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.32, 0.14, 'sine', i * 0.16)),
};

export function toggleSound() {
  enabled = !enabled;
  return enabled;
}
