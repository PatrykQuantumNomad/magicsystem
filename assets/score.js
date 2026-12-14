// A small, event-driven instrument. Every voice decays to silence.
export function score(button, chapter) {
  let ctx,
    output,
    bus,
    noise,
    enabled = false,
    timer,
    beat = 0,
    loading = false;
  const scales = [
    [0, 4, 7, 11, 14, 19],
    [2, 5, 9, 12, 16, 21],
    [-3, 0, 4, 7, 11, 16],
    [-5, 0, 2, 4, 9, 14],
    [0, 7, 12, 16, 19, 26],
  ];
  const live = () => enabled && !document.hidden;
  const pitch = (i) => 261.626 * 2 ** (scales[chapter()][i % 6] / 12);
  function setup() {
    ctx = new AudioContext();
    output = ctx.createGain();
    output.gain.value = 0;
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -14;
    limiter.ratio.value = 6;
    output.connect(limiter).connect(ctx.destination);
    bus = ctx.createGain();
    bus.connect(output);
    const echo = ctx.createDelay();
    echo.delayTime.value = 0.315;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.23;
    const damp = ctx.createBiquadFilter();
    damp.frequency.value = 2800;
    bus.connect(echo).connect(damp).connect(feedback);
    feedback.connect(output);
    feedback.connect(echo);
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  }
  function voice(source, start, length, pan, volume, attack = 0.008, filter) {
    const env = ctx.createGain(),
      stereo = ctx.createStereoPanner();
    stereo.pan.value = pan;
    env.gain.setValueAtTime(0, start);
    env.gain.linearRampToValueAtTime(volume, start + attack);
    env.gain.exponentialRampToValueAtTime(0.00001, start + length);
    if (filter) source.connect(filter).connect(env);
    else source.connect(env);
    env.connect(stereo).connect(bus);
    source.start(start);
    source.stop(start + length + 0.01);
  }
  function bell(freq, delay, pan, vol = 0.075, length = 1.25) {
    const start = ctx.currentTime + delay;
    for (const [ratio, amp, life] of [
      [1, 1, 1],
      [2.007, 0.32, 0.62],
      [3.96, 0.12, 0.29],
      [5.43, 0.055, 0.18],
    ]) {
      const o = ctx.createOscillator();
      o.frequency.setValueAtTime(freq * ratio * 1.012, start);
      o.frequency.exponentialRampToValueAtTime(freq * ratio, start + 0.038);
      voice(o, start, length * life, pan, vol * amp);
    }
  }
  function sweep(reverse = false) {
    const s = ctx.createBufferSource(),
      f = ctx.createBiquadFilter(),
      now = ctx.currentTime;
    s.buffer = noise;
    f.type = "bandpass";
    f.Q.value = 2.8;
    f.frequency.setValueAtTime(reverse ? 3800 : 340, now);
    f.frequency.exponentialRampToValueAtTime(reverse ? 340 : 3800, now + 0.62);
    voice(s, now, 0.91, reverse ? -0.38 : 0.38, 0.16, 0.26, f);
  }
  function tick() {
    if (!live()) return;
    const j = beat++ % 8;
    if (loading)
      bell(
        pitch([0, 1, 2, 4, 3, 5, 2, 1][j]) * 2,
        0,
        Math.sin(j) * 0.7,
        0.03,
        0.52,
      );
    else if (j === 0 || j === 3 || j === 5)
      bell(pitch((beat + chapter()) % 6), 0, Math.sin(beat) * 0.64, 0.041, 2.8);
  }
  function arrive(reverse = false) {
    if (!live()) return;
    sweep(reverse);
    const order = reverse ? [5, 3, 2, 0] : [0, 2, 3, 5];
    order.forEach((note, i) =>
      bell(pitch(note), 0.055 + i * 0.087, (i - 1.5) * 0.4, 0.074, 1.95),
    );
  }
  function mute() {
    enabled = false;
    clearInterval(timer);
    if (ctx) {
      output.gain.cancelScheduledValues(ctx.currentTime);
      output.gain.setTargetAtTime(0, ctx.currentTime, 0.012);
    }
    button.setAttribute("aria-pressed", "false");
    button.lastChild.nodeValue = "Sound off";
  }
  button.onclick = async () => {
    if (enabled) return mute();
    try {
      if (!ctx) setup();
      enabled = true;
      await ctx.resume();
      if (!enabled) return;
      output.gain.setTargetAtTime(0.84, ctx.currentTime, 0.025);
      button.setAttribute("aria-pressed", "true");
      button.lastChild.nodeValue = "Sound on";
      arrive();
      timer = setInterval(tick, 410);
    } catch {
      mute();
      button.lastChild.nodeValue = "Sound unavailable";
    }
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) mute();
  });
  const canvas = document.querySelector("canvas");
  let last = -1;
  function touch(e) {
    if (!live() || ctx.currentTime - last < 0.075) return;
    const box = canvas.getBoundingClientRect(),
      x = Math.max(0, Math.min(0.999, (e.clientX - box.left) / box.width));
    last = ctx.currentTime;
    bell(
      pitch(Math.floor(x * 6)) * (e.clientY < box.top + box.height / 2 ? 2 : 1),
      0,
      x * 1.8 - 0.9,
      0.068,
      0.86,
    );
  }
  canvas.addEventListener("pointerdown", touch);
  canvas.addEventListener("pointermove", (e) => {
    if (e.buttons) touch(e);
  });
  return {
    arrive,
    thinking(value) {
      loading = value;
      if (value && live()) sweep();
    },
    reveal(parts) {
      if (!live()) return;
      sweep(true);
      parts.slice(0, 12).forEach(([, x, y, , w, h], i) => {
        const n = Math.min(5, Math.max(0, Math.round(y / 3 + 2.5)));
        bell(
          pitch(n) * (w + h < 6 ? 2 : 1),
          i * 0.092,
          Math.tanh(x / 6) * 0.85,
          0.079,
          1.8,
        );
      });
    },
  };
}
