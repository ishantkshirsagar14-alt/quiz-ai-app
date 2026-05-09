import React from 'react';
import { motion } from 'framer-motion';
import { Check, X, HelpCircle } from 'lucide-react';

const ResultSummary = ({ questions, userAnswers }) => {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-white mb-4">Question Summary</h3>
      
      {questions.map((question, index) => {
        const userAnswer = userAnswers[question.id];
        const isCorrect = userAnswer?.isCorrect;
        const userSelectedLetter = userAnswer?.answer;
        
        return (
          <motion.div
            key={question.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`
              p-4 rounded-xl border
              ${isCorrect ? 'bg-green-500/10 border-green-500/30' : 'bg-red-500/10 border-red-500/30'}
            `}
          >
            {/* Question Header */}
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className={`
                  w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium
                  ${isCorrect ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}
                `}>
                  {index + 1}
                </span>
                {isCorrect ? (
                  <Check className="w-5 h-5 text-green-400" />
                ) : (
                  <X className="w-5 h-5 text-red-400" />
                )}
              </div>
              <span className={`
                px-2 py-1 text-xs rounded-full
                ${isCorrect ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}
              `}>
                {isCorrect ? 'Correct' : 'Wrong'}
              </span>
            </div>
            
            {/* Question Text */}
            <p className="text-white mb-3 line-clamp-2">{question.question}</p>
            
            {/* Answers */}
            <div className="space-y-2 text-sm">
              {!isCorrect && userSelectedLetter && (
                <div className="flex items-center gap-2">
                  <X className="w-4 h-4 text-red-400" />
                  <span className="text-gray-400">Your answer:</span>
                  <span className="text-red-400">
                    {userSelectedLetter.toUpperCase()}. {question.options.find(o => o.letter === userSelectedLetter)?.text}
                  </span>
                </div>
              )}
              
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-green-400" />
                <span className="text-gray-400">Correct answer:</span>
                <span className="text-green-400">
                  {question.correctAnswer?.toUpperCase()}. {question.options.find(o => o.letter === question.correctAnswer)?.text}
                </span>
              </div>
              
              {question.explanation && (
                <div className="mt-2 p-2 bg-white/5 rounded-lg flex items-start gap-2">
                  <HelpCircle className="w-4 h-4 text-indigo-400 flex-shrink-0 mt-0.5" />
                  <p className="text-gray-400 text-xs">{question.explanation}</p>
                </div>
              )}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};

export default ResultSummary;
