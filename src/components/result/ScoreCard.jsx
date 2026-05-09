import React from 'react';
import { motion } from 'framer-motion';
import { CircularProgress } from '../ui/ProgressBar';
import { getPerformanceMessage, calculatePercentage } from '../../utils/helpers';

const ScoreCard = ({ score, total, timeSpent }) => {
  const percentage = calculatePercentage(score, total);
  const performance = getPerformanceMessage(percentage);
  
  const getVariant = () => {
    if (percentage >= 80) return 'success';
    if (percentage >= 60) return 'warning';
    return 'danger';
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="text-center"
    >
      {/* Circular Progress */}
      <div className="mb-6">
        <CircularProgress
          value={score}
          max={total}
          size={160}
          strokeWidth={12}
          variant={getVariant()}
        />
      </div>
      
      {/* Score Text */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <h2 className="text-4xl font-bold text-white mb-2">
          {score} / {total}
        </h2>
        <p className="text-lg text-gray-400 mb-4">Questions Correct</p>
      </motion.div>
      
      {/* Performance Message */}
      <motion.div
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.5, type: 'spring' }}
        className="inline-block"
      >
        <p className="text-2xl mb-2">{performance.emoji}</p>
        <p className="text-xl font-semibold text-white">{performance.message}</p>
      </motion.div>
      
      {/* Stats */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
        className="mt-6 grid grid-cols-3 gap-4"
      >
        <div className="bg-white/5 rounded-xl p-4">
          <p className="text-2xl font-bold text-green-400">{score}</p>
          <p className="text-xs text-gray-500">Correct</p>
        </div>
        <div className="bg-white/5 rounded-xl p-4">
          <p className="text-2xl font-bold text-red-400">{total - score}</p>
          <p className="text-xs text-gray-500">Wrong</p>
        </div>
        <div className="bg-white/5 rounded-xl p-4">
          <p className="text-2xl font-bold text-purple-400">{percentage}%</p>
          <p className="text-xs text-gray-500">Score</p>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default ScoreCard;
