// audio.js — tiny WebAudio bleeps and a soft whale-song pad. No audio files.

let ac = null, master = null;

export function initAudio() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    master = ac.createGain(); master.gain.value = 0.5; master.connect(ac.destination);
    startWhaleSong();
  } catch { /* silent is fine */ }
}

function tone(freq, dur, type = 'sine', vol = 0.22, slide = 0) {
  if (!ac) return;
  const o = ac.createOscillator(), g = ac.createGain(), now = ac.currentTime;
  o.type = type; o.frequency.setValueAtTime(freq, now);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), now + dur);
  g.gain.setValueAtTime(vol, now);
  g.gain.exponentialRampToValueAtTime(0.001, now + dur);
  o.connect(g); g.connect(master); o.start(now); o.stop(now + dur + 0.02);
}

export const sfx = {
  bell: () => { tone(1318, 0.7, 'sine', 0.3); tone(1975, 0.9, 'sine', 0.18); },
  lantern: () => tone(880, 0.35, 'triangle', 0.22, 440),
  shoot: () => tone(920, 0.16, 'square', 0.1, -520),
  hit: () => tone(190, 0.18, 'sawtooth', 0.16, -90),
  hurt: () => tone(320, 0.25, 'sawtooth', 0.2, -180),
  talk: () => tone(660, 0.12, 'triangle', 0.18, 160),
  mount: () => { tone(440, 0.2, 'triangle', 0.2, 220); tone(660, 0.3, 'triangle', 0.16, 220); },
  roar: () => { tone(82, 1.1, 'sawtooth', 0.34, 60); tone(124, 1.0, 'square', 0.16, -40); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.55, 'triangle', 0.26), i * 150)),
};

function startWhaleSong() {
  // Two slow detuned sines an octave apart, breathing in and out like a whale singing.
  for (const [freq, vol] of [[98, 0.055], [147, 0.04], [196, 0.03]]) {
    const o = ac.createOscillator(), g = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain();
    o.type = 'sine'; o.frequency.value = freq;
    g.gain.value = vol;
    lfo.frequency.value = 0.07 + freq / 4000; lg.gain.value = vol * 0.8;
    lfo.connect(lg); lg.connect(g.gain);
    o.connect(g); g.connect(master); o.start(); lfo.start();
  }
}
