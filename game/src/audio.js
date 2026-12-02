// Synthesised sound effects via WebAudio — no audio files, no network.
// The context is created lazily on the first user gesture (browsers require
// it); in demo/screenshot mode it stays silent.

const state = {
  ctx: null,
  muted: false,
  master: null,
};

export function ensureAudio() {
  if (state.ctx) {
    if (state.ctx.state === 'suspended') state.ctx.resume();
    return;
  }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    state.ctx = new AC();
    state.master = state.ctx.createGain();
    state.master.gain.value = 0.35;
    state.master.connect(state.ctx.destination);
  } catch {
    state.ctx = null;
  }
}

export function setMuted(m) {
  state.muted = m;
  if (state.master) state.master.gain.value = m ? 0 : 0.35;
}

export function isMuted() {
  return state.muted;
}

function tone(freq0, freq1, dur, type, vol) {
  if (!state.ctx || state.muted) return;
  const t = state.ctx.currentTime;
  const osc = state.ctx.createOscillator();
  const g = state.ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq0, t);
  osc.frequency.exponentialRampToValueAtTime(Math.max(1, freq1), t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(g);
  g.connect(state.master);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noise(dur, vol, lowpass) {
  if (!state.ctx || state.muted) return;
  const t = state.ctx.currentTime;
  const len = Math.max(1, Math.floor(state.ctx.sampleRate * dur));
  const buf = state.ctx.createBuffer(1, len, state.ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = state.ctx.createBufferSource();
  src.buffer = buf;
  const filter = state.ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const g = state.ctx.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  src.connect(filter);
  filter.connect(g);
  g.connect(state.master);
  src.start(t);
}

export const sfx = {
  shoot() { tone(880, 320, 0.08, 'square', 0.12); },
  burst() { tone(1200, 500, 0.1, 'square', 0.16); },
  explosion() { noise(0.35, 0.5, 900); tone(160, 40, 0.3, 'sine', 0.4); },
  bigExplosion() { noise(0.7, 0.6, 600); tone(120, 30, 0.6, 'sine', 0.5); },
  hit() { tone(220, 60, 0.25, 'sawtooth', 0.35); noise(0.2, 0.3, 1200); },
  powerup() { tone(523, 523, 0.09, 'square', 0.18); setTimeout(() => tone(659, 659, 0.09, 'square', 0.18), 90); setTimeout(() => tone(784, 784, 0.14, 'square', 0.2), 180); },
  waveClear() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, f, 0.12, 'square', 0.18), i * 110)); },
  gameOver() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, f * 0.9, 0.22, 'triangle', 0.22), i * 180)); },
};
