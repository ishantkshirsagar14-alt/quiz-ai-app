import React from 'react';
import { motion } from 'framer-motion';
import { Check, X, Circle } from 'lucide-react';

const QuizNavigator = ({
  questions,
  currentIndex,
  userAnswers,
  onNavigate,
}) => {
  const getStatusForQuestion = (index, question) => {
    const answer = userAnswers[question.id];
    if (!answer) {
      return index === currentIndex ? 'current' : 'unanswered';
    }
    return answer.isCorrect ? 'correct' : 'wrong';
  };

  const getStyles = (status) => {
    switch (status) {
      case 'current':
        return 'bg-purple-500 text-white scale-110 shadow-lg shadow-purple-500/50';
      case 'correct':
        return 'bg-green-500/20 text-green-400 border border-green-500';
      case 'wrong':
        return 'bg-red-500/20 text-red-400 border border-red-500';
      default:
        return 'bg-white/10 text-gray-400 hover:bg-white/20';
    }
  };

  const getIcon = (status) => {
    switch (status) {
      case 'correct':
        return <Check className="w-3 h-3" />;
      case 'wrong':
        return <X className="w-3 h-3" />;
      default:
        return null;
    }
  };

  return (
    <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-4">
      <h3 className="text-sm font-medium text-gray-400 mb-3">Question Navigator</h3>
      
      <div className="flex flex-wrap gap-2">
        {questions.map((question, index) => {
          const status = getStatusForQuestion(index, question);
          
          return (
            <motion.button
              key={question.id}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onNavigate(index)}
              className={`
                w-10 h-10 rounded-lg flex items-center justify-center
                font-medium text-sm transition-all
                ${getStyles(status)}
              `}
            >
              {getIcon(status) || index + 1}
            </motion.button>
          );
        })}
      </div>
      
      {/* Legend */}
      <div className="mt-4 flex flex-wrap gap-3 text-xs text-gray-500">
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded bg-purple-500" />
          <span>Current</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded bg-green-500/20 border border-green-500" />
          <span>Correct</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded bg-red-500/20 border border-red-500" />
          <span>Wrong</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded bg-white/10" />
          <span>Unanswered</span>
        </div>
      </div>
    </div>
  );
};

export default QuizNavigator;
