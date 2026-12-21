import { shops } from "./data";
let phrase = 0;
let ac: AudioContext,
  out: GainNode,
  noise: AudioBuffer,
  beat = 0,
  next = 0,
  room: GainNode;
const channels: {
  gain: GainNode;
  pan: StereoPannerNode;
  filter: BiquadFilterNode;
  audible: boolean;
}[] = [];
// Stop the looped room tone and scheduled chimes while the game is hidden.
// Suspending also holds the audio clock at the current point in the music.
document.addEventListener("visibilitychange", () => {
  if (!ac) return;
  if (document.hidden) void ac.suspend();
  else void ac.resume();
});

export function start() {
  if (document.hidden) return;
  if (ac) {
    if (ac.state === "suspended") void ac.resume();
    return;
  }
  ac = new AudioContext();
  out = ac.createGain();
  out.gain.value = 0; // The first sound frame applies the saved mute setting.
  out.connect(ac.destination);
  noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
  const a = noise.getChannelData(0);
  for (let j = 0; j < a.length; j++) a[j] = Math.random() * 2 - 1;
  room = ac.createGain();
  room.connect(out);
  const bed = ac.createBufferSource(),
    lp = ac.createBiquadFilter();
  lp.frequency.value = 320;
  bed.buffer = noise;
  bed.loop = true;
  bed.connect(lp).connect(room);
  room.gain.value = 0.069;
  bed.start();
  for (const s of shops) {
    const gain = ac.createGain(),
      pan = ac.createStereoPanner(),
      filter = ac.createBiquadFilter();
    gain.connect(filter).connect(pan).connect(out);
    channels.push({ gain, pan, filter, audible: false });
  }
  next = ac.currentTime;
}
function note(
  freq: number,
  len: number,
  v: number,
  delay = 0,
  type: OscillatorType | "noise" = "sine",
  dest: AudioNode = out,
  end = freq
) {
  if (!ac) return;
  const t = ac.currentTime + delay,
    g = ac.createGain(),
    f = ac.createBiquadFilter();
  const src =
    type === "noise" ? ac.createBufferSource() : ac.createOscillator();
  if (src instanceof OscillatorNode) {
    src.type = type as OscillatorType;
    src.frequency.setValueAtTime(freq, t);
    src.frequency.exponentialRampToValueAtTime(end, t + len);
  } else {
    src.buffer = noise;
    src.loop = true;
  }
  f.frequency.value = type === "noise" ? freq : 6000;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(v, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.00001, t + len);
  src.connect(f).connect(g).connect(dest);
  src.start(t);
  src.stop(t + len);
}
// Two halves of a door chime. One plays here, its answer comes from
// the other storefront's own bus. A closed shop leaves the rest empty.
export function welcome(i: number) {
  if (!ac) return;
  const base = [64, 69, 62, 67, 60, 64, 57, 65][i >> 1];
  for (const [k, pitch] of [base, base + 7, base + 12, base + 16].entries()) {
    const bus = channels[k < 2 ? i : i ^ 1].gain;
    const delay = [0, 0.14, 0.66, 0.83][k];
    note(hz(pitch + 12), 1.2, 0.14, delay, "sine", bus);
    note(hz(pitch + 24) * 1.006, 0.45, 0.027, delay, "sine", bus);
  }
}

// A pair of glass notes per row, each from its own side of the aisle.
// Leave room for the actual steel of the two closest gates.
export function foldChime(i: number, row: number, closing: boolean) {
  if (!ac) return;
  const pitch = [86, 81, 79, 76, 74, 69, 67, 62][row] + (i % 2 ? 0 : 7);
  const bus = channels[i].pan;
  const f = hz(pitch);
  note(f, 0.87, 0.049, 0, "sine", bus);
  note(f * 2.01, 0.41, 0.012, 0, "sine", bus);
  if (row === 7) {
    for (let k = 0; k < 10; k++)
      note(1430, 0.12, 0.06, 0.26 + k * 0.056, "noise", bus);
  }
  note(closing ? 123 : 61, 0.34, 0.08, closing ? 0.88 : 0.03, "triangle", bus, closing ? 42 : 140);
}

