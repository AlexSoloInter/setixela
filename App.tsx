import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  InstrumentType, 
  SoundSample, 
  BlockInstance, 
  Track, 
  STEPS_PER_BAR, 
  TOTAL_BARS, 
  TOTAL_STEPS,
  BPM_DEFAULT 
} from './types';
import LibraryItem from './components/LibraryItem';
import TrackBlock from './components/TrackBlock';
import Controls from './components/Controls';
import { initAudio, playPatternStep } from './services/audioEngine';
import { Sliders, Headphones, Volume2 } from 'lucide-react';

// --- INITIAL DATA ---

const MOCK_SAMPLES: SoundSample[] = [
  { id: 's1', name: 'Techno Kick', type: InstrumentType.DRUMS, color: '#06b6d4', patternId: 'DRUM_BASIC' },
  { id: 's2', name: 'Breakbeat', type: InstrumentType.DRUMS, color: '#22d3ee', patternId: 'DRUM_BREAK' },
  { id: 's3', name: 'Acid Bass', type: InstrumentType.BASS, color: '#d946ef', patternId: 'BASS_OFFBEAT' },
  { id: 's4', name: 'Pump Bass', type: InstrumentType.BASS, color: '#e879f9', patternId: 'BASS_ARP' },
  { id: 's5', name: 'Trance Lead', type: InstrumentType.LEAD, color: '#facc15', patternId: 'LEAD_EURO' },
  { id: 's6', name: 'Arp Synth', type: InstrumentType.LEAD, color: '#fde047', patternId: 'LEAD_ARP' },
];

const INITIAL_TRACKS: Track[] = [
  { id: 0, type: InstrumentType.DRUMS, muted: false, solo: false, volume: 0.8 },
  { id: 1, type: InstrumentType.DRUMS, muted: false, solo: false, volume: 0.8 },
  { id: 2, type: InstrumentType.BASS, muted: false, solo: false, volume: 0.7 },
  { id: 3, type: InstrumentType.BASS, muted: false, solo: false, volume: 0.7 },
  { id: 4, type: InstrumentType.LEAD, muted: false, solo: false, volume: 0.6 },
  { id: 5, type: InstrumentType.LEAD, muted: false, solo: false, volume: 0.6 },
  { id: 6, type: InstrumentType.FX, muted: false, solo: false, volume: 0.5 },
  { id: 7, type: InstrumentType.FX, muted: false, solo: false, volume: 0.5 },
];

// --- APP COMPONENT ---

