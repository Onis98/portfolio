/**
 * A soft, generative piano loop made entirely with the Web Audio API — no
 * audio files. Slow arpeggiated chords (Fmaj9 → Em7 → Am9 → Cmaj7/G) with the
 * odd melody note on top, through a warm low-pass and a long reverb.
 */

type Chord = { bass: number; tones: number[] };

// MIDI note numbers
const PROGRESSION: Chord[] = [
  { bass: 41, tones: [57, 60, 64, 67] }, // Fmaj9  (F2 | A3 C4 E4 G4)
  { bass: 40, tones: [55, 59, 62, 64] }, // Em7    (E2 | G3 B3 D4 E4)
  { bass: 45, tones: [55, 60, 64, 71] }, // Am9    (A2 | G3 C4 E4 B4)
  { bass: 43, tones: [55, 59, 64, 67] }, // Cmaj7/G (G2 | G3 B3 E4 G4)
];

const MELODY = [72, 74, 76, 79, 81]; // C major pentatonic, upper octave

const BPM = 60;
const STEP = 60 / BPM / 2; // eighth notes
const STEPS_PER_CHORD = 8;
const VOLUME = 0.22;
const FADE_IN = 4;
const FADE_OUT = 1.2;

const midiToHz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

export class AmbientPiano {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private bus: GainNode | null = null;
  private timer: number | null = null;
  private nextTime = 0;
  private step = 0;
  private chord = 0;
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

    // Warm the tone a little.
    const lowpass = ctx.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.value = 3200;
    lowpass.Q.value = 0.3;

    // Dry / wet split into a generated reverb.
    const bus = ctx.createGain();
    const dry = ctx.createGain();
    dry.gain.value = 0.7;
    const wet = ctx.createGain();
    wet.gain.value = 0.55;
    const reverb = ctx.createConvolver();
    reverb.buffer = this.impulse(ctx, 4.2, 2.6);

    bus.connect(lowpass);
    lowpass.connect(dry).connect(master);
    lowpass.connect(reverb).connect(wet).connect(master);
    master.connect(ctx.destination);

    this.ctx = ctx;
    this.master = master;
    this.bus = bus;
    return ctx;
  }

  /** Decaying stereo noise: a cheap, smooth hall reverb. */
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

  /** One felt-piano-like note: a few sine partials with a soft hammer and long decay. */
  private note(midi: number, time: number, velocity: number) {
    const ctx = this.ctx!;
    const f = midiToHz(midi);
    const length = Math.max(2.2, 6 - (midi - 40) * 0.07); // low notes ring longer
    const partials = [
      { ratio: 1, gain: 1 },
      { ratio: 2.001, gain: 0.32 },
      { ratio: 3.004, gain: 0.12 },
      { ratio: 4.01, gain: 0.05 },
    ];

    const voice = ctx.createGain();
    voice.gain.setValueAtTime(0.0001, time);
    voice.gain.exponentialRampToValueAtTime(velocity, time + 0.012);
    voice.gain.exponentialRampToValueAtTime(velocity * 0.45, time + 0.35);
    voice.gain.exponentialRampToValueAtTime(0.0001, time + length);

    // Gentle stereo placement by pitch.
    const pan = ctx.createStereoPanner?.();
    if (pan) {
      pan.pan.value = Math.max(-0.5, Math.min(0.5, (midi - 60) / 30));
      voice.connect(pan).connect(this.bus!);
    } else {
      voice.connect(this.bus!);
    }

    for (const p of partials) {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = f * p.ratio;
      const g = ctx.createGain();
      // Upper partials fade faster, like a real string.
      g.gain.setValueAtTime(p.gain, time);
      g.gain.exponentialRampToValueAtTime(p.gain * 0.05 + 0.0001, time + length / (p.ratio * 1.5));
      osc.connect(g).connect(voice);
      osc.start(time);
      osc.stop(time + length + 0.05);
    }
  }

  private schedule = () => {
    const ctx = this.ctx;
    if (!ctx || !this.playing) return;
    const human = () => (Math.random() - 0.5) * 0.03;

    while (this.nextTime < ctx.currentTime + 0.3) {
      const t = this.nextTime;
      const chord = PROGRESSION[this.chord];
      const s = this.step;

      if (s === 0) {
        this.note(chord.bass, t, 0.34);
        this.note(chord.bass + 12, t + 0.02, 0.16);
      }

      // Rising then falling arpeggio, with the odd rest.
      const pattern = [null, 0, 1, 2, 3, 2, 1, null];
      const idx = pattern[s];
      if (idx !== null && Math.random() < 0.85) {
        this.note(chord.tones[idx], t + human(), 0.1 + Math.random() * 0.06);
      }

      // Sparse melody.
      if ((s === 3 || s === 6) && Math.random() < 0.3) {
        const m = MELODY[Math.floor(Math.random() * MELODY.length)];
        this.note(m, t + human() + 0.1, 0.07 + Math.random() * 0.04);
      }

      this.nextTime += STEP;
      this.step = (s + 1) % STEPS_PER_CHORD;
      if (this.step === 0) this.chord = (this.chord + 1) % PROGRESSION.length;
    }
  };

  /**
   * Starts (or resumes) playback. Resolves true if audio is running; false if
   * the browser is still waiting for a click / tap / key press.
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
    this.nextTime = ctx.currentTime + 0.1;
    const g = this.master.gain;
    g.cancelScheduledValues(ctx.currentTime);
    g.setValueAtTime(Math.max(g.value, 0.0001), ctx.currentTime);
    g.exponentialRampToValueAtTime(VOLUME, ctx.currentTime + FADE_IN);
    this.schedule();
    this.timer = window.setInterval(this.schedule, 50);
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
