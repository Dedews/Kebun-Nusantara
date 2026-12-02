// The farm's own small sounds, made with oscillators and a noise buffer when they are needed: a spade
// in soil, a splash, a pluck for a pick, a coin, a refusal, a door, a night bell and a short phrase
// at the festival. Nothing is loaded from disk or the network.

export function createAudio() {
  let ctx = null;
  let master = null;
  let noise = null;
  let enabled = true;

  function ensure() {
    if (!enabled) return null;
    if (ctx) return ctx;
    const Ctor = window.AudioContext ?? window.webkitAudioContext;
    if (!Ctor) {
      enabled = false;
      return null;
    }
    ctx = new Ctor();
    master = ctx.createGain();
    master.gain.value = 0.24;
    master.connect(ctx.destination);
    const length = Math.floor(ctx.sampleRate * 0.4);
    noise = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
    return ctx;
  }

  function tone(freq, duration, type, gain, to) {
    const audio = ensure();
    if (!audio) return;
    const now = audio.currentTime;
    const osc = audio.createOscillator();
    const amp = audio.createGain();
    osc.type = type ?? 'sine';
    osc.frequency.setValueAtTime(freq, now);
    if (to) osc.frequency.exponentialRampToValueAtTime(to, now + duration);
    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.exponentialRampToValueAtTime(gain ?? 0.28, now + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(amp).connect(master);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function hiss(duration, gain, cutoff) {
    const audio = ensure();
    if (!audio) return;
    const now = audio.currentTime;
    const source = audio.createBufferSource();
    source.buffer = noise;
    const filter = audio.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = cutoff ?? 1200;
    const amp = audio.createGain();
    amp.gain.setValueAtTime(gain ?? 0.18, now);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    source.connect(filter).connect(amp).connect(master);
    source.start(now);
    source.stop(now + duration);
  }

  const api = {
    resume() {
      const audio = ensure();
      if (audio && audio.state === 'suspended') audio.resume();
    },
    mute(muted) {
      if (master) master.gain.value = muted ? 0 : 0.24;
      return muted;
    },
    till() {
      tone(120, 0.16, 'triangle', 0.32, 80);
      hiss(0.12, 0.12, 600);
    },
    plant() {
      tone(220, 0.12, 'triangle', 0.24, 150);
    },
    water() {
      hiss(0.3, 0.2, 1700);
      tone(520, 0.15, 'sine', 0.06, 720);
    },
    harvest() {
      tone(660, 0.1, 'triangle', 0.24, 880);
      setTimeout(() => tone(990, 0.12, 'triangle', 0.18, 1180), 70);
    },
    coin() {
      tone(1180, 0.1, 'square', 0.08, 1560);
      setTimeout(() => tone(1560, 0.12, 'square', 0.06, 1560), 70);
    },
    error() {
      tone(150, 0.13, 'sawtooth', 0.1, 110);
    },
    door() {
      tone(300, 0.14, 'sine', 0.16, 200);
    },
    animal() {
      tone(420, 0.08, 'triangle', 0.14, 560);
      setTimeout(() => tone(560, 0.1, 'sine', 0.1, 500), 90);
    },
    dawn() {
      [392, 494, 587, 784].forEach((freq, index) => setTimeout(() => tone(freq, 0.38, 'sine', 0.14, freq * 1.01), index * 110));
    },
    festival() {
      [523, 659, 784, 1046, 784, 1046].forEach((freq, index) => setTimeout(() => tone(freq, 0.24, 'triangle', 0.14, freq * 1.01), index * 130));
    },
  };
  return api;
}
