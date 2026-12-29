/**
 * Web Audio API sound effect synthesizer for immediate quiz & study feedback.
 * Zero external audio files required, works reliably offline and inside iframes.
 */

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedCtx) {
    sharedCtx = new AudioCtx();
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {
      // Autoplay policies may block until a user gesture occurs.
    });
  }
  return sharedCtx;
}

function playTone(
  ctx: AudioContext,
  frequency: number,
  startOffset: number,
  duration: number,
  type: OscillatorType,
  peakGain: number,
  endFrequency?: number
): void {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(frequency, now);
  if (endFrequency !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(40, endFrequency),
      now + duration
    );
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(peakGain, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playCorrectSound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  // Crisp warm ascending major triad chime (C5 -> E5 -> G5)
  playTone(ctx, 523.25, 0, 0.14, 'triangle', 0.18);
  playTone(ctx, 659.25, 0.09, 0.16, 'triangle', 0.18);
  playTone(ctx, 783.99, 0.18, 0.34, 'sine', 0.2);
}

export function playWrongSound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  // Gentle low descending two-tone cue
  playTone(ctx, 260, 0, 0.16, 'sawtooth', 0.075, 220);
  playTone(ctx, 200, 0.14, 0.28, 'triangle', 0.14, 160);
}

export function playFlipSound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, 340, 0, 0.06, 'sine', 0.06, 560);
}

export function playTapSound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, 480, 0, 0.045, 'sine', 0.045, 420);
}

export function playCompleteSound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  // Bright short celebration arpeggio (C5 -> E5 -> G5 -> C6)
  playTone(ctx, 523.25, 0, 0.14, 'triangle', 0.16);
  playTone(ctx, 659.25, 0.1, 0.14, 'triangle', 0.16);
  playTone(ctx, 783.99, 0.2, 0.16, 'triangle', 0.18);
  playTone(ctx, 1046.5, 0.31, 0.45, 'sine', 0.2);
}
