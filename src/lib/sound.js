// Every sound is synthesised, so there is nothing to download. Off until asked for.
let ctx;
let master;
let noise;
let on = false;

function setup() {
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);

  noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

  // A quiet, slowly breathing chord underneath everything.
  const pad = ctx.createGain();
  pad.gain.value = 0.028;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 520;
  const breath = ctx.createOscillator();
  breath.frequency.value = 0.07;
  const depth = ctx.createGain();
  depth.gain.value = 260;
  breath.connect(depth).connect(filter.frequency);
  breath.start();
  [110, 164.81, 246.94, 277.18, 329.63].forEach((frequency, i) => {
    const voice = ctx.createOscillator();
    voice.type = "triangle";
    voice.frequency.value = frequency;
    voice.detune.value = (i - 2) * 4;
    voice.connect(filter);
    voice.start();
  });
  filter.connect(pad).connect(master);
}

function burst({ frequency, q = 1, gain, length, sweepTo, type = "bandpass", delay = 0 }) {
  const start = ctx.currentTime + delay;
  const source = ctx.createBufferSource();
  source.buffer = noise;
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.Q.value = q;
  filter.frequency.setValueAtTime(frequency, start);
  if (sweepTo) filter.frequency.exponentialRampToValueAtTime(sweepTo, start + length);
  const level = ctx.createGain();
  level.gain.setValueAtTime(gain, start);
  level.gain.exponentialRampToValueAtTime(0.0001, start + length);
  source.connect(filter).connect(level).connect(master);
  source.start(start, Math.random() * 0.4, length);
}

function tone({ from, to = from, gain, length, delay = 0, type = "sine" }) {
  const start = ctx.currentTime + delay;
  const voice = ctx.createOscillator();
  voice.type = type;
  voice.frequency.setValueAtTime(from, start);
  voice.frequency.exponentialRampToValueAtTime(to, start + length);
  const level = ctx.createGain();
  level.gain.setValueAtTime(0.0001, start);
  level.gain.exponentialRampToValueAtTime(gain, start + 0.006);
  level.gain.exponentialRampToValueAtTime(0.0001, start + length);
  voice.connect(level).connect(master);
  voice.start(start);
  voice.stop(start + length);
}

const whenOn = (play) => (...args) => {
  if (on && ctx.state === "running") play(...args);
};

export const sound = {
  /** The hinge meeting its stop. force: 0..1 */
  snap: whenOn((force = 1) => {
    burst({ frequency: 2600, q: 2, gain: 0.5 * force, length: 0.045 });
    burst({ frequency: 900, q: 1.5, gain: 0.4 * force, length: 0.07, delay: 0.012 });
    tone({ from: 150, to: 55, gain: 0.5 * force, length: 0.16 });
  }),
  tick: whenOn(() => burst({ frequency: 3400, q: 6, gain: 0.1, length: 0.02 })),
  whoosh: whenOn(() => burst({ frequency: 180, sweepTo: 1700, q: 0.8, gain: 0.35, length: 0.95 })),
  chime: whenOn(() => {
    [659.25, 830.61, 987.77, 1318.5].forEach((f, i) => tone({ from: f, gain: 0.09, length: 0.9, delay: i * 0.07 }));
  }),
};

export async function setSound(next) {
  on = next;
  if (!ctx) {
    if (!next) return;
    setup();
    // Go quiet in the background.
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) ctx.suspend();
      else if (on) ctx.resume();
    });
  }
  if (next) {
    await ctx.resume();
    sound.chime();
  }
  master.gain.cancelScheduledValues(ctx.currentTime);
  master.gain.setTargetAtTime(next ? 0.8 : 0, ctx.currentTime, 0.12);
}
