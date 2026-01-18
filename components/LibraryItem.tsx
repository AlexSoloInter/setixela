import React from 'react';
import { SoundSample, InstrumentType } from '../types';
import { Music, Zap, Hexagon, Circle } from 'lucide-react';

interface LibraryItemProps {
  sample: SoundSample;
  onClick: (sample: SoundSample) => void;
  isSelected: boolean;
}

const getIcon = (type: InstrumentType) => {
  switch (type) {
    case InstrumentType.DRUMS: return <Circle className="w-4 h-4" />;
    case InstrumentType.BASS: return <Hexagon className="w-4 h-4" />;
    case InstrumentType.LEAD: return <Music className="w-4 h-4" />;
    default: return <Zap className="w-4 h-4" />;
  }
};

const LibraryItem: React.FC<LibraryItemProps> = ({ sample, onClick, isSelected }) => {
  return (
    <div 
      onClick={() => onClick(sample)}
      className={`
        relative group cursor-pointer p-2 mb-2 rounded-md border-l-4 transition-all duration-200 select-none
        hover:brightness-110 active:scale-95 flex items-center gap-2
        ${isSelected ? 'bg-white/20 translate-x-1' : 'bg-black/40'}
      `}
      style={{ 
        borderColor: sample.color,
        boxShadow: isSelected ? `0 0 10px ${sample.color}40` : 'none'
      }}
    >
      <div style={{ color: sample.color }}>
        {getIcon(sample.type)}
      </div>
      <div className="flex flex-col">
        <span className="text-white font-bold text-xs uppercase tracking-wider">{sample.name}</span>
        <span className="text-gray-400 text-[10px]">{sample.type} LOOP 128BPM</span>
      </div>
      
      {/* Visualizer graphic stub */}
      <div className="ml-auto w-8 h-4 flex items-end gap-[1px] opacity-50">
         {[...Array(5)].map((_, i) => (
             <div key={i} className="w-1 bg-current" style={{ height: `${Math.random() * 100}%`, backgroundColor: sample.color }} />
         ))}
      </div>
    </div>
  );
};

export default LibraryItem;
