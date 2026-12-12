// Pure Web Audio API relaxing Celtic/Nordic ambient soundtrack & warm SFX synthesizer

type SfxName =
  | 'pickup'
  | 'drop'
  | 'door'
  | 'rescue'
  | 'slay'
  | 'blocked'
  | 'hurt'
  | 'sip'
  | 'boss_attack'
  | 'boss_defeat'
  | 'asgard_open'
  | 'ascend'
  | 'splash'
  | 'defeat';

interface ChordDef {
  root: number;
  pad: number[];
  arp: number[];
}

// Warm, meditative 8-bar progression in D Dorian / Natural Minor (64 steps total, ~33s loop)
const CHORDS: ChordDef[] = [
  // Dm9
  { root: 38, pad: [50, 57, 64], arp: [57, 62, 64, 69, 64, 62] },
  // Cmaj9
  { root: 36, pad: [48, 55, 62], arp: [55, 60, 62, 67, 62, 60] },
  // Bbmaj7
  { root: 34, pad: [46, 53, 60], arp: [53, 58, 60, 65, 60, 58] },
  // Am7
  { root: 33, pad: [45, 52, 59], arp: [52, 57, 59, 64, 59, 57] },
  // Gm9
  { root: 43, pad: [55, 58, 62], arp: [55, 58, 62, 67, 62, 58] },
  // Fmaj7
  { root: 41, pad: [53, 57, 60], arp: [53, 57, 60, 64, 60, 57] },
  // Cadd9
  { root: 36, pad: [48, 55, 62], arp: [55, 60, 62, 67, 64, 60] },
  // Asus4 -> Am
  { root: 33, pad: [45, 52, 57], arp: [52, 57, 62, 64, 60, 57] },
];

// Sparse, breathy flute-like notes across 64 steps (0 = peaceful rest)
// Kept in comfortable mid-register (62..72) with generous silence between phrases
const FLUTE_MELODY: number[] = [
  0, 0, 69, 0, 67, 65, 64, 0,
  0, 0, 62, 0, 64, 67, 0, 0,
  0, 0, 65, 0, 64, 62, 60, 0,
  0, 0, 62, 0, 0, 0, 0, 0,
  0, 67, 69, 0, 65, 0, 62, 0,
  0, 0, 64, 65, 67, 0, 64, 0,
  0, 0, 62, 64, 65, 0, 64, 60,
  0, 0, 62, 0, 0, 0, 0, 0,
];

// Harp pluck rhythm mask within each 8-step bar (0 = rest so it breathes naturally)
const HARP_PATTERN: number[] = [0, 1, 2, 0, 3, 4, 0, 5];

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

class SoundEngine {
  private ctx: AudioContext | null = null;
  private musicGain: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private musicTimer: number | null = null;
  private stepIdx = 0;
  private nextStepTime = 0;

  public musicEnabled = true;
  public sfxEnabled = true;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      // Master music gain
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicEnabled ? 0.16 : 0;
      this.musicGain.connect(this.ctx.destination);

      // Warm lowpass filter to remove any harsh high-frequency edge
      const warmthFilter = this.ctx.createBiquadFilter();
      warmthFilter.type = 'lowpass';
      warmthFilter.frequency.value = 1450;
      warmthFilter.Q.value = 0.55;
      warmthFilter.connect(this.musicGain);

      // Internal music bus feeds dry warmth filter + lush cavern/forest echo
      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = 1;
      this.musicBus.connect(warmthFilter);

      // Soft ambient echo feedback loop
      const delayA = this.ctx.createDelay(1.5);
      delayA.delayTime.value = 0.38;
      const delayB = this.ctx.createDelay(1.5);
      delayB.delayTime.value = 0.57;

      const echoFilter = this.ctx.createBiquadFilter();
      echoFilter.type = 'lowpass';
      echoFilter.frequency.value = 880;

      const echoFeedback = this.ctx.createGain();
      echoFeedback.gain.value = 0.3;

      const echoWet = this.ctx.createGain();
      echoWet.gain.value = 0.34;

      this.musicBus.connect(delayA);
      delayA.connect(delayB);
      delayB.connect(echoFilter);
      echoFilter.connect(echoFeedback);
      echoFeedback.connect(delayA);
      echoFilter.connect(echoWet);
      echoWet.connect(this.musicGain);

      // SFX gain
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.sfxEnabled ? 0.2 : 0;
      this.sfxGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public unlock(): void {
    const ctx = this.ensureContext();
    if (ctx && this.musicEnabled && this.musicTimer === null) {
      this.startMusicLoop();
    }
  }

