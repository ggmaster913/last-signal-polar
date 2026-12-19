// Short, seamless mono beds shared between all emitters. Pitch is varied
// independently at each bearing. Keep indoor machinery below the dialogue.
export function ambience(ctx, kind) {
  const rate = 22050,
    N = rate * 4,
    b = ctx.createBuffer(1, N, rate),
    out = b.getChannelData(0);
  let low = 0,
    air = 0,
    pop = 0,
    seed = 43961;
  const random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const sin = Math.sin;
  const waves = {
    fire: (p) =>
      (low * 1.52 + pop * air * 2.35) *
      (0.73 + 0.19 * sin(p * 1.5) + 0.1 * sin(p * 3.25)),
    wind: (p) => low * (1.02 + 0.38 * Math.cos(p * 0.5)) + 0.079 * air,
    steam: (p) =>
      (air * 0.5 - low * 0.38) *
      (0.84 + 0.11 * sin(p * 1.75) + 0.067 * sin(p * 0.25)),
    engine: (p) => {
      const rpm = p * 58 + 0.34 * sin(p * 0.5);
      return (
        0.18 * sin(rpm) +
        0.093 * sin(rpm * 2) +
        (0.09 + 0.048 * sin(p * 5)) * sin(rpm * 4) +
        low * 0.63 +
        air * 0.12
      );
    },
    fan: (p) => {
      const phase = p * 3 + 0.07 * sin(p * 0.5);
      const bearing = 0.54 + 0.28 * sin(phase) + 0.12 * sin(2 * phase - 0.36);
      return (
        (2 * low + 0.24 * air) * bearing +
        0.077 * sin(16 * phase) +
        0.042 * sin(32 * phase) +
        0.023 * sin(53 * phase) * bearing
      );
    },
    rotor: (p) => {
      const pulse = 0.5 + 0.5 * sin(p * 18.5 + 0.11 * sin(p * 0.5));
      const turbine = p * 83 + 0.28 * sin(p * 4.5);
      return (
        pulse ** 2 *
          (0.35 * sin(turbine) +
            0.21 * sin(turbine * 2) +
            2.35 * low +
            0.37 * air) +
        0.072 * sin(turbine * 3) +
        0.052 * sin(53 * p)
      );
    },
  };
  const wave = waves[kind];
  // Crossfade the noise over 30 ms to avoid a join, even at low speeds.
  const blend = 660;
  for (let i = 0; i < N + blend; i++) {
    const p = i * ((2 * Math.PI) / rate);
    low += 0.07 * (random() * 2 - 1 - low);
    air += 0.39 * (random() * 2 - 1 - air);
    if (kind === "fire" && random() < 12 / rate) pop = 0.38 + random() * 0.46;
    pop *= 0.991;
    const val = wave(p);
    if (i < N) out[i] = val;
    else out[i - N] += (val - out[i - N]) * (1 - (i - N) / blend);
  }
  return b;
}
// A short resonant transient, water in a duct or stressed metal.
export function transient(ctx, water) {
  const rate = 22050,
    b = ctx.createBuffer(1, Math.floor(rate * (water ? 0.54 : 1.55)), rate);
  const out = b.getChannelData(0);
  for (let i = 0; i < out.length; i++) {
    const t = i / rate,
      p = t * 2 * Math.PI;
    const onset = 1 - Math.exp(-t * 1200),
      crack = (Math.random() - 0.5) * Math.exp(-t * 126);
    out[i] =
      onset *
      (crack +
        (water
          ? Math.exp(-t * 29) *
            (0.47 * Math.sin(p * (513 + 920 * t)) + 0.24 * Math.sin(p * 1140))
          : Math.exp(-t * 4) *
            (0.37 * Math.sin(p * 117) +
              0.22 * Math.sin(p * 232) +
              0.14 * Math.sin(p * 373) * Math.exp(-t * 6))));
  }
  return b;
}
