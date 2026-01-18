import { InstrumentType } from '../types';

// Web Audio Context Singleton
let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;

export const initAudio = () => {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.5;
    masterGain.connect(audioCtx.destination);
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
};

// --- SYNTHESIS FUNCTIONS ---

const playKick = (time: number, vol: number) => {
  if (!audioCtx || !masterGain) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  
  osc.connect(gain);
  gain.connect(masterGain);

  osc.frequency.setValueAtTime(150, time);
  osc.frequency.exponentialRampToValueAtTime(0.01, time + 0.5);
  
  gain.gain.setValueAtTime(vol, time);
  gain.gain.exponentialRampToValueAtTime(0.01, time + 0.5);

  osc.start(time);
  osc.stop(time + 0.5);
};

const playSnare = (time: number, vol: number) => {
  if (!audioCtx || !masterGain) return;
  
  // Tone
  const osc = audioCtx.createOscillator();
  const oscGain = audioCtx.createGain();
  osc.connect(oscGain);
  oscGain.connect(masterGain);
  osc.frequency.setValueAtTime(250, time);
  oscGain.gain.setValueAtTime(vol * 0.5, time);
  oscGain.gain.exponentialRampToValueAtTime(0.01, time + 0.2);
  osc.start(time);
  osc.stop(time + 0.2);

  // Noise
  const bufferSize = audioCtx.sampleRate * 0.2; // 200ms
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  const noise = audioCtx.createBufferSource();
  noise.buffer = buffer;
  const noiseFilter = audioCtx.createBiquadFilter();
  noiseFilter.type = 'highpass';
  noiseFilter.frequency.value = 1000;
  const noiseGain = audioCtx.createGain();
  
  noise.connect(noiseFilter);
  noiseFilter.connect(noiseGain);
  noiseGain.connect(masterGain);

  noiseGain.gain.setValueAtTime(vol * 0.8, time);
  noiseGain.gain.exponentialRampToValueAtTime(0.01, time + 0.2);
  noise.start(time);
};

const playHiHat = (time: number, vol: number, open: boolean) => {
  if (!audioCtx || !masterGain) return;
  const duration = open ? 0.3 : 0.05;

  const bufferSize = audioCtx.sampleRate * duration;
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  
  const noise = audioCtx.createBufferSource();
  noise.buffer = buffer;
  
  const filter = audioCtx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.value = 5000;

  const gain = audioCtx.createGain();
  
  noise.connect(filter);
  filter.connect(gain);
  gain.connect(masterGain);

  gain.gain.setValueAtTime(vol * 0.6, time);
  gain.gain.exponentialRampToValueAtTime(0.01, time + duration);

  noise.start(time);
};

const playBass = (time: number, note: number, length: number, vol: number) => {
  if (!audioCtx || !masterGain) return;
  const osc = audioCtx.createOscillator();
  osc.type = 'sawtooth';
  osc.frequency.value = note;
  
  const filter = audioCtx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.Q.value = 5;

  const gain = audioCtx.createGain();
  
  osc.connect(filter);
  filter.connect(gain);
  gain.connect(masterGain);

  // Envelope
  const attack = 0.02;
  const decay = 0.1;
  
  filter.frequency.setValueAtTime(200, time);
  filter.frequency.linearRampToValueAtTime(2000, time + attack);
  filter.frequency.exponentialRampToValueAtTime(200, time + length);

  gain.gain.setValueAtTime(0, time);
  gain.gain.linearRampToValueAtTime(vol, time + attack);
  gain.gain.linearRampToValueAtTime(0, time + length);

  osc.start(time);
  osc.stop(time + length);
};

const playLead = (time: number, note: number, length: number, vol: number) => {
  if (!audioCtx || !masterGain) return;
  const osc = audioCtx.createOscillator();
  osc.type = 'square';
  osc.frequency.value = note;

  const gain = audioCtx.createGain();
  
  // Simple Delay effect
  const delay = audioCtx.createDelay();
  delay.delayTime.value = 0.25; // Quarter note approx at 120bpm
  const delayGain = audioCtx.createGain();
  delayGain.gain.value = 0.3;

  osc.connect(gain);
  gain.connect(masterGain);
  
  gain.connect(delay);
  delay.connect(delayGain);
  delayGain.connect(delay); // feedback
  delayGain.connect(masterGain);

  gain.gain.setValueAtTime(0, time);
  gain.gain.linearRampToValueAtTime(vol * 0.6, time + 0.05);
  gain.gain.linearRampToValueAtTime(0, time + length);

  osc.start(time);
  osc.stop(time + length + 1.0); // Allow delay tail
};

// --- PATTERN DEFINITIONS ---
// A pattern is 16 steps. 1 = trigger, 0 = silence.
// For melodic instruments, numbers can represent frequency/note index

const PATTERNS: Record<string, any> = {
  'DRUM_BASIC': {
    kick:  [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
    snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    hihat: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  },
  'DRUM_BREAK': {
    kick:  [1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0],
    snare: [0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 0],
    hihat: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0],
  },
  'BASS_OFFBEAT': {
    notes: [0, 0, 55, 0, 0, 0, 55, 0, 0, 0, 55, 0, 0, 0, 55, 0]
  },
  'BASS_ARP': {
    notes: [55, 0, 65, 0, 55, 0, 65, 0, 55, 0, 65, 0, 55, 0, 65, 0]
  },
  'LEAD_EURO': {
    notes: [440, 0, 0, 440, 0, 0, 880, 0, 440, 0, 0, 0, 330, 0, 330, 0]
  },
  'LEAD_ARP': {
    notes: [880, 0, 660, 0, 440, 0, 660, 0, 880, 0, 660, 0, 440, 0, 660, 0]
  }
};

export const playPatternStep = (
  patternId: string, 
  instrumentType: InstrumentType, 
  stepIndex: number, 
  time: number, 
  volume: number
) => {
  const localStep = stepIndex % 16;
  const pattern = PATTERNS[patternId];

  if (!pattern) return;

  if (instrumentType === InstrumentType.DRUMS) {
    if (pattern.kick?.[localStep]) playKick(time, volume);
    if (pattern.snare?.[localStep]) playSnare(time, volume);
    if (pattern.hihat?.[localStep]) playHiHat(time, volume, localStep % 2 === 0);
  } 
  else if (instrumentType === InstrumentType.BASS) {
    const note = pattern.notes?.[localStep];
    if (note) playBass(time, note, 0.2, volume);
  }
  else if (instrumentType === InstrumentType.LEAD || instrumentType === InstrumentType.FX) {
    const note = pattern.notes?.[localStep];
    if (note) playLead(time, note, 0.2, volume);
  }
};