  public setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    const ctx = this.ensureContext();
    if (this.musicGain && ctx) {
      this.musicGain.gain.setTargetAtTime(enabled ? 0.16 : 0, ctx.currentTime, 0.12);
    }
    if (enabled && this.musicTimer === null && ctx) {
      this.startMusicLoop();
    }
  }

  public setSfxEnabled(enabled: boolean): void {
    this.sfxEnabled = enabled;
    const ctx = this.ensureContext();
    if (this.sfxGain && ctx) {
      this.sfxGain.gain.setTargetAtTime(enabled ? 0.2 : 0, ctx.currentTime, 0.03);
    }
  }

  private startMusicLoop(): void {
    if (this.musicTimer !== null || !this.ctx) return;
    const stepDuration = 0.52; // Calm ~58 BPM quarter-pulse / ~115 BPM eighth
    this.nextStepTime = this.ctx.currentTime + 0.08;

    this.musicTimer = window.setInterval(() => {
      if (!this.musicEnabled || !this.ctx || !this.musicBus || this.ctx.state !== 'running') {
        return;
      }

      // Catch up cleanly if tab was backgrounded
      if (this.nextStepTime < this.ctx.currentTime - 0.5) {
        this.nextStepTime = this.ctx.currentTime + 0.06;
      }

      while (this.nextStepTime < this.ctx.currentTime + 0.22) {
        this.scheduleStep(this.stepIdx, this.nextStepTime, stepDuration);
        this.stepIdx = (this.stepIdx + 1) % 64;
        this.nextStepTime += stepDuration;
      }
    }, 100);
  }

  private scheduleStep(step: number, time: number, stepDur: number): void {
    if (!this.ctx || !this.musicBus) return;
    const barIdx = Math.floor(step / 8) % CHORDS.length;
    const beatInBar = step % 8;
    const chord = CHORDS[barIdx];

    // 1. Lush ambient pad swell + deep warm bass root on the start of every 8-step bar
    if (beatInBar === 0) {
      const barDuration = stepDur * 8.4;
      this.playWarmNote(midiToFreq(chord.root), time, barDuration, 0.16, 0.65);
      chord.pad.forEach((midi, idx) => {
        const detuneCents = idx % 2 === 0 ? -4 : 4;
        this.playPadVoice(midiToFreq(midi), time + idx * 0.04, barDuration, 0.065, detuneCents);
      });
    }

    // 2. Soft harp / lute arpeggio plucks with resting beats
    const arpChoice = HARP_PATTERN[beatInBar];
    if (arpChoice > 0 || beatInBar === 0) {
      const arpMidi = chord.arp[arpChoice % chord.arp.length];
      const humanGain = 0.11 + ((step * 7) % 5) * 0.008;
      this.playHarpPluck(midiToFreq(arpMidi), time, 1.55, humanGain);
    }

    // 3. Gentle breathy flute / ocarina phrase
    const fluteMidi = FLUTE_MELODY[step];
    if (fluteMidi > 0) {
      this.playFluteNote(midiToFreq(fluteMidi), time, stepDur * 1.45, 0.115);
    }
  }

  private playWarmNote(
    freq: number,
    startTime: number,
    duration: number,
    peakGain: number,
    attackTime: number
  ): void {
    if (!this.ctx || !this.musicBus) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    g.gain.setValueAtTime(0.0001, startTime);
    g.gain.linearRampToValueAtTime(peakGain, startTime + Math.min(attackTime, duration * 0.35));
    g.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(g);
    g.connect(this.musicBus);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }

  private playPadVoice(
    freq: number,
    startTime: number,
    duration: number,
    peakGain: number,
    detuneCents: number
  ): void {
    if (!this.ctx || !this.musicBus) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, startTime);
    osc.detune.setValueAtTime(detuneCents, startTime);

    const attack = Math.min(1.1, duration * 0.3);
    g.gain.setValueAtTime(0.0001, startTime);
    g.gain.linearRampToValueAtTime(peakGain, startTime + attack);
    g.gain.setValueAtTime(peakGain * 0.85, startTime + duration * 0.65);
    g.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(g);
    g.connect(this.musicBus);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }

  private playHarpPluck(
    freq: number,
    startTime: number,
    duration: number,
    peakGain: number
  ): void {
    if (!this.ctx || !this.musicBus) return;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    const harmonicGain = this.ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, startTime);

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, startTime);
    harmonicGain.gain.value = 0.16;

    // Gentle rounded pluck envelope (no harsh click)
    g.gain.setValueAtTime(0.0001, startTime);
    g.gain.linearRampToValueAtTime(peakGain, startTime + 0.032);
    g.gain.exponentialRampToValueAtTime(peakGain * 0.28, startTime + 0.35);
    g.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc1.connect(g);
    osc2.connect(harmonicGain);
    harmonicGain.connect(g);
    g.connect(this.musicBus);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.04);
    osc2.stop(startTime + duration + 0.04);
  }

  private playFluteNote(
    freq: number,
    startTime: number,
    duration: number,
    peakGain: number
  ): void {
    if (!this.ctx || !this.musicBus) return;
    const osc = this.ctx.createOscillator();
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    const g = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    // Subtle slow vibrato after breath onset
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(4.2, startTime);
    lfoGain.gain.setValueAtTime(0, startTime);
    lfoGain.gain.linearRampToValueAtTime(2.6, startTime + 0.25);

    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    g.gain.setValueAtTime(0.0001, startTime);
    g.gain.linearRampToValueAtTime(peakGain, startTime + 0.13);
    g.gain.setValueAtTime(peakGain * 0.82, startTime + duration * 0.55);
    g.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(g);
    g.connect(this.musicBus);

    osc.start(startTime);
    lfo.start(startTime);
    osc.stop(startTime + duration + 0.05);
    lfo.stop(startTime + duration + 0.05);
  }

  private playNote(
    freq: number,
    startTime: number,
    duration: number,
    type: OscillatorType,
    peakGain: number,
    dest: AudioNode,
    endFreq?: number
  ): void {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), startTime + duration);
    }
    g.gain.setValueAtTime(0.0001, startTime);
    g.gain.linearRampToValueAtTime(peakGain, startTime + 0.018);
    g.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    osc.connect(g);
    g.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  public playSfx(name: SfxName): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const t = ctx.currentTime;

    switch (name) {
      case 'pickup':
        this.playNote(523.25, t, 0.11, 'sine', 0.34, this.sfxGain);
        this.playNote(659.25, t + 0.06, 0.16, 'triangle', 0.34, this.sfxGain);
        break;
      case 'drop':
        this.playNote(320, t, 0.11, 'sine', 0.3, this.sfxGain, 196);
        break;
      case 'door':
        this.playNote(260, t, 0.15, 'sine', 0.3, this.sfxGain, 392);
        this.playNote(392, t + 0.07, 0.2, 'sine', 0.22, this.sfxGain, 523.25);
        break;
      case 'rescue':
        [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
          this.playNote(f, t + idx * 0.09, 0.28, 'sine', 0.34, this.sfxGain!);
        });
        break;
      case 'slay':
        this.playNote(520, t, 0.14, 'triangle', 0.26, this.sfxGain, 220);
        this.playNote(784, t + 0.05, 0.18, 'sine', 0.28, this.sfxGain, 1046.5);
        break;
      case 'blocked':
        this.playNote(175, t, 0.12, 'sine', 0.26, this.sfxGain, 130);
        break;
      case 'hurt':
        this.playNote(185, t, 0.12, 'triangle', 0.22, this.sfxGain, 110);
        break;
      case 'sip':
        this.playNote(440, t, 0.1, 'sine', 0.2, this.sfxGain, 587.33);
        break;
      case 'boss_attack':
        this.playNote(140, t, 0.24, 'triangle', 0.26, this.sfxGain, 70);
        break;
      case 'boss_defeat':
        [293.66, 369.99, 440, 587.33, 739.99, 880].forEach((f, idx) => {
          this.playNote(f, t + idx * 0.11, 0.38, 'sine', 0.36, this.sfxGain!);
        });
        break;
      case 'asgard_open':
        [440, 554.37, 659.25, 880, 1108.73].forEach((f, idx) => {
          this.playNote(f, t + idx * 0.09, 0.35, 'sine', 0.34, this.sfxGain!);
        });
        break;
      case 'ascend':
        [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1318.5].forEach((f, idx) => {
          this.playNote(f, t + idx * 0.16, 0.48, 'sine', 0.32, this.sfxGain!);
        });
        break;
      case 'splash':
        this.playNote(360, t, 0.14, 'sine', 0.28, this.sfxGain, 150);
        this.playNote(520, t + 0.04, 0.16, 'triangle', 0.18, this.sfxGain, 240);
        break;
      case 'defeat':
        [330, 293.66, 246.94, 196].forEach((f, idx) => {
          this.playNote(f, t + idx * 0.16, 0.32, 'sine', 0.28, this.sfxGain!);
        });
        break;
    }
  }
}

export const soundEngine = new SoundEngine();
