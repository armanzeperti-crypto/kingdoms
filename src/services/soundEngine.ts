import { BuildingId, EraId } from '../data/gameConfig';

const MUTE_STORAGE_KEY = 'shahanshah_audio_muted_v1';

export type SfxType =
  | 'ui_click'
  | 'build_start'
  | 'level_up'
  | 'train_troop'
  | 'research_start'
  | 'market_trade'
  | 'heal'
  | 'raid_horn'
  | 'battle_sword'
  | 'battle_arrow'
  | 'battle_siege'
  | 'victory'
  | 'defeat'
  | 'era_fanfare';

interface EraMusicConfig {
  tempoMs: number;
  droneHz: number;
  fifthHz: number;
  scale: number[];
  pattern: number[];
  drumAccent: number[];
  wave: OscillatorType;
}

// 4 Authentic Persian Dastgah-inspired gentle ambient musical themes
const ERA_MUSIC: Record<EraId, EraMusicConfig> = {
  // Era 1 (Median — Dastgah-e Shur / Zagros ancient pulse)
  1: {
    tempoMs: 640,
    droneHz: 110.0, // A2
    fifthHz: 164.81, // E3
    scale: [220.0, 236.0, 261.63, 293.66, 329.63, 349.23, 392.0, 440.0],
    pattern: [0, -1, 2, 3, 2, 1, 0, -1, 3, 4, 5, 4, 3, 2, 1, 0],
    drumAccent: [1, 0, 0, 0.5, 0, 0, 0.7, 0, 1, 0, 0, 0.5, 0, 0.4, 0, 0],
    wave: 'triangle',
  },
  // Era 2 (Achaemenid — Royal Mahur / Chahargah Persepolis grandeur)
  2: {
    tempoMs: 560,
    droneHz: 130.81, // C3
    fifthHz: 196.0, // G3
    scale: [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25],
    pattern: [0, 2, 4, 7, 6, 4, 5, 4, 2, 4, 5, 4, 3, 2, 1, 0],
    drumAccent: [1, 0, 0.4, 0, 0.7, 0, 0.4, 0, 1, 0, 0.4, 0, 0.8, 0, 0.5, 0],
    wave: 'triangle',
  },
  // Era 3 (Parthian — Esfahan / Galloping 6/8 Cavalry Rhythm)
  3: {
    tempoMs: 460,
    droneHz: 146.83, // D3
    fifthHz: 220.0, // A3
    scale: [293.66, 329.63, 349.23, 392.0, 440.0, 466.16, 554.37, 587.33],
    pattern: [0, 4, 3, 2, 4, 5, 6, 5, 4, 3, 2, 0, 2, 3, 2, 0],
    drumAccent: [1, 0, 0.5, 0.8, 0, 0.4, 1, 0, 0.5, 0.8, 0, 0.6, 1, 0, 0.5, 0],
    wave: 'sine',
  },
  // Era 4 (Sasanian — Majestic Nava / Imperial Court of Ctesiphon)
  4: {
    tempoMs: 600,
    droneHz: 123.47, // B2 -> warm imperial G-Nava feel
    fifthHz: 185.0,
    scale: [246.94, 277.18, 293.66, 329.63, 369.99, 392.0, 440.0, 493.88],
    pattern: [0, 4, 7, 6, 4, 5, 4, 2, 3, 4, 6, 5, 4, 2, 1, 0],
    drumAccent: [1, 0, 0, 0.6, 0, 0.4, 0.8, 0, 1, 0, 0.4, 0, 0.7, 0, 0.4, 0],
    wave: 'triangle',
  },
};

class PersianSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bgmGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private droneOsc1: OscillatorNode | null = null;
  private droneOsc2: OscillatorNode | null = null;
  private droneFilter: BiquadFilterNode | null = null;
  private droneGain: GainNode | null = null;
  private bgmTimer: number | null = null;
  private bgmStep = 0;
  private currentEra: EraId = 1;
  private customBgmAudio: HTMLAudioElement | null = null;
  private usingCustomTrack = false;
  private unlocked = false;
  private muted = false;
  private listeners = new Set<(muted: boolean) => void>();

  constructor() {
    try {
      this.muted = localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
    } catch {
      this.muted = false;
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public subscribeMute(listener: (muted: boolean) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    try {
      localStorage.setItem(MUTE_STORAGE_KEY, String(mute));
    } catch {
      // Ignore storage failures
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(mute ? 0 : 0.85, this.ctx.currentTime, 0.04);
    }
    if (this.customBgmAudio) {
      this.customBgmAudio.muted = mute;
    }
    if (!mute && this.unlocked) {
      this.resumeAndEnsureBgm();
    }
    this.listeners.forEach((fn) => fn(mute));
  }

  public toggleMute(): boolean {
    this.unlock();
    this.setMuted(!this.muted);
    if (!this.muted) {
      this.playSfx('ui_click');
    }
    return this.muted;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.85;
      this.masterGain.connect(this.ctx.destination);

      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.value = 0.14;
      this.bgmGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.42;
      this.sfxGain.connect(this.masterGain);
    }
    return this.ctx;
  }

  public unlock(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if (!this.unlocked) {
      this.unlocked = true;
      this.startEraMusic(this.currentEra, true);
    }
  }

  private resumeAndEnsureBgm(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if (!this.usingCustomTrack && this.bgmTimer === null) {
      this.startProceduralEraLoop(this.currentEra);
    } else if (this.usingCustomTrack && this.customBgmAudio && this.customBgmAudio.paused && !this.muted) {
      this.customBgmAudio.play().catch(() => {});
    }
  }

  public startEraMusic(era: EraId, forceRestart = false): void {
    if (!forceRestart && this.currentEra === era && (this.bgmTimer !== null || this.usingCustomTrack)) {
      return;
    }
    this.currentEra = era;
    if (!this.unlocked) return;

    this.stopCurrentBgm();

    // Support drop-in custom MP3 tracks in public/assets/audio/era1_bgm.mp3 .. era4_bgm.mp3
    // Fall back seamlessly to authentic procedural Persian Web Audio synthesizer if MP3 is absent
    const audio = new Audio(`./assets/audio/era${era}_bgm.mp3`);
    audio.loop = true;
    audio.volume = 0.28;
    audio.muted = this.muted;

    let settled = false;
    const fallbackToProcedural = () => {
      if (settled) return;
      settled = true;
      this.usingCustomTrack = false;
      this.customBgmAudio = null;
      if (this.currentEra === era) {
        this.startProceduralEraLoop(era);
      }
    };

    audio.addEventListener('error', fallbackToProcedural, { once: true });
    audio.addEventListener(
      'canplaythrough',
      () => {
        if (settled || this.currentEra !== era) return;
        settled = true;
        this.usingCustomTrack = true;
        this.customBgmAudio = audio;
        audio.play().catch(fallbackToProcedural);
      },
      { once: true }
    );

    // Quick timeout fallback so ambient Persian music begins promptly if custom MP3 isn't bundled
    window.setTimeout(() => {
      if (!settled) fallbackToProcedural();
    }, 350);
  }

  private stopCurrentBgm(): void {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    if (this.customBgmAudio) {
      this.customBgmAudio.pause();
      this.customBgmAudio.currentTime = 0;
      this.customBgmAudio = null;
      this.usingCustomTrack = false;
    }
    if (this.droneOsc1) {
      try {
        this.droneOsc1.stop();
        this.droneOsc2?.stop();
      } catch {
        // Ignore already stopped oscillators
      }
      this.droneOsc1 = null;
      this.droneOsc2 = null;
      this.droneFilter = null;
      this.droneGain = null;
    }
  }

  private startProceduralEraLoop(era: EraId): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.bgmGain) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});

    const cfg = ERA_MUSIC[era];
    this.bgmStep = 0;

    // Gentle warm Persian Tanbur/Ney harmonic drone pad
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 340;
    const dGain = ctx.createGain();
    dGain.gain.setValueAtTime(0.001, ctx.currentTime);
    dGain.gain.linearRampToValueAtTime(0.24, ctx.currentTime + 1.4);

    const o1 = ctx.createOscillator();
    o1.type = 'sine';
    o1.frequency.value = cfg.droneHz;
    const o2 = ctx.createOscillator();
    o2.type = 'triangle';
    o2.frequency.value = cfg.fifthHz;

    o1.connect(filter);
    o2.connect(filter);
    filter.connect(dGain);
    dGain.connect(this.bgmGain);
    o1.start();
    o2.start();

    this.droneOsc1 = o1;
    this.droneOsc2 = o2;
    this.droneFilter = filter;
    this.droneGain = dGain;

    const tickNote = () => {
      if (!this.ctx || !this.bgmGain || this.muted || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const idx = this.bgmStep % cfg.pattern.length;
      const noteIdx = cfg.pattern[idx];
      const drumVel = cfg.drumAccent[idx];

      // Santur / Setar plucked melodic note
      if (noteIdx >= 0) {
        const freq = cfg.scale[noteIdx % cfg.scale.length];
        this.playPluckedPersianNote(freq, now, 0.28, cfg.wave, this.bgmGain);
        // Subtle octave shimmer on strong beats
        if (idx % 4 === 0) {
          this.playPluckedPersianNote(freq * 2, now + 0.02, 0.08, 'sine', this.bgmGain);
        }
      }

      // Soft Persian Daf / Tombak hand drum pulse
      if (drumVel > 0) {
        const isTom = idx % 4 === 0;
        this.playFrameDrum(now, isTom ? 88 : 168, drumVel * 0.24, this.bgmGain);
      }
      this.bgmStep++;
    };

    tickNote();
    this.bgmTimer = window.setInterval(tickNote, cfg.tempoMs);
  }

  private playPluckedPersianNote(
    freq: number,
    startTime: number,
    volume: number,
    wave: OscillatorType,
    dest: AudioNode
  ): void {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(freq * 3.8, startTime);
    filter.frequency.exponentialRampToValueAtTime(Math.max(260, freq * 1.15), startTime + 0.55);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, startTime + 0.72);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + 0.75);
  }

  private playFrameDrum(startTime: number, pitchHz: number, volume: number, dest: AudioNode): void {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitchHz, startTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(36, pitchHz * 0.48), startTime + 0.14);

    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.17);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + 0.18);
  }

  private playNoiseBurst(
    startTime: number,
    durationSec: number,
    filterType: BiquadFilterType,
    filterHz: number,
    q: number,
    volume: number
  ): void {
    if (!this.ctx || !this.sfxGain) return;
    const sampleCount = Math.max(256, Math.floor(this.ctx.sampleRate * durationSec));
    const buffer = this.ctx.createBuffer(1, sampleCount, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(filterHz, startTime);
    filter.Q.value = q;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + durationSec);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start(startTime);
    src.stop(startTime + durationSec + 0.02);
  }

  private tone(
    freqStart: number,
    freqEnd: number,
    startTime: number,
    duration: number,
    wave: OscillatorType,
    volume: number
  ): void {
    if (!this.ctx || !this.sfxGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freqStart, startTime);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), startTime + duration);
    }
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + Math.min(0.02, duration * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0008, startTime + duration);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  public playBuildingClickSfx(buildingId: BuildingId): void {
    this.unlock();
    if (this.muted || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;

    if (buildingId === 'market' || buildingId === 'gold_mint') {
      // Crisp Persian gold coin clinks!
      this.tone(2450, 2480, t, 0.11, 'sine', 0.22);
      this.tone(3120, 3160, t + 0.06, 0.14, 'sine', 0.20);
      this.tone(3820, 3850, t + 0.12, 0.16, 'sine', 0.15);
    } else if (buildingId === 'academy') {
      // Parchment page turn + scholarly chime
      this.playNoiseBurst(t, 0.14, 'bandpass', 2400, 1.8, 0.24);
      this.tone(660, 660, t + 0.07, 0.24, 'triangle', 0.16);
      this.tone(990, 990, t + 0.12, 0.26, 'sine', 0.14);
    } else if (buildingId === 'court') {
      // Majestic Royal Court brass chord
      this.tone(220, 220, t, 0.36, 'sawtooth', 0.09);
      this.tone(329.63, 329.63, t + 0.04, 0.34, 'triangle', 0.16);
      this.tone(440, 440, t + 0.08, 0.38, 'triangle', 0.18);
    } else if (buildingId === 'citadel') {
      // Imperial palace gong + stone seal
      this.tone(146.83, 138, t, 0.45, 'triangle', 0.26);
      this.tone(293.66, 293.66, t, 0.38, 'sine', 0.18);
      this.tone(440, 440, t + 0.05, 0.34, 'sine', 0.14);
    } else if (
      buildingId === 'infantry_barracks' ||
      buildingId === 'archery_range' ||
      buildingId === 'stables' ||
      buildingId === 'siege_workshop'
    ) {
      // Military marching drum + steel draw
      this.playFrameDrum(t, 110, 0.34, this.sfxGain);
      this.playFrameDrum(t + 0.11, 92, 0.38, this.sfxGain);
      this.playNoiseBurst(t + 0.08, 0.16, 'highpass', 3200, 3.0, 0.18);
    } else if (buildingId === 'infirmary') {
      // Soothing healing chime
      this.tone(523.25, 523.25, t, 0.26, 'sine', 0.16);
      this.tone(659.25, 659.25, t + 0.08, 0.28, 'sine', 0.16);
      this.tone(783.99, 783.99, t + 0.16, 0.32, 'sine', 0.14);
    } else if (buildingId === 'quarry' || buildingId === 'iron_mine') {
      // Iron pickaxe clink on rock
      this.tone(1850, 1420, t, 0.12, 'triangle', 0.22);
      this.playNoiseBurst(t, 0.08, 'bandpass', 1900, 2.5, 0.24);
    } else if (buildingId === 'lumber_mill') {
      // Wood axe chop
      this.playFrameDrum(t, 155, 0.35, this.sfxGain);
      this.playNoiseBurst(t, 0.07, 'bandpass', 900, 1.5, 0.22);
    } else if (
      buildingId === 'farm_north' ||
      buildingId === 'farm_south' ||
      buildingId === 'pasture' ||
      buildingId === 'hunting_lodge'
    ) {
      // Soft wheat rustle + pastoral flute note
      this.playNoiseBurst(t, 0.12, 'bandpass', 1800, 1.2, 0.16);
      this.tone(440, 493.88, t + 0.04, 0.18, 'sine', 0.15);
    } else {
      // Wall, Warehouse, Granary: solid stone & wood latch
      this.playFrameDrum(t, 128, 0.32, this.sfxGain);
      this.tone(330, 280, t + 0.03, 0.12, 'triangle', 0.14);
    }
  }

  public playSfx(type: SfxType): void {
    this.unlock();
    if (this.muted || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;

    switch (type) {
      case 'ui_click':
        this.tone(540, 420, t, 0.055, 'triangle', 0.14);
        break;
      case 'build_start':
        // Double construction hammer strike on wood/stone!
        this.playFrameDrum(t, 180, 0.42, this.sfxGain);
        this.playNoiseBurst(t, 0.06, 'bandpass', 1400, 2.0, 0.25);
        this.playFrameDrum(t + 0.16, 165, 0.46, this.sfxGain);
        this.playNoiseBurst(t + 0.16, 0.07, 'bandpass', 1650, 2.0, 0.26);
        break;
      case 'level_up':
        // Radiant ascending Persian upgrade fanfare
        [329.63, 392.0, 493.88, 659.25].forEach((f, i) => {
          this.tone(f, f, t + i * 0.08, 0.36, 'triangle', 0.22);
        });
        break;
      case 'train_troop':
        // Marching soldiers cadence (Left-Right-Left!)
        this.playFrameDrum(t, 118, 0.42, this.sfxGain);
        this.playFrameDrum(t + 0.15, 102, 0.42, this.sfxGain);
        this.playFrameDrum(t + 0.3, 124, 0.48, this.sfxGain);
        this.tone(392, 440, t + 0.18, 0.22, 'sawtooth', 0.08);
        break;
      case 'research_start':
        this.playNoiseBurst(t, 0.15, 'bandpass', 2600, 2.0, 0.24);
        this.tone(587.33, 587.33, t + 0.08, 0.25, 'sine', 0.18);
        this.tone(880.0, 880.0, t + 0.16, 0.3, 'sine', 0.16);
        break;
      case 'market_trade':
        [2200, 2750, 3300, 3960].forEach((f, i) => {
          this.tone(f, f * 1.01, t + i * 0.055, 0.14, 'sine', 0.2);
        });
        break;
      case 'heal':
        [440, 554.37, 659.25, 880].forEach((f, i) => {
          this.tone(f, f, t + i * 0.075, 0.3, 'sine', 0.16);
        });
        break;
      case 'raid_horn':
        // Dramatic ancient Persian Karnay war horn!
        this.tone(130.81, 146.83, t, 0.55, 'sawtooth', 0.18);
        this.tone(146.83, 138.59, t + 0.52, 0.65, 'sawtooth', 0.16);
        this.playFrameDrum(t, 76, 0.5, this.sfxGain);
        this.playFrameDrum(t + 0.35, 76, 0.45, this.sfxGain);
        break;
      case 'battle_sword':
        // Crisp metallic sword clash
        this.playNoiseBurst(t, 0.16, 'highpass', 3600, 4.5, 0.32);
        this.tone(2400, 1180, t, 0.15, 'square', 0.11);
        this.tone(3100, 1950, t + 0.03, 0.12, 'triangle', 0.14);
        break;
      case 'battle_arrow':
        // Bowstring twang + arrow whistle
        this.tone(240, 95, t, 0.11, 'triangle', 0.22);
        this.playNoiseBurst(t + 0.03, 0.18, 'bandpass', 2800, 3.2, 0.24);
        break;
      case 'battle_siege':
        // Heavy siege impact / wall crumble
        this.playFrameDrum(t, 64, 0.65, this.sfxGain);
        this.playNoiseBurst(t + 0.02, 0.36, 'lowpass', 720, 1.2, 0.42);
        break;
      case 'victory':
        [261.63, 329.63, 392.0, 523.25, 659.25].forEach((f, i) => {
          this.tone(f, f, t + i * 0.1, 0.45, 'triangle', 0.22);
          this.tone(f * 0.5, f * 0.5, t + i * 0.1, 0.42, 'sawtooth', 0.07);
        });
        break;
      case 'defeat':
        [293.66, 261.63, 233.08, 196.0].forEach((f, i) => {
          this.tone(f, f * 0.98, t + i * 0.18, 0.42, 'sawtooth', 0.12);
        });
        break;
      case 'era_fanfare':
        // Royal Coronation Brass & Santur Fanfare
        [220, 277.18, 329.63, 440, 554.37, 659.25].forEach((f, i) => {
          this.tone(f, f, t + i * 0.11, 0.55, 'triangle', 0.24);
          this.tone(f * 0.5, f * 0.5, t + i * 0.11, 0.52, 'sawtooth', 0.08);
        });
        this.playFrameDrum(t, 84, 0.55, this.sfxGain);
        this.playFrameDrum(t + 0.33, 84, 0.55, this.sfxGain);
        break;
    }
  }

  public playKingCoronationVoice(era: EraId, kingQuote?: string): void {
    this.unlock();
    if (this.muted) return;
    this.playSfx('era_fanfare');

    // Attempt dedicated MP3 voiceover (public/assets/audio/king_era_1.mp3 .. 4.mp3)
    const voiceAudio = new Audio(`./assets/audio/king_era_${era}.mp3`);
    voiceAudio.volume = 0.85;
    voiceAudio.play().catch(() => {
      // Graceful fallback: Persian speech synthesis if available on Android/browser
      if (kingQuote && typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
          const utter = new SpeechSynthesisUtterance(kingQuote);
          utter.lang = 'fa-IR';
          utter.rate = 0.92;
          utter.pitch = 0.86;
          utter.volume = 0.85;
          window.speechSynthesis.speak(utter);
        } catch {
          // Fanfare already played cleanly
        }
      }
    });
  }
}

export const soundEngine = new PersianSoundEngine();
