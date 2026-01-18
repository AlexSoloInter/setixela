import React from 'react';
import { Play, Square, FastForward, Rewind, Volume2, Save, Trash2, FolderOpen } from 'lucide-react';

interface ControlsProps {
  isPlaying: boolean;
  bpm: number;
  currentStep: number;
  onTogglePlay: () => void;
  onStop: () => void;
  onBpmChange: (bpm: number) => void;
  onClear: () => void;
}

const Controls: React.FC<ControlsProps> = ({ 
  isPlaying, 
  bpm, 
  currentStep, 
  onTogglePlay, 
  onStop, 
  onBpmChange,
  onClear 
}) => {
  return (
    <div className="h-20 bg-gradient-to-b from-gray-800 to-gray-900 border-t border-gray-700 flex items-center px-6 gap-6 shadow-2xl relative z-20">
      
      {/* Branding */}
      <div className="mr-8">
        <h1 className="text-2xl font-black italic bg-clip-text text-transparent bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 transform -skew-x-12 drop-shadow-sm">
          DANCE MACHINE
        </h1>
        <div className="text-xs text-gray-500 font-mono tracking-widest text-right">PRO EDITION v1.0</div>
      </div>

      {/* Transport */}
      <div className="flex items-center gap-2 bg-black/40 p-2 rounded-lg border border-gray-700 shadow-inner">
        <button className="p-2 text-gray-400 hover:text-white hover:scale-110 transition-all">
          <Rewind size={20} />
        </button>
        
        <button 
          onClick={onTogglePlay}
          className={`
            w-12 h-12 flex items-center justify-center rounded-full border-2 shadow-[0_0_15px_rgba(0,0,0,0.5)] transition-all
            ${isPlaying 
              ? 'bg-green-500 border-green-400 text-green-900 shadow-[0_0_20px_rgba(34,197,94,0.6)]' 
              : 'bg-gray-700 border-gray-600 text-gray-300 hover:bg-gray-600'}
          `}
        >
          {isPlaying ? <Square fill="currentColor" size={20} /> : <Play fill="currentColor" className="ml-1" size={24} />}
        </button>

        <button 
          onClick={onStop}
          className="p-2 text-gray-400 hover:text-white hover:scale-110 transition-all"
        >
           <Square size={16} />
        </button>

        <button className="p-2 text-gray-400 hover:text-white hover:scale-110 transition-all">
          <FastForward size={20} />
        </button>
      </div>

      {/* LCD Display */}
      <div className="bg-[#0f1410] border-4 border-gray-600 rounded-md p-2 flex gap-4 items-center shadow-inner relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-transparent to-green-900/20 pointer-events-none" />
        
        <div className="flex flex-col items-center w-16">
          <label className="text-[9px] text-green-700 font-bold">BPM</label>
          <input 
            type="number" 
            value={bpm}
            onChange={(e) => onBpmChange(parseInt(e.target.value))}
            className="w-full bg-transparent text-green-400 font-mono text-2xl font-bold text-center outline-none"
          />
        </div>

        <div className="w-[1px] h-8 bg-gray-700" />

        <div className="flex flex-col items-center w-24">
          <label className="text-[9px] text-green-700 font-bold">POSITION</label>
          <div className="text-green-400 font-mono text-2xl font-bold">
            {Math.floor(currentStep / 16) + 1}:{((currentStep % 16) + 1).toString().padStart(2, '0')}
          </div>
        </div>
      </div>

      <div className="w-[1px] h-10 bg-gray-700 mx-2" />

      {/* Utilities */}
      <div className="flex gap-2">
        <button 
          onClick={onClear}
          className="flex flex-col items-center justify-center w-12 h-12 bg-red-900/30 border border-red-900/50 rounded hover:bg-red-900/50 group transition-all"
          title="Clear All"
        >
          <Trash2 size={16} className="text-red-400 group-hover:text-red-200" />
          <span className="text-[9px] text-red-500 mt-1">CLR</span>
        </button>
        <button className="flex flex-col items-center justify-center w-12 h-12 bg-blue-900/30 border border-blue-900/50 rounded hover:bg-blue-900/50 group transition-all">
          <Save size={16} className="text-blue-400 group-hover:text-blue-200" />
          <span className="text-[9px] text-blue-500 mt-1">SAVE</span>
        </button>
      </div>

       <div className="ml-auto flex items-center gap-2">
          <Volume2 className="text-gray-500" />
          <input type="range" className="w-24 accent-orange-500 h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer" />
       </div>
    </div>
  );
};

export default Controls;
