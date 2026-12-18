// fx.js — feel: cards slide and snap, counters flash, combos burst, wins flourish.
// Sound is synthesized with WebAudio on first input; no audio files, no network.

let audioCtx = null;

export function unlockSound() {
  if (!audioCtx && typeof window !== 'undefined' && window.AudioContext) {
    audioCtx = new window.AudioContext();
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
}

function tone(freq, dur, type = 'sine', gain = 0.08, when = 0) {
  if (!audioCtx) return;
  const t = audioCtx.currentTime + when;
  const osc = audioCtx.createOscillator();
  const amp = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(audioCtx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export function playCardSound(suit) {
  const base = { gale: 520, cannon: 140, reef: 300, lantern: 760 }[suit] || 440;
  tone(base, 0.16, suit === 'cannon' ? 'sawtooth' : 'triangle', 0.09);
  tone(base * 1.5, 0.12, 'sine', 0.05, 0.05);
}

export function playCounterSound() {
  tone(880, 0.14, 'triangle', 0.1);
  tone(1174, 0.2, 'triangle', 0.1, 0.09);
}

export function playComboSound() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.1, i * 0.09));
  tone(98, 0.4, 'sawtooth', 0.12, 0.3);
}

export function playWinSound() {
  [392, 523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.35, 'triangle', 0.1, i * 0.13));
}

export function playLoseSound() {
  [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, 'sine', 0.1, i * 0.18));
}

// A burst of suit-shaped sparks from an element's centre (combo / counter / win).
export function burstSparks(anchorEl, shape, colour, count = 26) {
  if (!anchorEl || typeof document === 'undefined') return;
  const rect = anchorEl.getBoundingClientRect();
  const layer = document.getElementById('fx-layer');
  if (!layer) return;
  for (let i = 0; i < count; i++) {
    const spark = document.createElement('div');
    spark.className = 'spark';
    spark.textContent = shape;
    spark.style.color = colour;
    spark.style.left = `${rect.left + rect.width / 2}px`;
    spark.style.top = `${rect.top + rect.height / 2}px`;
    const angle = (i / count) * Math.PI * 2;
    const dist = 90 + Math.random() * 170;
    spark.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
    spark.style.setProperty('--dy', `${Math.sin(angle) * dist - 60}px`);
    spark.style.animationDelay = `${Math.random() * 0.12}s`;
    layer.appendChild(spark);
    setTimeout(() => spark.remove(), 1300);
  }
}

export function shakeTable() {
  const table = document.getElementById('table');
  if (!table) return;
  table.classList.remove('shake');
  void table.offsetWidth;
  table.classList.add('shake');
}
