/**
 * Refined Web Audio soundscape engine for AMIRALI.OS:
 * warm startup chord, tactile window open/close/minimize/maximize foley,
 * cute cat meow, sparkle pop, hover ticks, and cassette groove.
 */
class OsAudioEngine {
  private ctx: AudioContext | null = null;
  private beatTimer: number | null = null;
  private step = 0;
  private booted = false;
  private ducked = false;
  private rainNode: AudioBufferSourceNode | null = null;
  private rainGain: GainNode | null = null;
  private masterGain: GainNode | null = null;
  public masterVolume = 0.78;
  public ambientPlaying = false;
  public muted = false;

  public setDucking(ducked: boolean) {
    this.ducked = ducked;
    if (this.rainGain && this.ctx) {
      this.rainGain.gain.setTargetAtTime(ducked ? 0.018 : 0.045, this.ctx.currentTime, 0.2);
    }
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : this.masterVolume, this.ctx.currentTime, 0.025);
    }
    if (muted) {
      this.stopGroove();
      this.stopAmbientRain();
    }
  }

  public lampClick() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(1400, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.025);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.04, now + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);
    osc.connect(g);
    g.connect(this.output(ctx));
    osc.start(now);
    osc.stop(now + 0.04);
  }

  public playChime() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      const t0 = now + i * 0.14;
      osc.frequency.setValueAtTime(f, t0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.055, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.9);
      osc.connect(g);
      g.connect(this.output(ctx));
      osc.start(t0);
      osc.stop(t0 + 0.95);
    });
  }

  public startAmbientRain() {
    if (this.muted || typeof window === 'undefined') return;
    const ctx = this.ensure();
    if (!ctx) return;
    this.stopAmbientRain();
    // Create 3-second seamless soft brown/pink noise loop for gentle winter window rain
    const length = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.03 * white) / 1.03;
      lastOut = data[i];
      data[i] *= 2.2;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 540;
    filter.Q.value = 0.55;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(this.ducked ? 0.018 : 0.045, ctx.currentTime + 0.5);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.output(ctx));
    source.start();

    this.rainNode = source;
    this.rainGain = gain;
    this.ambientPlaying = true;
  }

  public stopAmbientRain() {
    if (this.rainNode) {
      try {
        this.rainNode.stop();
        this.rainNode.disconnect();
      } catch {
        // Ignore already stopped
      }
      this.rainNode = null;
    }
    if (this.rainGain) {
      try {
        this.rainGain.disconnect();
      } catch {
        // Ignore
      }
      this.rainGain = null;
    }
    this.ambientPlaying = false;
  }

  public meow() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(860, now + 0.08);
    osc.frequency.exponentialRampToValueAtTime(610, now + 0.24);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.045, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
    osc.connect(g);
    g.connect(this.output(ctx));
    osc.start(now);
    osc.stop(now + 0.28);
  }

  public sparkle() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [880, 1174.66, 1567.98].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      const t0 = now + i * 0.03;
      osc.frequency.setValueAtTime(f, t0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.02, t0 + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.12);
      osc.connect(g);
      g.connect(this.output(ctx));
      osc.start(t0);
      osc.stop(t0 + 0.14);
    });
  }

  public snap() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.065);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.045, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    osc.connect(g);
    g.connect(this.output(ctx));
    osc.start(now);
    osc.stop(now + 0.1);
  }

  public setMasterVolume(volume: number) {
    this.masterVolume = Math.min(1, Math.max(0, Number.isFinite(volume) ? volume : 0.78));
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.masterVolume, this.ctx.currentTime, 0.025);
    }
  }

  private output(ctx: AudioContext): GainNode {
    if (!this.masterGain) {
      this.masterGain = ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.masterVolume;
      this.masterGain.connect(this.output(ctx));
    }
    return this.masterGain;
  }

  private ensure(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlockAndBoot() {
    if (this.booted || this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    this.booted = true;
    const now = ctx.currentTime;
    // Warm editorial desktop startup chord (Fmaj9 soft bloom)
    const freqs = [174.61, 261.63, 329.63, 392.0, 523.25];
    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = i === 0 ? 'sine' : 'triangle';
      const t0 = now + i * 0.055;
      osc.frequency.setValueAtTime(f, t0);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1600, t0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(i === 0 ? 0.045 : 0.022, t0 + 0.09);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.15);
      osc.connect(filter);
      filter.connect(g);
      g.connect(this.output(ctx));
      osc.start(t0);
      osc.stop(t0 + 1.2);
    });
  }

  public blip(freq = 580) {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.14, now + 0.045);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.028, now + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
    osc.connect(g);
    g.connect(this.output(ctx));
    osc.start(now);
    osc.stop(now + 0.08);
  }

  public tick() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1040, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.009, now + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);
    osc.connect(g);
    g.connect(this.output(ctx));
    osc.start(now);
    osc.stop(now + 0.032);
  }

  public windowOpen() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(290, now);
    osc.frequency.exponentialRampToValueAtTime(580, now + 0.11);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.035, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
    osc.connect(filter);
    filter.connect(g);
    g.connect(this.output(ctx));
    osc.start(now);
    osc.stop(now + 0.17);
  }

  public windowClose() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.exponentialRampToValueAtTime(210, now + 0.095);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.032, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
    osc.connect(g);
    g.connect(this.output(ctx));
    osc.start(now);
    osc.stop(now + 0.12);
  }

  public windowMinimize() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [520, 360].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      const t0 = now + idx * 0.04;
      osc.frequency.setValueAtTime(f, t0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.026, t0 + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.08);
      osc.connect(g);
      g.connect(this.output(ctx));
      osc.start(t0);
      osc.stop(t0 + 0.09);
    });
  }

  public windowMaximize() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [360, 560].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      const t0 = now + idx * 0.04;
      osc.frequency.setValueAtTime(f, t0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.026, t0 + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.09);
      osc.connect(g);
      g.connect(this.output(ctx));
      osc.start(t0);
      osc.stop(t0 + 0.1);
    });
  }

  public menuBloom() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [392.0, 493.88, 587.33].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      const t0 = now + idx * 0.026;
      osc.frequency.setValueAtTime(f, t0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.02, t0 + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.13);
      osc.connect(g);
      g.connect(this.output(ctx));
      osc.start(t0);
      osc.stop(t0 + 0.15);
    });
  }

  public wallpaperSwoosh() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const bufferSize = ctx.sampleRate * 0.18;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(420, now);
    filter.frequency.exponentialRampToValueAtTime(1600, now + 0.16);
    filter.Q.value = 1.4;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.024, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    noise.connect(filter);
    filter.connect(g);
    g.connect(this.output(ctx));
    noise.start(now);
  }

  public chirp() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      const t0 = now + idx * 0.055;
      osc.frequency.setValueAtTime(f, t0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.036, t0 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.14);
      osc.connect(g);
      g.connect(this.output(ctx));
      osc.start(t0);
      osc.stop(t0 + 0.16);
    });
  }

  public startGroove(trackIdx: number) {
    this.stopGroove();
    if (this.muted || typeof window === 'undefined') return;
    const progressions = [
      [220, 261.63, 329.63, 293.66],
      [196, 246.94, 293.66, 329.63],
      [174.61, 220, 261.63, 329.63],
      [246.94, 293.66, 369.99, 329.63],
      [261.63, 329.63, 392.0, 349.23],
      [164.81, 196, 246.94, 293.66],
    ];
    const notes = progressions[trackIdx % progressions.length];

    const playStep = () => {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const f = notes[this.step % notes.length];
      this.step += 1;

      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(920, now);

      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(this.ducked ? 0.008 : 0.032, now + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.62);

      osc.connect(filter);
      filter.connect(g);
      g.connect(this.output(ctx));
      osc.start(now);
      osc.stop(now + 0.65);
    };

    playStep();
    this.beatTimer = window.setInterval(playStep, 720);
  }

  public stopGroove() {
    if (this.beatTimer !== null) {
      window.clearInterval(this.beatTimer);
      this.beatTimer = null;
    }
  }

  public playPad(index: number) {
    const ctx = this.ensure();
    if (!ctx) return;
    const freqs = [146.83, 220.0, 329.63, 440.0];
    const types: OscillatorType[] = ['sine', 'triangle', 'triangle', 'sine'];
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = types[index % types.length];
    osc.frequency.setValueAtTime(freqs[index % freqs.length], now);
    if (index === 0) {
      osc.frequency.exponentialRampToValueAtTime(72, now + 0.18);
    }
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.08, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    osc.connect(g);
    g.connect(this.output(ctx));
    osc.start(now);
    osc.stop(now + 0.3);
  }

  public playWin() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      const t0 = now + i * 0.07;
      osc.frequency.setValueAtTime(f, t0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.055, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.26);
      osc.connect(g);
      g.connect(this.output(ctx));
      osc.start(t0);
      osc.stop(t0 + 0.28);
    });
  }
}

export const osAudio = new OsAudioEngine();
