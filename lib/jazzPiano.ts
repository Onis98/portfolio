/**
 * A mellow, late-night jazz piano made entirely with the Web Audio API: no
 * audio files. A slow, swung ii–V–I loop in C with rootless voicings, a soft
 * upright-style bass, brushes on 2 and 4, and short improvised phrases on top
 * (never quite the same twice), through a warm low-pass and a small room.
 */

type Chord = {
  /** Bass root (MIDI). */
  root: number;
  /** Rootless left-hand voicing (MIDI). */
  voicing: number[];
  /** Notes the right hand may improvise with (MIDI, upper register). */
  scale: number[];
};

// MIDI note numbers. One chord per bar, 8 bars.
const PROGRESSION: Chord[] = [
  { root: 38, voicing: [53, 57, 60, 64], scale: [62, 64, 65, 67, 69, 72, 74, 76, 77] }, // Dm9
  { root: 43, voicing: [53, 59, 64, 69], scale: [62, 64, 67, 69, 71, 74, 76, 77] }, //     G13
  { root: 36, voicing: [52, 55, 59, 62], scale: [64, 67, 69, 71, 72, 74, 76, 79] }, //     Cmaj9
  { root: 45, voicing: [55, 61, 65, 71], scale: [61, 64, 65, 67, 69, 71, 73, 76] }, //     A7(b13)
  { root: 38, voicing: [53, 57, 60, 64], scale: [62, 64, 65, 67, 69, 72, 74, 76, 77] }, // Dm9
  { root: 43, voicing: [53, 56, 59, 64], scale: [62, 65, 67, 68, 71, 74, 77] }, //         G7(b9)
  { root: 40, voicing: [55, 59, 62, 66], scale: [64, 66, 67, 69, 71, 74, 76, 79] }, //     Em9
  { root: 45, voicing: [55, 58, 61, 66], scale: [61, 64, 66, 67, 69, 70, 73, 76] }, //     A13(b9)
];

// Left-hand rhythms, in swung eighths (0–7 across the bar). Charleston-ish.
const COMPS = [[0, 3], [0, 5], [1, 4], [3], [0, 3, 6], [2, 7]];

const BPM = 74;
const BEAT = 60 / BPM;
const SWING = 0.64; // the off-beat lands at 64% of the beat
const VOLUME = 0.9;
const FADE_IN = 2.5;
const FADE_OUT = 1.2;

const midiToHz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];
const chance = (p: number) => Math.random() < p;

export class JazzPiano {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private bus: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private timer: number | null = null;
  private barStart = 0;
  private bar = 0;
  private lastMelody = 72;
  private playing = false;

  /** True once audio is actually running (the browser allowed it). */
  get isRunning() {
    return this.playing && this.ctx?.state === "running";
  }

  private setup() {
    if (this.ctx) return this.ctx;
    const Ctx =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;

    const ctx = new Ctx();
    const master = ctx.createGain();
    master.gain.value = 0.0001;

    // Warm, slightly dark tone.
    const lowpass = ctx.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.value = 3800;
    lowpass.Q.value = 0.4;

    // Dry / wet into a small, soft room.
    const bus = ctx.createGain();
    const dry = ctx.createGain();
    dry.gain.value = 0.8;
    const wet = ctx.createGain();
    wet.gain.value = 0.32;
    const reverb = ctx.createConvolver();
    reverb.buffer = this.impulse(ctx, 2.4, 3);

    bus.connect(lowpass);
    lowpass.connect(dry).connect(master);
    lowpass.connect(reverb).connect(wet).connect(master);
    // A gentle limiter, so stacked chords never clip.
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -10;
    limiter.knee.value = 8;
    limiter.ratio.value = 6;
    limiter.attack.value = 0.005;
    limiter.release.value = 0.25;
    master.connect(limiter).connect(ctx.destination);

    // White noise for the brushes.
    const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

    this.ctx = ctx;
    this.master = master;
    this.bus = bus;
    this.noise = noise;
    return ctx;
  }

