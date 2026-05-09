import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X, ChevronRight } from 'lucide-react';
import Card from '../ui/Card';
import Button from '../ui/Button';

const QuestionCard = ({
  question,
  questionNumber,
  totalQuestions,
  selectedAnswer,
  onSelectAnswer,
  showFeedback,
  onNext,
  isLastQuestion,
}) => {
  if (!question) return null;

  const getOptionClass = (option) => {
    const isSelected = selectedAnswer === option.letter;
    const isCorrect = question.correctAnswer === option.letter;
    
    if (showFeedback) {
      if (isCorrect) {
        return 'border-green-500 bg-green-500/20 text-green-400';
      }
      if (isSelected && !isCorrect) {
        return 'border-red-500 bg-red-500/20 text-red-400';
      }
    }
    
    if (isSelected) {
      return 'border-purple-500 bg-purple-500/20 text-purple-400';
    }
    
    return 'border-white/10 hover:border-purple-500/50 hover:bg-purple-500/10 text-gray-300';
  };

  const getOptionIcon = (option) => {
    if (!showFeedback) return null;
    
    const isCorrect = question.correctAnswer === option.letter;
    const isSelected = selectedAnswer === option.letter;
    
    if (isCorrect) {
      return <Check className="w-5 h-5 text-green-400" />;
    }
    if (isSelected && !isCorrect) {
      return <X className="w-5 h-5 text-red-400" />;
    }
    return null;
  };

  return (
    <Card variant="glass" className="overflow-hidden">
      {/* Question Header */}
      <div className="p-6 border-b border-white/10">
        <div className="flex items-center justify-between mb-4">
          <span className="px-3 py-1 text-sm font-medium bg-purple-500/20 text-purple-400 rounded-full">
            Question {questionNumber} of {totalQuestions}
          </span>
          {showFeedback && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className={`px-3 py-1 text-sm font-medium rounded-full ${
                selectedAnswer === question.correctAnswer
                  ? 'bg-green-500/20 text-green-400'
                  : 'bg-red-500/20 text-red-400'
              }`}
            >
              {selectedAnswer === question.correctAnswer ? 'Correct!' : 'Incorrect'}
            </motion.span>
          )}
        </div>
        
        <motion.h2
          className="text-xl font-semibold text-white leading-relaxed"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          key={question.id}
        >
          {question.question}
        </motion.h2>
      </div>
      
      {/* Options */}
      <div className="p-6 space-y-3">
        <AnimatePresence mode="wait">
          {question.options.map((option, index) => (
            <motion.button
              key={`${question.id}-${option.letter}`}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              onClick={() => !showFeedback && onSelectAnswer(option.letter)}
              disabled={showFeedback}
              className={`
                w-full p-4 rounded-xl border-2 text-left
                transition-all duration-200
                flex items-center justify-between
                ${getOptionClass(option)}
                ${showFeedback ? 'cursor-default' : 'cursor-pointer'}
              `}
            >
              <div className="flex items-center gap-4">
                <span className={`
                  w-8 h-8 rounded-full flex items-center justify-center
                  font-semibold text-sm
                  ${selectedAnswer === option.letter ? 'bg-purple-500 text-white' : 'bg-white/10 text-gray-400'}
                `}>
                  {option.letter.toUpperCase()}
                </span>
                <span className="text-base">{option.text}</span>
              </div>
              {getOptionIcon(option)}
            </motion.button>
          ))}
        </AnimatePresence>
      </div>
      
      {/* Explanation */}
      <AnimatePresence>
        {showFeedback && question.explanation && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="px-6 pb-4"
          >
            <div className="p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-xl">
              <p className="text-sm text-indigo-300 font-medium mb-1">Explanation:</p>
              <p className="text-sm text-gray-300">{question.explanation}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Actions */}
      <div className="p-6 border-t border-white/10 flex justify-end">
        {showFeedback && (
          <Button
            onClick={onNext}
            icon={ChevronRight}
            iconPosition="right"
          >
            {isLastQuestion ? 'View Results' : 'Next Question'}
          </Button>
        )}
      </div>
    </Card>
  );
};

export default QuestionCard;
