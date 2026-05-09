import React from 'react';
import { motion } from 'framer-motion';
import { Clock, Pause, Play } from 'lucide-react';
import { formatTime } from '../../utils/helpers';

const Timer = ({
  time,
  isRunning,
  onToggle,
  showControls = false,
  variant = 'default',
}) => {
  const getTimerColor = () => {
    if (variant === 'countdown') {
      if (time <= 10) return 'text-red-400';
      if (time <= 30) return 'text-yellow-400';
    }
    return 'text-white';
  };

  return (
    <div className="flex items-center gap-2">
      <motion.div
        animate={variant === 'countdown' && time <= 10 ? { scale: [1, 1.1, 1] } : {}}
        transition={{ repeat: Infinity, duration: 1 }}
        className={`
          flex items-center gap-2 px-4 py-2 rounded-xl
          ${variant === 'countdown' && time <= 10 ? 'bg-red-500/20' : 'bg-white/10'}
        `}
      >
        <Clock className={`w-5 h-5 ${getTimerColor()}`} />
        <span className={`font-mono text-lg font-semibold ${getTimerColor()}`}>
          {formatTime(time)}
        </span>
      </motion.div>
      
      {showControls && (
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={onToggle}
          className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
        >
          {isRunning ? (
            <Pause className="w-5 h-5 text-white" />
          ) : (
            <Play className="w-5 h-5 text-white" />
          )}
        </motion.button>
      )}
    </div>
  );
};

export const MiniTimer = ({ time, variant = 'default' }) => {
  const getColor = () => {
    if (variant === 'countdown') {
      if (time <= 10) return 'bg-red-500';
      if (time <= 30) return 'bg-yellow-500';
    }
    return 'bg-purple-500';
  };

  return (
    <div className="flex items-center gap-2">
      <div className={`w-2 h-2 rounded-full ${getColor()} animate-pulse`} />
      <span className="font-mono text-sm text-gray-400">{formatTime(time)}</span>
    </div>
  );
};

export default Timer;