const App: React.FC = () => {
  // State
  const [bpm, setBpm] = useState(BPM_DEFAULT);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStep, setCurrentStep] = useState(0); // For UI Visualization
  const [tracks, setTracks] = useState<Track[]>(INITIAL_TRACKS);
  const [blocks, setBlocks] = useState<BlockInstance[]>([]);
  const [selectedSample, setSelectedSample] = useState<SoundSample | null>(null);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [stepWidth, setStepWidth] = useState(20); // Zoom level

  // Refs for Audio Engine
  const audioCtxRef = useRef<AudioContext | null>(null);
  const nextNoteTimeRef = useRef(0.0);
  const currentStepRef = useRef(0);
  const timerIDRef = useRef<number | null>(null);
  const isPlayingRef = useRef(false);

  // --- AUDIO SCHEDULING LOGIC ---

  const scheduleNote = (stepNumber: number, time: number) => {
    // Notify UI to update playhead position
    requestAnimationFrame(() => {
      setCurrentStep(stepNumber);
    });

    // Find all blocks active at this step
    blocks.forEach(block => {
      // Check if this block covers the current step
      const blockEnd = block.startStep + block.length;
      if (stepNumber >= block.startStep && stepNumber < blockEnd) {
        
        // Check track status
        const track = tracks.find(t => t.id === block.trackId);
        if (!track || track.muted) return;

        // Check for solo logic (if any track is soloed, only play soloed tracks)
        const isAnySolo = tracks.some(t => t.solo);
        if (isAnySolo && !track.solo) return;

        // Get sample data
        const sample = MOCK_SAMPLES.find(s => s.id === block.sampleId);
        if (sample) {
          // Calculate local step within the loop/pattern
          const localStep = stepNumber - block.startStep;
          playPatternStep(sample.patternId, sample.type, localStep, time, track.volume);
        }
      }
    });
  };

  const nextNote = () => {
    const secondsPerBeat = 60.0 / bpm;
    // We are using 16th notes (4 steps per beat)
    const secondsPerStep = secondsPerBeat / 4; 
    
    nextNoteTimeRef.current += secondsPerStep;
    
    currentStepRef.current++;
    if (currentStepRef.current >= TOTAL_STEPS) {
      currentStepRef.current = 0;
    }
  };

  const scheduler = useCallback(() => {
    // While there are notes that will need to play before the next interval, 
    // schedule them and advance the pointer.
    while (nextNoteTimeRef.current < (audioCtxRef.current?.currentTime || 0) + 0.1) {
      scheduleNote(currentStepRef.current, nextNoteTimeRef.current);
      nextNote();
    }
    timerIDRef.current = window.setTimeout(scheduler, 25);
  }, [bpm, blocks, tracks]); // Dependencies needed to access latest state in closure

  // Effect to handle Play/Stop toggling
  useEffect(() => {
    if (isPlaying) {
      if (!audioCtxRef.current) {
        audioCtxRef.current = initAudio();
      }
      
      // Initialize time if starting fresh
      if (!isPlayingRef.current) {
        currentStepRef.current = 0;
        nextNoteTimeRef.current = audioCtxRef.current.currentTime + 0.05;
        isPlayingRef.current = true;
      }
      
      scheduler();
    } else {
      if (timerIDRef.current) {
        window.clearTimeout(timerIDRef.current);
      }
      isPlayingRef.current = false;
    }

    return () => {
      if (timerIDRef.current) window.clearTimeout(timerIDRef.current);
    };
  }, [isPlaying, scheduler]);

  // --- INTERACTION HANDLERS ---

  const handleTogglePlay = () => {
    if (!audioEnabled) {
      const ctx = initAudio();
      audioCtxRef.current = ctx;
      setAudioEnabled(true);
    }
    setIsPlaying(!isPlaying);
  };

  const handleStop = () => {
    setIsPlaying(false);
    setCurrentStep(0);
    currentStepRef.current = 0;
  };

  const handleTrackMute = (id: number) => {
    setTracks(prev => prev.map(t => t.id === id ? { ...t, muted: !t.muted } : t));
  };

  const handleTrackSolo = (id: number) => {
    setTracks(prev => prev.map(t => t.id === id ? { ...t, solo: !t.solo } : t));
  };

  const handleGridClick = (trackId: number, stepIndex: number) => {
    if (!selectedSample) return;

    // Snap step to grid (e.g., start of a bar or 4-step block)
    // For simplicity, let's snap to 4-step intervals (beat) or just raw steps?
    // Let's snap to nearest 16 steps (1 bar) for the "Loop" feel of eJay
    const snapTo = STEPS_PER_BAR; 
    const snappedStart = Math.floor(stepIndex / snapTo) * snapTo;

    // Check if occupied
    const existingBlock = blocks.find(b => 
      b.trackId === trackId && 
      b.startStep === snappedStart
    );

    if (existingBlock) {
      // Maybe replace? or ignore? Let's replace.
      const newBlocks = blocks.filter(b => b.id !== existingBlock.id);
      setBlocks([
        ...newBlocks,
        {
          id: Date.now().toString(),
          trackId,
          sampleId: selectedSample.id,
          startStep: snappedStart,
          length: STEPS_PER_BAR
        }
      ]);
    } else {
      setBlocks([
        ...blocks,
        {
          id: Date.now().toString(),
          trackId,
          sampleId: selectedSample.id,
          startStep: snappedStart,
          length: STEPS_PER_BAR
        }
      ]);
    }
  };

  const handleRemoveBlock = (blockId: string) => {
    setBlocks(prev => prev.filter(b => b.id !== blockId));
  };

  const handleClear = () => {
    setBlocks([]);
    handleStop();
  };

  // --- RENDER ---

  if (!audioEnabled) {
    return (
      <div className="h-screen w-screen bg-gray-900 flex items-center justify-center flex-col gap-6 text-white relative overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-20 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-500 via-purple-900 to-black"></div>
        <div className="z-10 text-center animate-in fade-in zoom-in duration-500">
           <h1 className="text-6xl font-black italic bg-clip-text text-transparent bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 transform -skew-x-12 mb-4 drop-shadow-[0_0_15px_rgba(234,88,12,0.5)]">
            DANCE MACHINE
          </h1>
          <p className="text-gray-400 mb-8 max-w-md mx-auto text-lg">
            Browser-based tracker sequencer. <br/>
            Select a sample, paint it on the grid, and create your hit.
          </p>
          <button 
            onClick={() => {
              initAudio();
              setAudioEnabled(true);
            }}
            className="group relative px-8 py-4 bg-orange-600 rounded-full font-bold text-xl hover:bg-orange-500 transition-all shadow-[0_0_20px_rgba(234,88,12,0.5)] hover:shadow-[0_0_40px_rgba(234,88,12,0.8)] hover:scale-105 active:scale-95"
          >
            <span className="relative z-10 flex items-center gap-2">
              <Headphones /> ENTER STUDIO
            </span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen bg-[#1a1a1a] flex flex-col text-white overflow-hidden font-sans select-none">
      
      {/* Top Controls */}
      <Controls 
        isPlaying={isPlaying} 
        bpm={bpm} 
        currentStep={currentStep}
        onTogglePlay={handleTogglePlay}
        onStop={handleStop}
        onBpmChange={setBpm}
        onClear={handleClear}
      />

      <div className="flex flex-1 overflow-hidden">
        
        {/* Left Library Sidebar */}
        <div className="w-64 bg-[#121212] border-r border-gray-700 flex flex-col z-10 shadow-xl">
          <div className="p-3 bg-[#1e1e1e] border-b border-gray-700 font-bold text-gray-400 flex items-center gap-2">
            <Sliders size={16} /> SOUND LIBRARY
          </div>
          <div className="flex-1 overflow-y-auto p-3 custom-scrollbar">
            {/* Group by type */}
            {[InstrumentType.DRUMS, InstrumentType.BASS, InstrumentType.LEAD].map(type => (
              <div key={type} className="mb-6">
                <h3 className="text-xs font-black text-gray-500 mb-2 uppercase tracking-widest pl-1 border-l-2 border-gray-700">{type} LOOPS</h3>
                {MOCK_SAMPLES.filter(s => s.type === type).map(sample => (
                  <LibraryItem 
                    key={sample.id} 
                    sample={sample} 
                    isSelected={selectedSample?.id === sample.id}
                    onClick={setSelectedSample}
                  />
                ))}
              </div>
            ))}
          </div>
          {/* Help Text */}
          <div className="p-3 text-[10px] text-gray-500 bg-[#0a0a0a] border-t border-gray-800">
            <p>1. Select a loop from above</p>
            <p>2. Click on the grid to place it</p>
            <p>3. Press Play</p>
          </div>
        </div>

        {/* Sequencer Area */}
        <div className="flex-1 flex flex-col bg-[#222] relative overflow-hidden">
          
          {/* Timeline Ruler */}
          <div className="h-8 bg-[#181818] border-b border-gray-700 flex ml-[160px] relative overflow-hidden">
             {/* Render Bar Numbers */}
             <div 
                className="absolute top-0 bottom-0 flex"
                style={{ transform: `translateX(0px)` }} // Could add horizontal scroll here
             >
                {[...Array(TOTAL_BARS)].map((_, i) => (
                  <div 
                    key={i} 
                    className="border-l border-gray-600 text-[10px] font-mono text-gray-500 pl-1 pt-1"
                    style={{ width: `${STEPS_PER_BAR * stepWidth}px` }}
                  >
                    BAR {i + 1}
                  </div>
                ))}
             </div>
          </div>

          {/* Tracks Scroll Area */}
          <div className="flex-1 overflow-auto relative custom-scrollbar bg-[#111]">
            <div className="min-w-max pb-10">
              
              {/* Playhead Overlay */}
              <div 
                className="absolute top-0 bottom-0 w-[2px] bg-red-500 z-30 pointer-events-none shadow-[0_0_10px_rgba(239,68,68,0.8)] transition-transform duration-75"
                style={{ 
                  left: `${160 + (currentStep * stepWidth)}px`,
                  willChange: 'left'
                }}
              />

              {tracks.map((track) => (
                <div key={track.id} className="flex h-16 border-b border-gray-800 hover:bg-white/5 transition-colors group">
                  
                  {/* Track Header */}
                  <div className="w-[160px] flex-shrink-0 bg-[#1a1a1a] border-r border-gray-700 p-2 flex flex-col justify-center relative z-20 shadow-lg">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-gray-300">TRACK {track.id + 1}</span>
                      <span className={`text-[9px] px-1 rounded ${track.type === 'DRUMS' ? 'bg-cyan-900 text-cyan-200' : 'bg-purple-900 text-purple-200'}`}>
                        {track.type}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button 
                        onClick={() => handleTrackMute(track.id)}
                        className={`w-6 h-6 rounded flex items-center justify-center text-[9px] font-bold border ${track.muted ? 'bg-red-500 border-red-400 text-white' : 'bg-gray-800 border-gray-600 text-gray-400 hover:bg-gray-700'}`}
                      >
                        M
                      </button>
                      <button 
                        onClick={() => handleTrackSolo(track.id)}
                        className={`w-6 h-6 rounded flex items-center justify-center text-[9px] font-bold border ${track.solo ? 'bg-yellow-500 border-yellow-400 text-black' : 'bg-gray-800 border-gray-600 text-gray-400 hover:bg-gray-700'}`}
                      >
                        S
                      </button>
                      <Volume2 size={12} className="text-gray-600 ml-1" />
                      <div className="h-1 flex-1 bg-gray-800 rounded overflow-hidden">
                        <div className="h-full bg-green-500" style={{ width: `${track.volume * 100}%` }} />
                      </div>
                    </div>
                  </div>

                  {/* Track Grid */}
                  <div className="relative flex-1 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHBhdGggZD0iTTEgMGgwdjIwSDB6IiBmaWxsPSIjMzMzIiBmaWxsLW9wYWNpdHk9IjAuMSIvPjwvc3ZnPg==')]">
                    {/* Grid Click Layer */}
                    <div 
                      className="absolute inset-0 z-0 cursor-crosshair"
                      onClick={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        const x = e.clientX - rect.left;
                        const clickedStep = Math.floor(x / stepWidth);
                        handleGridClick(track.id, clickedStep);
                      }}
                    />
                    
                    {/* Render Blocks */}
                    {blocks.filter(b => b.trackId === track.id).map(block => (
                      <TrackBlock
                        key={block.id}
                        block={block}
                        stepWidth={stepWidth}
                        sample={MOCK_SAMPLES.find(s => s.id === block.sampleId)}
                        onRemove={handleRemoveBlock}
                      />
                    ))}
                  </div>

                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default App;
