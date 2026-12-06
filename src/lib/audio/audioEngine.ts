import type { AudioPreferences, SoundscapePreset } from '../../types/museum';

/**
 * Procedural Web Audio API soundscape engine for The Museum of Unlived Lives.
 * Zero external audio files required; generates warm ambient drones, room acoustics,
 * sparse distant piano/bell notes, rain/wind textures, clock ticks, and UI interaction cues.
 * Strictly initializes/resumes only upon explicit user gesture.
 */
class MuseumAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private effectsGain: GainNode | null = null;

  private activePreset: SoundscapePreset = 'lobby';
  private droneOscs: OscillatorNode[] = [];
  private droneGain: GainNode | null = null;
  private ambientStoppers: Array<() => void> = [];
  private melodyInterval: number | null = null;
  private clockInterval: number | null = null;
  private initialized = false;

  private prefs: AudioPreferences = {
    enabled: false,
    muted: false,
    masterVolume: 0.72,
    musicVolume: 0.38,
    ambientVolume: 0.62,
    effectsVolume: 0.55,
  };

  public initFromUserGesture(prefs: AudioPreferences): void {
    this.prefs = { ...prefs };
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.ambientGain = this.ctx.createGain();
      this.effectsGain = this.ctx.createGain();

      this.musicGain.connect(this.masterGain);
      this.ambientGain.connect(this.masterGain);
      this.effectsGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.initialized = true;
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    this.applyPreferences(prefs);
    if (prefs.enabled && !prefs.muted) {
      this.transitionToPreset(this.activePreset);
    }
  }

  public applyPreferences(prefs: AudioPreferences): void {
    this.prefs = { ...prefs };
    if (!this.ctx || !this.masterGain || !this.musicGain || !this.ambientGain || !this.effectsGain) return;

    const now = this.ctx.currentTime;
    const masterTarget = prefs.enabled && !prefs.muted ? Math.max(0.0001, prefs.masterVolume) : 0.0001;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(masterTarget, now, 0.25);

    this.musicGain.gain.setTargetAtTime(Math.max(0.0001, prefs.musicVolume), now, 0.2);
    this.ambientGain.gain.setTargetAtTime(Math.max(0.0001, prefs.ambientVolume), now, 0.2);
    this.effectsGain.gain.setTargetAtTime(Math.max(0.0001, prefs.effectsVolume), now, 0.15);

    if (prefs.enabled && !prefs.muted && this.droneOscs.length === 0) {
      this.transitionToPreset(this.activePreset);
    }
  }

  public transitionToPreset(preset: SoundscapePreset): void {
    this.activePreset = preset;
    if (!this.initialized || !this.ctx || !this.prefs.enabled) return;

    this.clearCurrentLayers();

    if (preset === 'last-room') {
      // Gradually fade to contemplative silence
      if (this.musicGain) {
        this.musicGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 1.4);
      }
      if (this.ambientGain) {
        this.ambientGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 1.4);
      }
      return;
    }

    // Restore music & ambient gains smoothly
    if (this.musicGain) {
      this.musicGain.gain.setTargetAtTime(Math.max(0.0001, this.prefs.musicVolume), this.ctx.currentTime, 0.6);
    }
    if (this.ambientGain) {
      this.ambientGain.gain.setTargetAtTime(Math.max(0.0001, this.prefs.ambientVolume), this.ctx.currentTime, 0.6);
    }

    this.startHarmonicDrone(preset);
    this.startRoomAmbience(preset);
    this.startSparsePiano(preset);
  }

  private clearCurrentLayers(): void {
    for (const osc of this.droneOscs) {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // Ignore already stopped oscillators
      }
    }
    this.droneOscs = [];
    if (this.droneGain) {
      try {
        this.droneGain.disconnect();
      } catch {
        // Ignore
      }
      this.droneGain = null;
    }

    for (const stop of this.ambientStoppers) {
      stop();
    }
    this.ambientStoppers = [];

    if (this.melodyInterval !== null) {
      window.clearInterval(this.melodyInterval);
      this.melodyInterval = null;
    }
    if (this.clockInterval !== null) {
      window.clearInterval(this.clockInterval);
      this.clockInterval = null;
    }
  }

  private startHarmonicDrone(preset: SoundscapePreset): void {
    if (!this.ctx || !this.musicGain) return;
    const now = this.ctx.currentTime;

    const chordMap: Record<SoundscapePreset, number[]> = {
      lobby: [110, 164.81, 220], // A2 - E3 - A3 open fifth
      city: [98, 146.83, 233.08], // G2 - D3 - Bb3 minor nocturnal
      unsaid: [110, 146.83, 196], // A2 - D3 - G3 suspended
      'almost-loved': [130.81, 196, 246.94], // C3 - G3 - B3 warm maj7
      'afraid-to-choose': [123.47, 185, 220], // B2 - F#3 - A3
      'ordinary-life': [146.83, 220, 277.18], // D3 - A3 - C#4 sunlit maj7
      'didnt-give-up': [92.5, 138.59, 185], // F#2 - C#3 - F#3
      'childhood-house': [130.81, 164.81, 196], // C3 - E3 - G3 gentle
      'missed-call': [103.83, 155.56, 207.65], // G#2 - D#3 - G#3
      'prove-nothing': [146.83, 220, 293.66], // D3 - A3 - D4 open alpine
      'secret-hallway': [164.81, 220, 293.66], // E3 - A3 - D4 warm fourths
      'last-room': [110],
      exit: [164.81, 246.94, 329.63], // E3 - B3 - E4 bright open
    };

    const freqs = chordMap[preset] || chordMap.lobby;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(preset === 'exit' ? 680 : 380, now);

    const droneGain = this.ctx.createGain();
    droneGain.gain.setValueAtTime(0.0001, now);
    droneGain.gain.linearRampToValueAtTime(0.16, now + 2.2);

    filter.connect(droneGain);
    droneGain.connect(this.musicGain);
    this.droneGain = droneGain;

    freqs.forEach((f, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, now);
      osc.detune.setValueAtTime((idx - 1) * 4, now);
      osc.connect(filter);
      osc.start(now);
      this.droneOscs.push(osc);
    });
  }

  private startRoomAmbience(preset: SoundscapePreset): void {
    if (!this.ctx || !this.ambientGain) return;
    const ctx = this.ctx;
    const out = this.ambientGain;

    // Pink-ish noise buffer for rain, wind, room tone
    const bufferSize = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2 + white * 0.015) * 0.45;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    const ambGain = ctx.createGain();

    if (preset === 'city' || preset === 'almost-loved') {
      filter.type = 'bandpass';
      filter.frequency.value = preset === 'city' ? 920 : 680;
      filter.Q.value = 0.7;
      ambGain.gain.value = 0.14;
    } else if (preset === 'prove-nothing' || preset === 'ordinary-life') {
      filter.type = 'lowpass';
      filter.frequency.value = 520;
      ambGain.gain.value = 0.09;
    } else {
      filter.type = 'lowpass';
      filter.frequency.value = 260;
      ambGain.gain.value = 0.06;
    }

    noise.connect(filter);
    filter.connect(ambGain);
    ambGain.connect(out);
    noise.start();

    this.ambientStoppers.push(() => {
      try {
        noise.stop();
        noise.disconnect();
        ambGain.disconnect();
      } catch {
        // Ignore
      }
    });

    // Subtle clock tick for Room 02, Room 06, Room 08
    if (preset === 'unsaid' || preset === 'missed-call' || preset === 'didnt-give-up') {
      this.clockInterval = window.setInterval(() => {
        if (!this.ctx || !this.ambientGain || !this.prefs.enabled || this.prefs.muted) return;
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(preset === 'missed-call' ? 1400 : 980, t);
        g.gain.setValueAtTime(0.035, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.035);
        osc.connect(g);
        g.connect(this.ambientGain);
        osc.start(t);
        osc.stop(t + 0.04);
      }, preset === 'didnt-give-up' ? 1400 : 1000);
    }
  }

  private startSparsePiano(preset: SoundscapePreset): void {
    const scales: Record<string, number[]> = {
      lobby: [220, 261.63, 329.63, 392, 440],
      city: [196, 233.08, 293.66, 349.23, 392],
      unsaid: [220, 246.94, 293.66, 329.63],
      'almost-loved': [261.63, 329.63, 392, 493.88],
      'ordinary-life': [293.66, 329.63, 369.99, 440, 554.37],
      'prove-nothing': [293.66, 329.63, 440, 587.33],
      'secret-hallway': [220, 293.66, 329.63, 440],
      exit: [329.63, 392, 493.88, 659.25],
    };

    const notes = scales[preset] || scales.lobby;
    this.melodyInterval = window.setInterval(() => {
      if (!this.ctx || !this.musicGain || !this.prefs.enabled || this.prefs.muted) return;
      if (Math.random() > 0.55) return; // Keep notes sparse and contemplative

      const freq = notes[Math.floor(Math.random() * notes.length)];
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.045, now + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 3.4);

      osc.connect(g);
      g.connect(this.musicGain);
      osc.start(now);
      osc.stop(now + 3.5);
    }, 3200);
  }

  public playSfx(type: 'door' | 'artifact' | 'letter' | 'chime' | 'choice' | 'hover' | 'secret', customFreq?: number): void {
    if (!this.ctx || !this.effectsGain || !this.prefs.enabled || this.prefs.muted) return;
    const now = this.ctx.currentTime;

    if (type === 'hover') {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(customFreq ?? 440, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.018, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
      osc.connect(g);
      g.connect(this.effectsGain);
      osc.start(now);
      osc.stop(now + 0.48);
      return;
    }

    if (type === 'secret') {
      [523.25, 659.25, 783.99].forEach((freq, i) => {
        if (!this.ctx || !this.effectsGain) return;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.14);
        g.gain.setValueAtTime(0.0001, now + i * 0.14);
        g.gain.linearRampToValueAtTime(0.06, now + i * 0.14 + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.14 + 1.8);
        osc.connect(g);
        g.connect(this.effectsGain);
        osc.start(now + i * 0.14);
        osc.stop(now + i * 0.14 + 1.85);
      });
      return;
    }

    if (type === 'letter') {
      // Soft filtered paper rustle
      const bufferSize = Math.floor(this.ctx.sampleRate * 0.18);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1800;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.12, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.effectsGain);
      src.start(now);
      return;
    }

    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type === 'door' ? 'triangle' : 'sine';

    if (type === 'door') {
      osc.frequency.setValueAtTime(82, now);
      osc.frequency.exponentialRampToValueAtTime(55, now + 0.9);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.18, now + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);
      osc.connect(g);
      g.connect(this.effectsGain);
      osc.start(now);
      osc.stop(now + 1.15);
    } else {
      const freq = customFreq ?? (type === 'choice' ? 392 : type === 'chime' ? 523.25 : 329.63);
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.08, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);
      osc.connect(g);
      g.connect(this.effectsGain);
      osc.start(now);
      osc.stop(now + 1.45);
    }
  }
}

export const museumAudio = new MuseumAudioEngine();
