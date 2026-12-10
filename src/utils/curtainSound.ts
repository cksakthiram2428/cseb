/**
 * Curtain opening & closing sound effects.
 *
 * Custom MP3 placeholder:
 * - Option A (automatic): Drop `curtain-open.mp3` / `curtain-close.mp3` into
 *   `src/assets/sounds/`. Vite detects them automatically with zero config.
 * - Option B (public path): Place files in `public/sounds/` and set
 *   `CUSTOM_OPEN_MP3_URL` / `CUSTOM_CLOSE_MP3_URL` below.
 *
 * When no custom MP3 is present, the built-in Web Audio synthesizer plays.
 */

const CUSTOM_OPEN_MP3_URL: string | null = null; // e.g. '/sounds/curtain-open.mp3'
const CUSTOM_CLOSE_MP3_URL: string | null = null; // e.g. '/sounds/curtain-close.mp3'

const bundledSounds = import.meta.glob('../assets/sounds/*.mp3', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

const OPEN_MP3_SRC = CUSTOM_OPEN_MP3_URL ?? bundledSounds['../assets/sounds/curtain-open.mp3'] ?? null;
const CLOSE_MP3_SRC = CUSTOM_CLOSE_MP3_URL ?? bundledSounds['../assets/sounds/curtain-close.mp3'] ?? null;

let sharedAudioCtx: AudioContext | null = null;
let activeStopper: (() => void) | null = null;
let activeHtmlAudio: HTMLAudioElement | null = null;

function stopActiveAudio(): void {
  if (activeStopper) {
    activeStopper();
    activeStopper = null;
  }
  if (activeHtmlAudio) {
    try {
      activeHtmlAudio.pause();
      activeHtmlAudio.currentTime = 0;
    } catch {
      // ignore cleanup errors
    }
    activeHtmlAudio = null;
  }
}

function playCustomMp3(src: string | null, onFallback: () => void): boolean {
  if (!src || typeof Audio === 'undefined') return false;
  try {
    const audio = new Audio(src);
    audio.volume = 0.85;
    activeHtmlAudio = audio;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        if (activeHtmlAudio === audio) {
          activeHtmlAudio = null;
        }
        onFallback();
      });
    }
    return true;
  } catch {
    return false;
  }
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function createVelvetNoiseBuffer(ctx: AudioContext, durationSeconds: number): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const frameCount = Math.floor(sampleRate * durationSeconds);
  const buffer = ctx.createBuffer(1, frameCount, sampleRate);
  const data = buffer.getChannelData(0);

  let lastOut = 0;
  for (let i = 0; i < frameCount; i++) {
    const white = Math.random() * 2 - 1;
    lastOut = (lastOut + 0.04 * white) / 1.04;
    data[i] = lastOut * 3.2;
  }
  return buffer;
}

