export enum InstrumentType {
  DRUMS = 'DRUMS',
  BASS = 'BASS',
  LEAD = 'LEAD',
  PAD = 'PAD',
  FX = 'FX'
}

export interface SoundSample {
  id: string;
  name: string;
  type: InstrumentType;
  color: string;
  // In a real app these would be audio buffers, here they are pattern definitions for the synth
  patternId: string; 
}

export interface BlockInstance {
  id: string;
  sampleId: string;
  trackId: number;
  startStep: number;
  length: number; // in steps (usually 16 for a bar)
}

export interface Track {
  id: number;
  type: InstrumentType;
  muted: boolean;
  solo: boolean;
  volume: number;
}

export const STEPS_PER_BAR = 16;
export const TOTAL_BARS = 8;
export const TOTAL_STEPS = TOTAL_BARS * STEPS_PER_BAR;
export const BPM_DEFAULT = 130;
