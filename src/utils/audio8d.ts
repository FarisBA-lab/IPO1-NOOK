import type { Soundscape } from '../types';

class Audio8DService {
  private ctx: AudioContext | null = null;
  private panner: StereoPannerNode | null = null;
  private masterGain: GainNode | null = null;
  private noiseNode: AudioNode | null = null;
  private filterNode: BiquadFilterNode | null = null;
  private panAngle = 0;
  private panTimer: number | null = null;
  private isPlaying = false;
  private currentSoundscape: Soundscape = 'rain';

  private initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0, this.ctx.currentTime);

      if (this.ctx.createStereoPanner) {
        this.panner = this.ctx.createStereoPanner();
        this.masterGain.connect(this.panner);
        this.panner.connect(this.ctx.destination);
      } else {
        this.masterGain.connect(this.ctx.destination);
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // Generate pink/white noise buffer
  private createNoiseBuffer(type: 'pink' | 'white'): AudioBuffer {
    if (!this.ctx) throw new Error('AudioContext not ready');
    const bufferSize = this.ctx.sampleRate * 3; // 3 seconds loop
    const buffer = this.ctx.createBuffer(2, bufferSize, this.ctx.sampleRate);
    const left = buffer.getChannelData(0);
    const right = buffer.getChannelData(1);

    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;

    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      if (type === 'pink') {
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        const pink = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
        b6 = white * 0.115926;
        left[i] = pink;
        right[i] = pink * (0.85 + Math.random() * 0.3);
      } else {
        left[i] = white * 0.15;
        right[i] = (Math.random() * 2 - 1) * 0.15;
      }
    }
    return buffer;
  }

  private start8DPanning() {
    if (this.panTimer) clearInterval(this.panTimer);
    this.panAngle = 0;
    // Rotate panning position around listener in 8D circle (smooth sine oscillation)
    this.panTimer = window.setInterval(() => {
      if (!this.panner || !this.ctx || !this.isPlaying) return;
      this.panAngle += 0.04;
      const panValue = Math.sin(this.panAngle) * 0.85; // between -0.85 and +0.85
      this.panner.pan.setTargetAtTime(panValue, this.ctx.currentTime, 0.05);
    }, 50);
  }

  public play(soundscape: Soundscape = 'rain', volume = 0.35) {
    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    this.currentSoundscape = soundscape;
    this.stopSource();

    const buffer = this.createNoiseBuffer(soundscape === 'whitenoise' ? 'white' : 'pink');
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    // Filter sound based on soundscape
    this.filterNode = this.ctx.createBiquadFilter();

    switch (soundscape) {
      case 'rain':
        // Soft rain filter: lowpass around 1200Hz + gentle high cut
        this.filterNode.type = 'lowpass';
        this.filterNode.frequency.setValueAtTime(1100, this.ctx.currentTime);
        break;
      case 'whitenoise':
        this.filterNode.type = 'bandpass';
        this.filterNode.frequency.setValueAtTime(2500, this.ctx.currentTime);
        this.filterNode.Q.setValueAtTime(0.7, this.ctx.currentTime);
        break;
      case 'forest':
        this.filterNode.type = 'lowpass';
        this.filterNode.frequency.setValueAtTime(800, this.ctx.currentTime);
        break;
      case 'cafe':
        this.filterNode.type = 'bandpass';
        this.filterNode.frequency.setValueAtTime(1400, this.ctx.currentTime);
        break;
    }

    source.connect(this.filterNode);
    this.filterNode.connect(this.masterGain);
    source.start();
    this.noiseNode = source;

    // Smooth fade in
    this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
    this.masterGain.gain.setValueAtTime(0, this.ctx.currentTime);
    this.masterGain.gain.linearRampToValueAtTime(volume, this.ctx.currentTime + 1.2);

    this.isPlaying = true;
    this.start8DPanning();
  }

  public pause() {
    if (!this.ctx || !this.masterGain || !this.isPlaying) return;
    this.masterGain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.4);
    setTimeout(() => {
      this.isPlaying = false;
      if (this.panTimer) clearInterval(this.panTimer);
    }, 450);
  }

  public resume(volume = 0.35) {
    if (!this.isPlaying) {
      this.play(this.currentSoundscape, volume);
    }
  }

  private stopSource() {
    if (this.noiseNode) {
      try {
        (this.noiseNode as AudioBufferSourceNode).stop();
        this.noiseNode.disconnect();
      } catch {
        // ignore
      }
      this.noiseNode = null;
    }
  }

  public nextSoundscape(): Soundscape {
    const list: Soundscape[] = ['rain', 'whitenoise', 'forest', 'cafe'];
    const idx = list.indexOf(this.currentSoundscape);
    const next = list[(idx + 1) % list.length];
    if (this.isPlaying) {
      this.play(next);
    } else {
      this.currentSoundscape = next;
    }
    return next;
  }

  public getSoundscapeName(s: Soundscape): string {
    switch (s) {
      case 'rain': return 'Audio 8D: Lluvia suave';
      case 'whitenoise': return 'Audio 8D: Ruido blanco';
      case 'forest': return 'Audio 8D: Bosque binaural';
      case 'cafe': return 'Audio 8D: Cafetería tenue';
    }
  }

  public getStatus() {
    return {
      isPlaying: this.isPlaying,
      soundscape: this.currentSoundscape,
    };
  }
}

export const audio8D = new Audio8DService();