function playSynthOpenSound(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const duration = 2.65;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.85, now);
    masterGain.connect(ctx.destination);

    const sourcesToStop: Array<AudioScheduledSourceNode> = [];

    // 1. Soft wooden/brass rigging release impulse
    const latchOsc = ctx.createOscillator();
    const latchGain = ctx.createGain();
    latchOsc.type = 'triangle';
    latchOsc.frequency.setValueAtTime(140, now);
    latchOsc.frequency.exponentialRampToValueAtTime(52, now + 0.14);
    latchGain.gain.setValueAtTime(0.14, now);
    latchGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    latchOsc.connect(latchGain);
    latchGain.connect(masterGain);
    latchOsc.start(now);
    latchOsc.stop(now + 0.18);
    sourcesToStop.push(latchOsc);

    // 2. Dual stereo velvet sweep (left & right wings)
    const noiseBuffer = createVelvetNoiseBuffer(ctx, 2.55);
    const createWingSwipe = (panTarget: number) => {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer;

      const bandpass = ctx.createBiquadFilter();
      bandpass.type = 'bandpass';
      bandpass.Q.setValueAtTime(1.15, now);
      bandpass.frequency.setValueAtTime(170, now);
      bandpass.frequency.exponentialRampToValueAtTime(580, now + 0.85);
      bandpass.frequency.exponentialRampToValueAtTime(210, now + 2.45);

      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.setValueAtTime(950, now);
      lowpass.frequency.exponentialRampToValueAtTime(1500, now + 0.9);
      lowpass.frequency.exponentialRampToValueAtTime(520, now + 2.45);

      const swipeGain = ctx.createGain();
      swipeGain.gain.setValueAtTime(0.0001, now);
      swipeGain.gain.linearRampToValueAtTime(0.24, now + 0.38);
      swipeGain.gain.linearRampToValueAtTime(0.28, now + 1.05);
      swipeGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.48);

      src.connect(bandpass);
      bandpass.connect(lowpass);
      lowpass.connect(swipeGain);

      if (typeof ctx.createStereoPanner === 'function') {
        const panner = ctx.createStereoPanner();
        panner.pan.setValueAtTime(0, now);
        panner.pan.linearRampToValueAtTime(panTarget, now + 1.8);
        swipeGain.connect(panner);
        panner.connect(masterGain);
      } else {
        swipeGain.connect(masterGain);
      }

      src.start(now + 0.03);
      src.stop(now + 2.55);
      sourcesToStop.push(src);
    };

    createWingSwipe(-0.68);
    createWingSwipe(0.68);

    // 3. Subtle brass-ring glide along the overhead curtain track
    const trackNoise = ctx.createBufferSource();
    trackNoise.buffer = noiseBuffer;
    const trackFilter = ctx.createBiquadFilter();
    trackFilter.type = 'bandpass';
    trackFilter.Q.setValueAtTime(4.5, now);
    trackFilter.frequency.setValueAtTime(1250, now);
    trackFilter.frequency.exponentialRampToValueAtTime(1950, now + 0.95);
    trackFilter.frequency.exponentialRampToValueAtTime(980, now + 2.25);

    const trackGain = ctx.createGain();
    trackGain.gain.setValueAtTime(0.0001, now);
    trackGain.gain.linearRampToValueAtTime(0.032, now + 0.32);
    trackGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.28);

    trackNoise.connect(trackFilter);
    trackFilter.connect(trackGain);
    trackGain.connect(masterGain);
    trackNoise.start(now + 0.04);
    trackNoise.stop(now + 2.32);
    sourcesToStop.push(trackNoise);

    // 4. Warm theatrical chord swell & golden reveal harmonic
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.setValueAtTime(220, now + 0.15);
    padFilter.frequency.exponentialRampToValueAtTime(1100, now + 1.45);
    padFilter.frequency.exponentialRampToValueAtTime(460, now + duration);
    padFilter.connect(masterGain);

    const padNotes: Array<{
      freq: number;
      type: OscillatorType;
      peak: number;
      start: number;
      end: number;
    }> = [
      { freq: 110.0, type: 'sine', peak: 0.09, start: 0.12, end: 2.55 },
      { freq: 164.81, type: 'triangle', peak: 0.038, start: 0.25, end: 2.55 },
      { freq: 220.0, type: 'sine', peak: 0.045, start: 0.35, end: 2.58 },
      { freq: 554.37, type: 'sine', peak: 0.018, start: 1.05, end: 2.65 },
      { freq: 659.25, type: 'sine', peak: 0.015, start: 1.25, end: 2.65 },
    ];

    padNotes.forEach(({ freq, type, peak, start, end }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + start);

      gain.gain.setValueAtTime(0.0001, now + start);
      gain.gain.linearRampToValueAtTime(peak, now + start + 0.55);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + end);

      osc.connect(gain);
      gain.connect(padFilter);
      osc.start(now + start);
      osc.stop(now + end + 0.02);
      sourcesToStop.push(osc);
    });

    activeStopper = () => {
      try {
        const stopAt = ctx.currentTime;
        masterGain.gain.cancelScheduledValues(stopAt);
        masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), stopAt);
        masterGain.gain.exponentialRampToValueAtTime(0.0001, stopAt + 0.06);
        window.setTimeout(() => {
          sourcesToStop.forEach((node) => {
            try {
              node.stop();
            } catch {
              // ignore already stopped nodes
            }
          });
          masterGain.disconnect();
        }, 80);
      } catch {
        // ignore cleanup errors
      }
      activeStopper = null;
    };
  } catch {
    // Gracefully degrade if Web Audio API is unavailable
  }
}

function playSynthCloseSound(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const noiseBuffer = createVelvetNoiseBuffer(ctx, 1.5);
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.Q.setValueAtTime(1.1, now);
    bandpass.frequency.setValueAtTime(410, now);
    bandpass.frequency.exponentialRampToValueAtTime(155, now + 1.38);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.28);
    gain.gain.linearRampToValueAtTime(0.15, now + 0.85);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.44);

    src.connect(bandpass);
    bandpass.connect(gain);
    gain.connect(ctx.destination);

    src.start(now);
    src.stop(now + 1.48);
  } catch {
    // Gracefully degrade if Web Audio API is unavailable
  }
}

export function playCurtainOpenSound(): void {
  stopActiveAudio();
  if (!playCustomMp3(OPEN_MP3_SRC, playSynthOpenSound)) {
    playSynthOpenSound();
  }
}

export function playCurtainCloseSound(): void {
  stopActiveAudio();
  if (!playCustomMp3(CLOSE_MP3_SRC, playSynthCloseSound)) {
    playSynthCloseSound();
  }
}
