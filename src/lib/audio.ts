/**
 * Organic, non-synthetic Web Audio API UI & traditional salon ambience engine.
 * Synthesizes soft linen-brush transients, warm ceramic/wood taps, and an
 * ultra-gentle acoustic harmonic fifths drone when unmuted.
 */
class OrganicAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = true;
  private ambienceGain: GainNode | null = null;
  private ambienceOscs: OscillatorNode[] = [];

  setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) {
      this.stopAmbience();
    } else {
      this.startAmbience();
    }
  }

  isMuted() {
    return this.muted;
  }

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined' || this.muted) return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  /** Traditional warm acoustic salon ambience (soft A2 + E3 harmonic fifths) */
  startAmbience() {
    const ctx = this.getContext();
    if (!ctx || this.ambienceOscs.length > 0) return;

    const now = ctx.currentTime;
    const masterGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(340, now);

    masterGain.gain.setValueAtTime(0.0001, now);
    masterGain.gain.exponentialRampToValueAtTime(0.018, now + 1.8);

    filter.connect(masterGain);
    masterGain.connect(ctx.destination);

    const freqs = [110, 164.81, 220];
    this.ambienceOscs = freqs.map((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 1 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, now);
      osc.connect(filter);
      osc.start(now);
      return osc;
    });

    this.ambienceGain = masterGain;
  }

  stopAmbience() {
    if (!this.ctx || !this.ambienceGain) return;
    const now = this.ctx.currentTime;
    try {
      this.ambienceGain.gain.cancelScheduledValues(now);
      this.ambienceGain.gain.setValueAtTime(
        Math.max(0.0001, this.ambienceGain.gain.value),
        now,
      );
      this.ambienceGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
    } catch {
      // ignore
    }

    const oscs = this.ambienceOscs;
    this.ambienceOscs = [];
    this.ambienceGain = null;
    setTimeout(() => {
      oscs.forEach((o) => {
        try {
          o.stop();
          o.disconnect();
        } catch {
          // ignore
        }
      });
    }, 400);
  }

  /** Soft mechanical/ceramic click for terminal & node selection */
  playTap(pitchHz = 280) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(pitchHz, now);
    osc.frequency.exponentialRampToValueAtTime(pitchHz * 0.55, now + 0.045);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.055, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.055);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.06);
  }

  /** Gentle organic fabric/parchment brush for hover & drawer transitions */
  playLinenBrush() {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const duration = 0.09;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      const env = Math.sin((i / bufferSize) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * 0.28;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(1400, now);
    bandpass.Q.setValueAtTime(1.1, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.035, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    source.connect(bandpass);
    bandpass.connect(gain);
    gain.connect(ctx.destination);

    source.start(now);
  }

  /** Warm acoustic harmonic chime for checkout / orbit entry */
  playWarmResonance() {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    [220, 329.63].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.04);

      gain.gain.setValueAtTime(0.001, now + idx * 0.04);
      gain.gain.linearRampToValueAtTime(0.038, now + idx * 0.04 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + idx * 0.04 + 0.42);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.04);
      osc.stop(now + idx * 0.04 + 0.45);
    });
  }
}

export const organicAudio = new OrganicAudioEngine();
