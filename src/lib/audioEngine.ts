// Todo:
// -> synthesize all alarms, focus ticks, and ambient soundscapes via Web Audio API
//     -> play 6 selectable alarm chimes with volume control
//     -> play rhythmic focus ticking sounds when running
//     -> mix procedural Lo-Fi study chords and 6 filtered noise ambient channels

import type { AlarmSoundId, AmbientChannelId, AmbientVolumes, FocusTickId } from "../types/pomodoro";

// --- Audio Context & Shared Noise Buffer ---

class PomodoroAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private channelGains: Partial<Record<AmbientChannelId, GainNode>> = {};
  private channelNodes: Partial<Record<AmbientChannelId, AudioNode[]>> = {};
  private lofiTimer: ReturnType<typeof setInterval> | null = null;
  private lofiStep = 0;
  private isMuted = false;

  // Purpose : Lazily initialize Web Audio context after user gesture
  // Input   : none
  // Output  : active AudioContext or null when unsupported
  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return null;
      this.ctx = new AudioCtor();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : 1;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer) return this.noiseBuffer;
    const length = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    // Pink-weighted noise for softer, less fatiguing ambient soundscapes
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.11;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 1, this.ctx.currentTime, 0.04);
    }
  }

  // --- Alarm Chimes ---

  // Purpose : Synthesize distinct alarm tones without relying on external MP3 assets
  // Input   : sound (AlarmSoundId), volume (0..1)
  // Output  : void
  public playAlarm(sound: AlarmSoundId, volume = 0.65): void {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const level = Math.max(0.05, Math.min(1, volume)) * 0.4;

    const playTone = (
      freq: number,
      startOffset: number,
      duration: number,
      wave: OscillatorType = "sine",
      gainScale = 1,
    ) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.0001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(level * gainScale, now + startOffset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.03);
    };

    if (sound === "trion-alert") {
      // Bright harmonic Border Trigger activation triad
      playTone(587.33, 0, 0.26, "triangle", 0.9);
      playTone(880, 0.14, 0.28, "triangle", 0.85);
      playTone(1174.66, 0.28, 0.48, "sine", 1);
      playTone(1760, 0.42, 0.55, "sine", 0.55);
      return;
    }

    if (sound === "clean-alert") {
      playTone(660, 0, 0.35, "sine", 0.9);
      playTone(880, 0.2, 0.5, "sine", 0.9);
      return;
    }

    if (sound === "clock-alarm") {
      for (let i = 0; i < 4; i += 1) {
        playTone(1046.5, i * 0.16, 0.1, "square", 0.45);
      }
      return;
    }

    if (sound === "mellow-alert") {
      playTone(440, 0, 0.55, "sine", 0.8);
      playTone(554.37, 0.18, 0.6, "sine", 0.75);
      playTone(659.25, 0.36, 0.75, "sine", 0.7);
      return;
    }

    if (sound === "casio-alarm") {
      for (let i = 0; i < 4; i += 1) {
        playTone(2048, i * 0.12, 0.06, "square", 0.32);
      }
      return;
    }

    // hazard-warning (Border Gate alert)
    playTone(520, 0, 0.22, "sawtooth", 0.35);
    playTone(415, 0.24, 0.22, "sawtooth", 0.35);
    playTone(520, 0.48, 0.3, "sawtooth", 0.35);
  }

  // --- end of Alarm Chimes ---

  // --- Focus Tick Sounds ---

  public playTick(tickId: FocusTickId): void {
    if (tickId === "none" || this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (tickId === "clock") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(1100, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.025);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);
    } else if (tickId === "pocket-watch") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(2200, now);
      gain.gain.setValueAtTime(0.055, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.02);
    } else {
      // trion-pulse
      osc.type = "sine";
      osc.frequency.setValueAtTime(480, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.045);
      gain.gain.setValueAtTime(0.045, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
    }

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  // --- end of Focus Tick Sounds ---

  // --- Ambient & Lo-Fi Mixer ---

  public syncAmbient(volumes: AmbientVolumes): void {
    const entries = Object.entries(volumes) as [AmbientChannelId, number][];
    const hasAnyActive = entries.some(([, v]) => v > 0.005);
    if (!hasAnyActive && !this.ctx) return;

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    for (const [id, rawVol] of entries) {
      const vol = Math.max(0, Math.min(1, rawVol));
      if (id === "lofi") {
        this.syncLofiChannel(ctx, vol);
        continue;
      }

      if (vol <= 0.005) {
        this.stopNoiseChannel(id);
        continue;
      }

      if (!this.channelGains[id]) {
        this.startNoiseChannel(ctx, id, vol);
      } else {
        this.channelGains[id]!.gain.setTargetAtTime(vol * 0.35, ctx.currentTime, 0.08);
      }
    }
  }

  private startNoiseChannel(ctx: AudioContext, id: AmbientChannelId, volume: number): void {
    const source = ctx.createBufferSource();
    source.buffer = this.getNoiseBuffer(ctx);
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    gain.gain.value = volume * 0.35;

    if (id === "rain") {
      filter.type = "bandpass";
      filter.frequency.value = 1100;
      filter.Q.value = 0.65;
    } else if (id === "storm") {
      filter.type = "lowpass";
      filter.frequency.value = 260;
    } else if (id === "cafe") {
      filter.type = "bandpass";
      filter.frequency.value = 650;
      filter.Q.value = 1.2;
    } else if (id === "campfire") {
      filter.type = "bandpass";
      filter.frequency.value = 1750;
      filter.Q.value = 1.8;
    } else if (id === "wind") {
      filter.type = "lowpass";
      filter.frequency.value = 520;
    } else {
      // whiteNoise / Trion hum
      filter.type = "lowpass";
      filter.frequency.value = 2400;
    }

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain!);
    source.start();

    this.channelGains[id] = gain;
    this.channelNodes[id] = [source, filter, gain];
  }

  private stopNoiseChannel(id: AmbientChannelId): void {
    const nodes = this.channelNodes[id];
    if (!nodes) return;
    for (const node of nodes) {
      if ("stop" in node && typeof (node as AudioBufferSourceNode).stop === "function") {
        try {
          (node as AudioBufferSourceNode).stop();
        } catch {
          // Node already stopped
        }
      }
      node.disconnect();
    }
    delete this.channelNodes[id];
    delete this.channelGains[id];
  }

  private syncLofiChannel(ctx: AudioContext, volume: number): void {
    if (volume <= 0.005) {
      if (this.lofiTimer) {
        clearInterval(this.lofiTimer);
        this.lofiTimer = null;
      }
      if (this.channelGains.lofi) {
        this.channelGains.lofi.disconnect();
        delete this.channelGains.lofi;
      }
      return;
    }

    if (!this.channelGains.lofi) {
      const gain = ctx.createGain();
      gain.gain.value = volume * 0.24;
      gain.connect(this.masterGain!);
      this.channelGains.lofi = gain;
    } else {
      this.channelGains.lofi.gain.setTargetAtTime(volume * 0.24, ctx.currentTime, 0.08);
    }

    if (this.lofiTimer) return;

    // Gentle warm Rhodes-like maj7/min7 study progression (Fmaj7 -> Em7 -> Dm7 -> Cmaj7)
    const chords = [
      [174.61, 220.0, 261.63, 329.63],
      [164.81, 196.0, 246.94, 293.66],
      [146.83, 174.61, 220.0, 261.63],
      [130.81, 164.81, 196.0, 246.94],
    ];

    const triggerChord = () => {
      if (!this.ctx || !this.channelGains.lofi || this.isMuted) return;
      const chord = chords[this.lofiStep % chords.length];
      this.lofiStep += 1;
      const now = this.ctx.currentTime;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 920;
      filter.connect(this.channelGains.lofi);

      for (const freq of chord) {
        const osc = this.ctx.createOscillator();
        const env = this.ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now);
        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(0.18, now + 0.25);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);
        osc.connect(env);
        env.connect(filter);
        osc.start(now);
        osc.stop(now + 2.9);
      }
    };

    triggerChord();
    this.lofiTimer = setInterval(triggerChord, 3000);
  }

  public dispose(): void {
    if (this.lofiTimer) {
      clearInterval(this.lofiTimer);
      this.lofiTimer = null;
    }
    for (const id of Object.keys(this.channelNodes) as AmbientChannelId[]) {
      this.stopNoiseChannel(id);
    }
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }

  // --- end of Ambient & Lo-Fi Mixer ---
}

export const audioEngine = new PomodoroAudioEngine();
