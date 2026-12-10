// Web Audio API plucked guitar string synthesizer (zero external assets)

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function midiToFrequency(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/**
 * Plays a realistic warm plucked guitar note using dual oscillators + dynamic low-pass pluck envelope.
 */
export function playGuitarNote(midi: number, durationSec = 0.85): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const freq = midiToFrequency(midi);

  // Fundamental + harmonic oscillator blend
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  osc1.type = 'triangle';
  osc2.type = 'sawtooth';
  osc1.frequency.setValueAtTime(freq, now);
  osc2.frequency.setValueAtTime(freq, now);

  const osc1Gain = ctx.createGain();
  const osc2Gain = ctx.createGain();
  osc1Gain.gain.setValueAtTime(0.65, now);
  osc2Gain.gain.setValueAtTime(0.28, now);

  // Pluck brightness filter (starts bright on attack, settles warm)
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.Q.setValueAtTime(1.8, now);
  const attackCutoff = Math.min(4800, freq * 7.5);
  const sustainCutoff = Math.max(420, freq * 2.1);
  filter.frequency.setValueAtTime(attackCutoff, now);
  filter.frequency.exponentialRampToValueAtTime(sustainCutoff, now + 0.24);

  // Amplitude envelope (fast pick transient, natural string decay)
  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.0001, now);
  masterGain.gain.linearRampToValueAtTime(0.26, now + 0.012);
  masterGain.gain.exponentialRampToValueAtTime(0.11, now + 0.18);
  masterGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

  osc1.connect(osc1Gain);
  osc2.connect(osc2Gain);
  osc1Gain.connect(filter);
  osc2Gain.connect(filter);
  filter.connect(masterGain);
  masterGain.connect(ctx.destination);

  osc1.start(now);
  osc2.start(now);
  osc1.stop(now + durationSec + 0.05);
  osc2.stop(now + durationSec + 0.05);
}
