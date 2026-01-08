
import React from 'react';
import { LetterInfo } from '../types';

interface LetterCardProps {
  info: LetterInfo;
  isSelected: boolean;
  onSelect: (letter: string) => void;
}

const LetterCard: React.FC<LetterCardProps> = ({ info, isSelected, onSelect }) => {
  return (
    <button
      onClick={() => onSelect(info.letter)}
      className={`
        flex-shrink-0 w-20 h-20 md:w-24 md:h-24 rounded-2xl flex items-center justify-center 
        text-4xl md:text-5xl font-fredoka font-bold text-white transition-all transform
        ${info.color} 
        ${isSelected ? 'ring-8 ring-white scale-110 z-10 shadow-2xl' : 'opacity-80 hover:opacity-100 hover:scale-105'}
      `}
    >
      {info.letter}
    </button>
  );
};

export default LetterCard;