export function effect(id: string, i = 5) {
  if (!ac) return;
  const d = channels[i].pan;
  if (id === "step") {
    note(440, 0.19, 0.14, 0, "noise");
    note(108, 0.085, 0.036, 0, "triangle", out, 52);
  }
  if (id === "coin" || id === "chime") {
    note(1140, 0.19, 0.06);
    note(1710, 0.27, 0.045, 0.075);
  }
  if (id === "brake") {
    note(3200, 1.2, 0.09, 0, "noise");
    note(710, 0.66, 0.043, 0, "triangle", out, 196);
  }
  if (id === "fold" || id === "flash") {
    note(4100, 0.29, 0.14, 0, "noise");
    note(1420, 0.16, 0.1, 0.14, "noise");
  }
  if (id === "print" || id === "ratchet")
    for (let j = 0; j < (id === "print" ? 26 : 7); j++)
      note(3100, 0.063, 0.13, j * 0.043, "noise");
  if (id === "push" || id === "tick") {
    note(4300, 0.052, 0.11, 0, "noise");
    note(id === "push" ? 540 : 1910, 0.046, 0.048, 0.006, "triangle");
  }
  if (id === "bag") {
    note(153, 0.22, 0.12, 0, "triangle", out, 55);
    for (let j = 0; j < 4; j++)
      note(2300 + 600 * j, 0.12, 0.11, j * 0.045, "noise");
  }
  if (id === "pay") {
    note(1150, 0.22, 0.12);
    for (let j = 0; j < 17; j++)
      note(3200, 0.077, 0.08, 0.25 + j * 0.047, "noise");
  }
  if (id === "close") {
    note(285, 0.16, 0.24, 0, "triangle", out, 81);
    note(3500, 0.09, 0.2, 0.028, "noise");
  }
  if (id === "wind") note(860, 1.1, 0.055, 0, "triangle", out, 84);
  if (id === "stamp" || id === "land") {
    note(143, 0.37, 0.26, 0, "triangle", d, 36);
    note(2400, 0.21, 0.18, 0.018, "noise", d);
    if (i === 3) note(1880, 0.13, 0.06, 0.21, "triangle", d);
  }
  if (id === "bell") {
    note(1100, 0.85, 0.074, 0, "sine", d);
    note(1650, 0.94, 0.043, 0.045, "sine", d);
  }
  if (id === "gate" || id === "lift") {
    const up = id === "lift";
    const tone = [136, 98, 177, 720, 430, 1150, 280, 810, 362, 940, 525, 265, 640, 198, 340, 780][
      i
    ];
    note(up ? 66 : tone, 1.23, 0.08, 0, "triangle", d, up ? tone : 52);
    if (i === 0 || i === 6 || i === 8) note(1700, 0.44, 0.16, 0.16, "noise", d);
    if (i === 7) effect("stamp", i);
    if (i === 9) effect("bell", i);
    for (let j = 0; j < 22; j++) {
      const k = up ? 21 - j : j;
      note(1850, 0.14, 0.099, 0.09 + j * 0.067, "noise", d);
      note(110 + (k % 3) * 20, 0.12, 0.056, 0.108 + j * 0.067, "triangle", d);
    }
  }
  if (id === "door") {
    note(1900, 0.76, 0.13, 0, "noise");
    note(720, 0.5, 0.065);
    note(540, 0.7, 0.06, 0.16);
  }
  if (id === "buzz")
    for (let j = 0; j < 2; j++) note(96, 0.29, 0.09, j * 0.3, "sawtooth");
}
const hooks = [
  [
    64, 0, 67, 69, 0, 76, 72, 0, 71, 0, 67, 0, 62, 64, 0, 0, 64, 0, 67, 69, 0,
    76, 79, 0, 76, 72, 0, 71, 69, 0, 0, 0,
  ],
  [60, 63, 67, 70, 0, 67, 63, 0, 58, 62, 65, 69, 0, 65, 62, 0],
  [71, 0, 0, 69, 67, 0, 62, 0, 64, 0, 0, 66, 67, 0, 0, 0],
];
const hz = (k: number) => 440 * 2 ** ((k - 69) / 12);
// One short phrase from Sacha's tape. Switching models cuts the previous
// preview and changes the voicing, spread and bass of the same tune.
let preview: GainNode | undefined;
export function stopDemo() {
  if (preview) {
    preview.gain.setTargetAtTime(0, ac.currentTime, 0.009);
    preview = undefined;
  }
}
export function demo(model: number) {
  if (!ac) return;
  stopDemo();
  preview = ac.createGain();
  preview.connect(out);
  const sides = [-1, 1].map((side) => {
    const pan = ac.createStereoPanner();
    pan.pan.value = side * (model === 1 ? 0.86 : 0.14);
    pan.connect(preview!);
    return pan;
  });
  [64, 67, 71, 69, 67, 62, 64, 59].forEach((n, j) => {
    const t = j * 0.18;
    note(hz(n), 0.52, 0.14, t, model === 0 ? "sine" : "triangle", sides[j % 2]);
    if (j % 2 === 0)
      note(hz(j < 4 ? 40 : 36), 0.63, model === 2 ? 0.28 : 0.07, t, "sine", preview);
  });
}
export function restart() {
  if (ac) {
    beat = 0;
    next = ac.currentTime;
  }
}
export function sound(
  x: number,
  z: number,
  yaw: number,
  clean: number,
  defaultTrack: number,
  closed: boolean[],
  mute: boolean,
  arcadeLeaving: boolean
) {
  if (!ac) return;
  const t = ac.currentTime;
  out.gain.setTargetAtTime(mute ? 0 : 0.74, t, 0.02);
  room.gain.setTargetAtTime(clean >= 0 || closed.every(Boolean) ? 0.01 : 0.07, t, 0.1);
  shops.forEach(({ side, z: sz, i }, j) => {
    const dx = side * 4 - x,
      dz = sz - z,
      dist = Math.hypot(dx, dz),
      ch = channels[j],
      direct = i === 4 && clean >= 0;
    ch.pan.pan.value =
      (dx * Math.cos(yaw) - dz * Math.sin(yaw)) / Math.max(1, dist);
    ch.filter.frequency.value = Math.abs(dz) > 1.4 ? 520 : 4100;
    // A silent or suspended source need not process a scheduled ramp.
    // Latch both edges, including the switch back from headphones.
    // Gate sounds feed the panner downstream of this control.
    const audible = !direct && !closed[i];
    const level = Math.min(1, 2 / (1 + dist)) * (clean >= 0 ? 0.11 : 1);
    const gain = ch.gain.gain;
    if (!audible || !ch.audible) {
      gain.cancelScheduledValues(0);
      gain.value = audible ? level : 0;
    } else gain.setTargetAtTime(level, t, 0.055);
    ch.audible = audible;
  });
  if (!mute && !arcadeLeaving && !closed[1] && t >= phrase) {
    phrase = t + 1.92;
    [72, 79, 82, 81, 76, 67, 72].forEach((n, j) =>
      note(
        hz(n),
        0.15,
        0.026,
        j * 0.12,
        "square",
        channels[1].gain,
        hz(n) * (j === 4 ? 0.82 : 1)
      )
    );
  }
  if (next < t - 0.4) next = t;
  while (next < t + 0.08) {
    const delay = Math.max(0, next - t),
      k = beat % 32,
      tr = clean >= 0 ? clean : defaultTrack,
      d = clean >= 0 ? out : channels[4].gain;
    if (!mute) {
      if (clean >= 0 || !closed[4]) {
        const h = hooks[tr],
          n = h[k % h.length],
          root = [
            [45, 41, 48, 43],
            [36, 34, 36, 34],
            [43, 40, 45, 38],
          ][tr][k >> 3];
        if (n) {
          note(hz(n), 0.59, 0.12, delay, "triangle", d);
          note(hz(n + 12), 0.34, 0.029, delay, "sine", d);
        }
        if ([0, 3, 6].includes(k % 8))
          note(hz(root + (k % 8 === 3 ? 7 : 0)), 0.52, 0.19, delay, "sine", d);
        if (k % 4 === 0) note(130, 0.29, 0.16, delay, "sine", d, 38);
        if (k % 4 === 2) note(3200, 0.22, 0.086, delay, "noise", d);
        if (k % 2) note(7000, 0.085, 0.033, delay, "noise", d);
      }
      if (k % 4 === 0 && !closed[3]) note(2100, 0.08, 0.085, delay, "noise", channels[3].gain);
      if (k % 4 === 0)
        for (const j of [0, 1, 2])
          if (!closed[j])
            note(
              [136, 98, 177][j],
              1.62,
              0.032,
              delay,
              "triangle",
              channels[j].gain
            );
      if (k === 1 && !closed[0]) note(834, 1.8, 0.072, delay, "sine", channels[0].gain);
      if (k === 15 && !closed[2]) note(3300, 0.46, 0.18, delay, "noise", channels[2].gain);

      if (k === 7 && !closed[5]) note(360, 1.5, 0.046, delay, "triangle", channels[5].gain, 75);
      if ((k === 3 || k === 19) && !closed[6])
        note(3200, 0.37, 0.068, delay, "noise", channels[6].gain);
      if (k === 5 && !closed[7]) {
        note(185, 0.19, 0.11, delay, "triangle", channels[7].gain, 43);
        note(1650, 0.16, 0.17, delay, "noise", channels[7].gain);
      }
      if (k === 11 && !closed[8])
        for (let j = 0; j < 7; j++)
          note(2100, 0.16, 0.07, delay + 0.08 * j, "noise", channels[8].gain);
      if (k % 4 === 0 && !closed[9]) note(6400, 2, 0.043, delay, "noise", channels[9].gain);
      if (k === 29 && !closed[9]) note(1040, 0.68, 0.04, delay, "sine", channels[9].gain);
      if (k % 4 === 1 && !closed[14]) {
        for (let j = 0; j < 6; j++)
          note(770 + (j % 2) * 340, 0.037, 0.026, delay + j / 12, "noise", channels[14].gain);
      }
      if (k === 19 && !closed[15])
        for (let j = 0; j < 4; j++)
          note(1980 - 175 * j, 0.13, 0.029, delay + j * 0.079, "sine", channels[15].gain);
      // A question on one side of the passage and an answer on the other.
      // Offset the conversations so that a walk never starts a chorus.
      for (const { i } of shops) {
        const row = i >> 1;
        if (closed[i] || (beat + row * 11) % (29 + row) !== (i % 2) * 4) continue;
        const bus = channels[i].gain,
          base = 123 + ((i * 41) % 105);
        for (let j = 0; j < 2 + (i % 3); j++) {
          const f = base * (1 + 0.13 * Math.sin(j * 4 + i)),
            start = delay + j * 0.165;
          const end = f * (i % 2 ? 0.9 : 1.14);
          note(f, 0.24, 0.056, start, "triangle", bus, end);
          note(f * 3, 0.19, 0.018, start, "sine", bus, end * 3);
          note(2550, 0.12, 0.018, start, "noise", bus);
        }
      }
      if (k === 14 && !closed[10])
        note(760, 0.23, 0.052, delay, "triangle", channels[10].gain, 1140);
      if (k === 22 && !closed[11])
        note(125, 0.19, 0.12, delay, "triangle", channels[11].gain, 43);
      if (k === 8 && !closed[12]) {
        note(196, 0.62, 0.048, delay, "triangle", channels[12].gain);
        note(294, 0.55, 0.052, delay + 0.2, "triangle", channels[12].gain);
      }
      if (k === 17 && !closed[13]) {
        note(880, 0.16, 0.053, delay, "sine", channels[13].gain);
        note(3400, 0.34, 0.12, delay + 0.2, "noise", channels[13].gain);
      }
      if (beat % 128 === 80 && closed.some((c) => !c))
        note(126, 5, 0.33, delay, "noise");
    }
    beat++;
    next += [0.266, 0.216, 0.324][tr];
  }
}
