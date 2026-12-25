type SoundEffect =
  | 'click'
  | 'jump'
  | 'dash'
  | 'coin'
  | 'hit'
  | 'match'
  | 'chime'
  | 'success'
  | 'error'
  | 'save';

let audioCtx: AudioContext | null = null;
let globalSoundEnabled = true;

export function setSoundEnabled(enabled: boolean): void {
  globalSoundEnabled = enabled;
}

export function isSoundEnabled(): boolean {
  return globalSoundEnabled;
}

function getContext(): AudioContext | null {
  if (!globalSoundEnabled) return null;
  if (typeof window === 'undefined') return null;
  const AudioCtor =
    window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtor) return null;
  if (!audioCtx) {
    try {
      audioCtx = new AudioCtor();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {
      // ignore autoplay rejections
    });
  }
  return audioCtx;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  duration: number,
  type: OscillatorType,
  gainPeak: number,
  delay = 0,
  endFreq?: number
): void {
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playSound(fx: SoundEffect): void {
  const ctx = getContext();
  if (!ctx) return;

  try {
    switch (fx) {
      case 'click':
        playTone(ctx, 520, 0.06, 'sine', 0.05);
        break;
      case 'jump':
        playTone(ctx, 260, 0.16, 'triangle', 0.08, 0, 560);
        break;
      case 'dash':
        playTone(ctx, 420, 0.14, 'sawtooth', 0.045, 0, 180);
        break;
      case 'coin':
        playTone(ctx, 660, 0.09, 'sine', 0.07, 0);
        playTone(ctx, 880, 0.14, 'sine', 0.07, 0.06);
        break;
      case 'hit':
        playTone(ctx, 180, 0.18, 'triangle', 0.09, 0, 75);
        break;
      case 'match':
        playTone(ctx, 523.25, 0.12, 'sine', 0.07, 0);
        playTone(ctx, 659.25, 0.12, 'sine', 0.07, 0.07);
        playTone(ctx, 783.99, 0.18, 'sine', 0.07, 0.14);
        break;
      case 'chime':
        playTone(ctx, 740, 0.18, 'sine', 0.055, 0);
        break;
      case 'save':
        playTone(ctx, 440, 0.1, 'sine', 0.06, 0);
        playTone(ctx, 554.37, 0.14, 'sine', 0.06, 0.06);
        break;
      case 'success':
        playTone(ctx, 523.25, 0.14, 'triangle', 0.08, 0);
        playTone(ctx, 659.25, 0.14, 'triangle', 0.08, 0.09);
        playTone(ctx, 783.99, 0.16, 'triangle', 0.08, 0.18);
        playTone(ctx, 1046.5, 0.28, 'sine', 0.09, 0.28);
        break;
      case 'error':
        playTone(ctx, 220, 0.14, 'square', 0.035, 0, 175);
        break;
    }
  } catch {
    // gracefully ignore audio context errors
  }
}
