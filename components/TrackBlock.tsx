import React from 'react';
import { BlockInstance, SoundSample } from '../types';
import { X } from 'lucide-react';

interface TrackBlockProps {
  block: BlockInstance;
  sample: SoundSample | undefined;
  stepWidth: number;
  onRemove: (id: string) => void;
}

const TrackBlock: React.FC<TrackBlockProps> = ({ block, sample, stepWidth, onRemove }) => {
  if (!sample) return null;

  return (
    <div
      className="absolute top-[2px] bottom-[2px] rounded-sm overflow-hidden group shadow-lg flex items-center justify-center"
      style={{
        left: `${block.startStep * stepWidth}px`,
        width: `${block.length * stepWidth}px`,
        backgroundColor: sample.color,
        backgroundImage: 'linear-gradient(180deg, rgba(255,255,255,0.2) 0%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.1) 100%)',
        border: '1px solid rgba(255,255,255,0.3)'
      }}
    >
      <span className="text-[10px] font-black text-black/70 uppercase tracking-widest truncate px-2 pointer-events-none select-none">
        {sample.name}
      </span>
      
      {/* Glossy effect */}
      <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/30 to-transparent pointer-events-none" />

      {/* Remove Button */}
      <button 
        onClick={(e) => {
          e.stopPropagation();
          onRemove(block.id);
        }}
        className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 bg-black/50 hover:bg-black text-white rounded-full p-[1px] transition-opacity"
      >
        <X size={10} />
      </button>

      {/* Waveform graphic (fake) */}
      <div className="absolute bottom-1 left-0 right-0 h-4 px-1 flex items-end justify-between opacity-30 pointer-events-none">
        {[...Array(16)].map((_, i) => (
          <div key={i} className="w-[4%] bg-black" style={{ height: `${20 + Math.random() * 80}%` }} />
        ))}
      </div>
    </div>
  );
};

export default TrackBlock;