  /** Decaying stereo noise: a cheap, smooth room reverb. */
  private impulse(ctx: AudioContext, seconds: number, decay: number) {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const data = buffer.getChannelData(c);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
      }
    }
    return buffer;
  }

  /** Time of a swung eighth (0–7) in the bar starting at `start`. */
  private at(start: number, eighth: number) {
    return start + Math.floor(eighth / 2) * BEAT + (eighth % 2 ? BEAT * SWING : 0);
  }

  /**
   * One piano note: sine partials with a soft hammer. `hold` is how long the
   * key stays down before the damper (shorter for comping chords).
   */
  private piano(midi: number, time: number, velocity: number, hold: number) {
    const ctx = this.ctx!;
    const f = midiToHz(midi);
    const ring = Math.max(1.6, 4.5 - (midi - 48) * 0.06); // natural decay
    const end = Math.min(ring, hold + 0.35); // damper releases
    const partials = [
      { ratio: 1, gain: 1 },
      { ratio: 2.002, gain: 0.4 },
      { ratio: 3.006, gain: 0.16 },
      { ratio: 4.012, gain: 0.07 },
      { ratio: 5.02, gain: 0.03 },
    ];

    const voice = ctx.createGain();
    voice.gain.setValueAtTime(0.0001, time);
    voice.gain.exponentialRampToValueAtTime(velocity, time + 0.008);
    voice.gain.exponentialRampToValueAtTime(velocity * 0.5, time + 0.3);
    if (hold > 0.3) {
      // Key held: the note keeps decaying on its own…
      const held = velocity * 0.5 * Math.exp(-(hold - 0.3) / (ring / 3));
      voice.gain.exponentialRampToValueAtTime(Math.max(held, 0.0002), time + hold);
    }
    // …until the damper falls.
    voice.gain.exponentialRampToValueAtTime(0.0001, time + end);

    const pan = ctx.createStereoPanner?.();
    if (pan) {
      pan.pan.value = Math.max(-0.45, Math.min(0.45, (midi - 62) / 28));
      voice.connect(pan).connect(this.bus!);
    } else {
      voice.connect(this.bus!);
    }

    for (const p of partials) {
      const osc = ctx.createOscillator();
      osc.frequency.value = f * p.ratio;
      const g = ctx.createGain();
      g.gain.setValueAtTime(p.gain, time);
      g.gain.exponentialRampToValueAtTime(p.gain * 0.04 + 0.0001, time + ring / (p.ratio * 1.4));
      osc.connect(g).connect(voice);
      osc.start(time);
      osc.stop(time + end + 0.05);
    }
  }

  /** A round, plucked upright-bass note. */
  private bass(midi: number, time: number, velocity: number) {
    const ctx = this.ctx!;
    const f = midiToHz(midi);
    const voice = ctx.createGain();
    voice.gain.setValueAtTime(0.0001, time);
    voice.gain.exponentialRampToValueAtTime(velocity, time + 0.015);
    voice.gain.exponentialRampToValueAtTime(velocity * 0.45, time + 0.25);
    voice.gain.exponentialRampToValueAtTime(velocity * 0.18, time + BEAT * 1.1);
    voice.gain.exponentialRampToValueAtTime(0.0001, time + BEAT * 1.6);

    const tone = ctx.createBiquadFilter();
    tone.type = "lowpass";
    tone.frequency.setValueAtTime(900, time);
    tone.frequency.exponentialRampToValueAtTime(260, time + 0.3);
    voice.connect(tone).connect(this.bus!);

    for (const [ratio, gain] of [[1, 1], [2, 0.45], [3, 0.12]]) {
      const osc = ctx.createOscillator();
      osc.type = ratio === 1 ? "triangle" : "sine";
      osc.frequency.value = f * ratio;
      const g = ctx.createGain();
      g.gain.value = gain;
      osc.connect(g).connect(voice);
      osc.start(time);
      osc.stop(time + BEAT * 1.7);
    }
  }

  /** A soft brush tap on the snare. */
  private brush(time: number, velocity: number) {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const band = ctx.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = 4200;
    band.Q.value = 0.6;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.exponentialRampToValueAtTime(velocity, time + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.22);
    src.connect(band).connect(g).connect(this.bus!);
    src.start(time, Math.random() * 0.5);
    src.stop(time + 0.25);
  }

  /** Schedules one bar of the trio. */
  private playBar(start: number, chord: Chord, next: Chord) {
    const human = () => (Math.random() - 0.5) * 0.02;

    // Bass: two-feel most bars, walking now and then, with a chromatic
    // approach into the next root.
    const fifth = chord.root + 7;
    const approach = next.root + (chance(0.5) ? 1 : -1);
    const line = chance(0.35)
      ? [chord.root, chord.root + (chance(0.5) ? 3 : 4), fifth, approach]
      : [chord.root, null, chance(0.6) ? fifth : approach, null];
    line.forEach((n, beat) => {
      if (n !== null) this.bass(n, start + beat * BEAT + human(), beat === 0 ? 0.3 : 0.24);
    });

    // Left hand: rolled rootless voicings on a swung comping rhythm.
    for (const eighth of pick(COMPS)) {
      const t = this.at(start, eighth);
      const hold = eighth % 2 ? BEAT * 0.45 : BEAT * 0.9;
      const vel = 0.055 + Math.random() * 0.02;
      chord.voicing.forEach((n, i) => this.piano(n, t + i * 0.012 + human(), vel, hold));
    }

    // Brushes on 2 and 4, with the odd ghost note.
    this.brush(start + BEAT + human(), 0.035);
    this.brush(start + BEAT * 3 + human(), 0.035);
    if (chance(0.4)) this.brush(this.at(start, 5), 0.015);

    // Right hand: a short swung phrase on some bars, moving mostly by step
    // and settling on a longer note.
    if (chance(0.6)) {
      const scale = chord.scale;
      let i = scale.reduce(
        (best, n, k) => (Math.abs(n - this.lastMelody) < Math.abs(scale[best] - this.lastMelody) ? k : best),
        0,
      );
      const first = pick([1, 2, 3]);
      const length = 2 + Math.floor(Math.random() * 4);
      for (let k = 0; k < length && first + k < 8; k++) {
        i = Math.max(0, Math.min(scale.length - 1, i + pick([-2, -1, -1, 1, 1, 2])));
        const last = k === length - 1 || first + k === 7;
        const t = this.at(start, first + k) + human();
        const vel = (first + k) % 2 ? 0.075 : 0.095; // accent the off-beats less
        this.piano(scale[i], t, vel + Math.random() * 0.02, last ? BEAT * 1.5 : BEAT * 0.4);
        // A grace note from a half-step below, now and then.
        if (k === 0 && chance(0.25)) this.piano(scale[i] - 1, t - 0.06, vel * 0.6, 0.05);
        this.lastMelody = scale[i];
      }
    }
  }

  private schedule = () => {
    const ctx = this.ctx;
    if (!ctx || !this.playing) return;
    while (this.barStart < ctx.currentTime + 0.4) {
      const chord = PROGRESSION[this.bar];
      const next = PROGRESSION[(this.bar + 1) % PROGRESSION.length];
      this.playBar(this.barStart, chord, next);
      this.barStart += BEAT * 4;
      this.bar = (this.bar + 1) % PROGRESSION.length;
    }
  };

  /**
   * Starts (or resumes) playback. Resolves true if audio is running; false if
   * the browser blocked it.
   */
  async start(): Promise<boolean> {
    const ctx = this.setup();
    if (!ctx || !this.master) return false;

    try {
      await ctx.resume();
    } catch {}
    if (ctx.state !== "running") return false;
    if (this.playing) return true;

    this.playing = true;
    this.barStart = ctx.currentTime + 0.1;
    const g = this.master.gain;
    g.cancelScheduledValues(ctx.currentTime);
    g.setValueAtTime(Math.max(g.value, 0.0001), ctx.currentTime);
    g.exponentialRampToValueAtTime(VOLUME, ctx.currentTime + FADE_IN);
    this.schedule();
    this.timer = window.setInterval(this.schedule, 100);
    return true;
  }

  /** Fades out, then suspends the audio context. */
  stop() {
    const ctx = this.ctx;
    if (!ctx || !this.master || !this.playing) return;
    this.playing = false;
    if (this.timer !== null) window.clearInterval(this.timer);
    this.timer = null;
    const g = this.master.gain;
    g.cancelScheduledValues(ctx.currentTime);
    g.setValueAtTime(Math.max(g.value, 0.0001), ctx.currentTime);
    g.exponentialRampToValueAtTime(0.0001, ctx.currentTime + FADE_OUT);
    window.setTimeout(() => {
      if (!this.playing) void ctx.suspend();
    }, FADE_OUT * 1000 + 100);
  }

  dispose() {
    this.playing = false;
    if (this.timer !== null) window.clearInterval(this.timer);
    void this.ctx?.close();
    this.ctx = null;
  }
}
