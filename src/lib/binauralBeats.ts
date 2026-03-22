import { BrainwaveState, BRAINWAVE_CONFIGS } from './meditations';

/**
 * Binaural Beats Engine using Web Audio API
 * Generates two slightly different frequencies in left/right ears
 * to produce brainwave entrainment at the difference frequency.
 */
export class BinauralBeatsEngine {
  private audioCtx: AudioContext | null = null;
  private leftOsc: OscillatorNode | null = null;
  private rightOsc: OscillatorNode | null = null;
  private leftGain: GainNode | null = null;
  private rightGain: GainNode | null = null;
  private merger: ChannelMergerNode | null = null;
  private masterGain: GainNode | null = null;
  private isRunning = false;

  start(brainwave: BrainwaveState, volume = 0.15) {
    this.stop();

    const config = BRAINWAVE_CONFIGS[brainwave];
    this.audioCtx = new AudioContext();

    // Create stereo merger for binaural effect
    this.merger = this.audioCtx.createChannelMerger(2);
    this.masterGain = this.audioCtx.createGain();
    this.masterGain.gain.setValueAtTime(0, this.audioCtx.currentTime);
    // Fade in over 3 seconds
    this.masterGain.gain.linearRampToValueAtTime(volume, this.audioCtx.currentTime + 3);

    // Left ear: base frequency
    this.leftOsc = this.audioCtx.createOscillator();
    this.leftOsc.type = 'sine';
    this.leftOsc.frequency.setValueAtTime(config.baseFrequency, this.audioCtx.currentTime);
    this.leftGain = this.audioCtx.createGain();
    this.leftGain.gain.setValueAtTime(1, this.audioCtx.currentTime);
    this.leftOsc.connect(this.leftGain);
    this.leftGain.connect(this.merger, 0, 0); // Left channel

    // Right ear: base + beat frequency
    this.rightOsc = this.audioCtx.createOscillator();
    this.rightOsc.type = 'sine';
    this.rightOsc.frequency.setValueAtTime(
      config.baseFrequency + config.beatFrequency,
      this.audioCtx.currentTime
    );
    this.rightGain = this.audioCtx.createGain();
    this.rightGain.gain.setValueAtTime(1, this.audioCtx.currentTime);
    this.rightOsc.connect(this.rightGain);
    this.rightGain.connect(this.merger, 0, 1); // Right channel

    this.merger.connect(this.masterGain);
    this.masterGain.connect(this.audioCtx.destination);

    this.leftOsc.start();
    this.rightOsc.start();
    this.isRunning = true;
  }

  setVolume(volume: number) {
    if (this.masterGain && this.audioCtx) {
      this.masterGain.gain.linearRampToValueAtTime(volume, this.audioCtx.currentTime + 0.5);
    }
  }

  /** Fade out narration-layer volume (duck binaural during speech) */
  duckForNarration(duck: boolean) {
    if (this.masterGain && this.audioCtx) {
      const target = duck ? 0.08 : 0.15;
      this.masterGain.gain.linearRampToValueAtTime(target, this.audioCtx.currentTime + 1.5);
    }
  }

  stop() {
    if (this.masterGain && this.audioCtx) {
      this.masterGain.gain.linearRampToValueAtTime(0, this.audioCtx.currentTime + 2);
    }
    setTimeout(() => {
      this.leftOsc?.stop();
      this.rightOsc?.stop();
      this.audioCtx?.close();
      this.leftOsc = null;
      this.rightOsc = null;
      this.leftGain = null;
      this.rightGain = null;
      this.merger = null;
      this.masterGain = null;
      this.audioCtx = null;
      this.isRunning = false;
    }, 2100);
  }

  get running() {
    return this.isRunning;
  }
}
