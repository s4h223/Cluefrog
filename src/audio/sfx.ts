/**
 * Tiny chiptune synth on WebAudio — square/triangle voices and a noise channel.
 * No audio files; everything is generated so it stays crisp and tiny.
 */
type Wave = OscillatorType;

class Sfx {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  muted = false;

  /** Must be called from a user gesture at least once (browser autoplay rules). */
  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.32;
      this.master.connect(this.ctx.destination);
      const len = this.ctx.sampleRate * 1;
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
  }

  private ready(): AudioContext | null {
    if (this.muted || !this.ctx || !this.master) return null;
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  private tone(freq: number, dur: number, opts: { type?: Wave; vol?: number; slide?: number; delay?: number; attack?: number } = {}) {
    const ctx = this.ready();
    if (!ctx || !this.master) return;
    const t = ctx.currentTime + (opts.delay ?? 0);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = opts.type ?? 'square';
    osc.frequency.setValueAtTime(freq, t);
    if (opts.slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, opts.slide), t + dur);
    const vol = opts.vol ?? 0.2;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + (opts.attack ?? 0.005));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(this.master);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  private noise(dur: number, opts: { vol?: number; from?: number; to?: number; delay?: number; type?: BiquadFilterType } = {}) {
    const ctx = this.ready();
    if (!ctx || !this.master || !this.noiseBuf) return;
    const t = ctx.currentTime + (opts.delay ?? 0);
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = opts.type ?? 'lowpass';
    f.frequency.setValueAtTime(opts.from ?? 3000, t);
    f.frequency.exponentialRampToValueAtTime(opts.to ?? 300, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(opts.vol ?? 0.3, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(this.master);
    src.start(t);
    src.stop(t + dur + 0.02);
  }

  private seq(notes: number[], step: number, opts: { type?: Wave; vol?: number; len?: number; delay?: number } = {}) {
    notes.forEach((n, i) => {
      if (n > 0) this.tone(n, opts.len ?? step * 1.4, { type: opts.type, vol: opts.vol, delay: (opts.delay ?? 0) + i * step });
    });
  }

  click() {
    this.tone(880, 0.04, { vol: 0.08 });
  }
  type() {
    this.tone(1400 + Math.random() * 200, 0.015, { vol: 0.025 });
  }
  /** Revealing a clue costs distance: a descending "coin out". */
  reveal(cluesNow: number) {
    const base = 660 - cluesNow * 40;
    this.tone(base, 0.07, { vol: 0.14 });
    this.tone(base * 0.75, 0.12, { vol: 0.14, delay: 0.07 });
    this.noise(0.06, { vol: 0.05, from: 6000, to: 2000, delay: 0.02, type: 'highpass' });
  }
  tick(urgent: boolean) {
    this.tone(urgent ? 1320 : 990, 0.03, { vol: urgent ? 0.09 : 0.05, type: 'square' });
  }
  /** Crouch + spring; power 0..1 makes it rise higher. */
  jump(power: number) {
    const p = Math.max(0, Math.min(1, power));
    this.tone(180, 0.22 + p * 0.15, { type: 'square', vol: 0.16, slide: 420 + p * 900 });
    this.tone(90, 0.12, { type: 'triangle', vol: 0.2, slide: 60 });
  }
  land(mult: number) {
    this.noise(0.08, { vol: 0.12, from: 1200, to: 200 });
    this.tone(150, 0.08, { type: 'triangle', vol: 0.22, slide: 90 });
    // correct-answer arpeggio; climbs with momentum
    const root = 392 * Math.pow(2, (Math.min(6, (mult - 1) * 2)) / 12);
    this.seq([root, root * 1.26, root * 1.5, root * 2], 0.06, { vol: 0.12, delay: 0.05 });
  }
  perfect() {
    const r = 523.25;
    this.seq([r, r * 1.26, r * 1.5, r * 2, r * 2.52, r * 3], 0.05, { vol: 0.13, type: 'square', delay: 0.05 });
    this.seq([r * 4, 0, r * 4.5, 0, r * 5, r * 6], 0.045, { vol: 0.06, type: 'triangle', delay: 0.38 });
    this.noise(0.4, { vol: 0.05, from: 9000, to: 4000, delay: 0.35, type: 'highpass' });
  }
  multiplier(level: number) {
    const n = Math.min(6, Math.round((level - 1) * 2));
    const notes = Array.from({ length: n }, (_, i) => 659.25 * Math.pow(2, (i * 2) / 12));
    this.seq(notes, 0.04, { vol: 0.07, type: 'triangle', delay: 0.42 });
  }
  splash() {
    this.noise(0.6, { vol: 0.35, from: 4000, to: 150 });
    this.tone(220, 0.35, { type: 'triangle', vol: 0.18, slide: 55 });
    this.seq([330, 311, 294, 262], 0.12, { vol: 0.08, type: 'square', delay: 0.25 });
  }
  buoy() {
    this.noise(0.2, { vol: 0.15, from: 3000, to: 400 });
    this.tone(523, 0.08, { vol: 0.1, delay: 0.05 });
  }
  revive() {
    this.seq([262, 330, 392, 523, 659], 0.07, { vol: 0.1, type: 'triangle' });
  }
  complete(good: boolean) {
    const m = good ? [523, 659, 784, 1047, 0, 784, 1047, 1319] : [392, 330, 392, 523, 0, 392, 523];
    this.seq(m, 0.11, { vol: 0.12, type: 'square', len: 0.14 });
    this.seq(m.map((f) => (f ? f / 2 : 0)), 0.11, { vol: 0.08, type: 'triangle', len: 0.14 });
  }
  wrong() {
    this.tone(196, 0.18, { vol: 0.12 });
    this.tone(147, 0.28, { vol: 0.12, delay: 0.16 });
  }
  unlock_fanfare() {
    this.seq([784, 988, 1175, 1568], 0.06, { vol: 0.09, type: 'square' });
  }
}

export const sfx = new Sfx();
