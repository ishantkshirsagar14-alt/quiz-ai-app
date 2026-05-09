import React from 'react';
import { motion } from 'framer-motion';
import { Check, X } from 'lucide-react';

const OptionButton = ({
  option,
  isSelected,
  isCorrect,
  showFeedback,
  onClick,
  disabled = false,
}) => {
  const getStyles = () => {
    if (showFeedback) {
      if (isCorrect) {
        return 'border-green-500 bg-green-500/20 hover:bg-green-500/20';
      }
      if (isSelected && !isCorrect) {
        return 'border-red-500 bg-red-500/20 hover:bg-red-500/20';
      }
      return 'border-white/10 opacity-50';
    }
    
    if (isSelected) {
      return 'border-purple-500 bg-purple-500/20';
    }
    
    return 'border-white/10 hover:border-purple-500/50 hover:bg-purple-500/10';
  };

  const getTextColor = () => {
    if (showFeedback) {
      if (isCorrect) return 'text-green-400';
      if (isSelected && !isCorrect) return 'text-red-400';
    }
    if (isSelected) return 'text-purple-400';
    return 'text-gray-300';
  };

  return (
    <motion.button
      whileHover={!disabled && !showFeedback ? { scale: 1.01 } : {}}
      whileTap={!disabled && !showFeedback ? { scale: 0.99 } : {}}
      onClick={onClick}
      disabled={disabled || showFeedback}
      className={`
        w-full p-4 rounded-xl border-2
        transition-all duration-200
        flex items-center justify-between
        ${getStyles()}
        ${disabled || showFeedback ? 'cursor-default' : 'cursor-pointer'}
      `}
    >
      <div className="flex items-center gap-4">
        <span className={`
          w-10 h-10 rounded-full flex items-center justify-center
          font-semibold transition-colors
          ${isSelected ? 'bg-purple-500 text-white' : 'bg-white/10 text-gray-400'}
        `}>
          {option.letter.toUpperCase()}
        </span>
        <span className={`text-left ${getTextColor()}`}>
          {option.text}
        </span>
      </div>
      
      {showFeedback && (
        <div className="flex-shrink-0">
          {isCorrect ? (
            <Check className="w-6 h-6 text-green-400" />
          ) : isSelected ? (
            <X className="w-6 h-6 text-red-400" />
          ) : null}
        </div>
      )}
    </motion.button>
  );
};

export default OptionButton;
