// WebAudio synth SFX: no audio files, everything is oscillators and filtered noise.
let ctx = null;
let muted = false;
export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }

function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', vol = 0.16, slideTo = null, delay = 0) {
  if (muted) return;
  try {
    const a = ac(), t = a.currentTime + delay;
    const o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
  } catch { /* audio is decoration */ }
}
function noise(dur, vol = 0.12, freq = 1200, delay = 0) {
  if (muted) return;
  try {
    const a = ac(), t = a.currentTime + delay;
    const buf = a.createBuffer(1, a.sampleRate * dur, a.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const src = a.createBufferSource(); src.buffer = buf;
    const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
    const g = a.createGain(); g.gain.value = vol;
    src.connect(f).connect(g).connect(a.destination); src.start(t);
  } catch { /* ignore */ }
}

export const sfx = {
  card:   () => { noise(0.12, 0.10, 2400); tone(520, 0.10, 'triangle', 0.08, 760); },
  hit:    () => { noise(0.16, 0.20, 700); tone(160, 0.18, 'sawtooth', 0.12, 60); },
  bigHit: () => { noise(0.30, 0.26, 500); tone(110, 0.34, 'sawtooth', 0.18, 40); tone(660, 0.2, 'square', 0.05, 220); },
  block:  () => { tone(340, 0.14, 'triangle', 0.14, 520); noise(0.08, 0.06, 3200); },
  hurt:   () => { tone(220, 0.22, 'sawtooth', 0.14, 90); noise(0.14, 0.12, 900); },
  coin:   () => { tone(1320, 0.09, 'square', 0.06); tone(1760, 0.16, 'square', 0.06, null, 0.07); },
  potion: () => { tone(440, 0.2, 'sine', 0.12, 880); tone(880, 0.24, 'sine', 0.08, 1320, 0.1); },
  power:  () => { tone(392, 0.3, 'triangle', 0.14); tone(587, 0.34, 'triangle', 0.12, null, 0.09); tone(784, 0.4, 'triangle', 0.10, null, 0.18); },
  turn:   () => tone(300, 0.12, 'triangle', 0.10, 210),
  select: () => tone(700, 0.06, 'triangle', 0.06, 900),
  die:    () => { noise(0.4, 0.18, 400); tone(300, 0.45, 'sawtooth', 0.10, 50); },
  victory:() => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.42, 'triangle', 0.14, null, i * 0.13)),
  defeat: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.5, 'triangle', 0.13, null, i * 0.17)),
};
