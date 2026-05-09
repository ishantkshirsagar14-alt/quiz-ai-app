import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCw, ChevronLeft, ChevronRight, Check, X } from 'lucide-react';

const Flashcard = ({
  question,
  currentIndex,
  totalCards,
  onNext,
  onPrev,
}) => {
  const [isFlipped, setIsFlipped] = useState(false);

  if (!question) return null;

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  const handleNext = () => {
    setIsFlipped(false);
    onNext();
  };

  const handlePrev = () => {
    setIsFlipped(false);
    onPrev();
  };

  const correctOption = question.options.find(o => o.letter === question.correctAnswer);

  return (
    <div className="flex flex-col items-center">
      {/* Card Counter */}
      <div className="mb-4 text-sm text-gray-400">
        Card {currentIndex + 1} of {totalCards}
      </div>

      {/* Flashcard */}
      <div
        className="w-full max-w-lg h-80 perspective-1000 cursor-pointer"
        onClick={handleFlip}
      >
        <motion.div
          className="relative w-full h-full"
          initial={false}
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.6, type: 'spring', stiffness: 200, damping: 30 }}
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* Front - Question */}
          <div
            className={`
              absolute inset-0 rounded-2xl p-8
              bg-gradient-to-br from-purple-900/80 to-indigo-900/80
              backdrop-blur-xl border border-white/20
              flex flex-col items-center justify-center
              backface-hidden
            `}
          >
            <div className="absolute top-4 left-4 px-3 py-1 bg-white/10 rounded-full text-xs text-white/70">
              Question
            </div>
            
            <div className="text-center">
              <p className="text-xl text-white leading-relaxed">
                {question.question}
              </p>
              
              <div className="mt-6 space-y-2">
                {question.options.map((option) => (
                  <div
                    key={option.letter}
                    className={`
                      px-4 py-2 rounded-lg text-left text-sm
                      ${option.letter === question.correctAnswer
                        ? 'bg-white/10 text-white/80'
                        : 'text-white/50'
                      }
                    `}
                  >
                    <span className="font-medium">{option.letter.toUpperCase()}.</span> {option.text}
                  </div>
                ))}
              </div>
            </div>
            
            <div className="absolute bottom-4 text-white/50 text-sm flex items-center gap-2">
              <RotateCw className="w-4 h-4" />
              Tap to reveal answer
            </div>
          </div>

          {/* Back - Answer */}
          <div
            className={`
              absolute inset-0 rounded-2xl p-8
              bg-gradient-to-br from-green-900/80 to-emerald-900/80
              backdrop-blur-xl border border-green-500/30
              flex flex-col items-center justify-center
              backface-hidden
            `}
            style={{ transform: 'rotateY(180deg)' }}
          >
            <div className="absolute top-4 left-4 px-3 py-1 bg-green-500/20 rounded-full text-xs text-green-400">
              Answer
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mb-4 mx-auto">
                <Check className="w-8 h-8 text-green-400" />
              </div>
              
              <p className="text-3xl font-bold text-green-400 mb-2">
                {question.correctAnswer?.toUpperCase()}
              </p>
              
              {correctOption && (
                <p className="text-lg text-white">
                  {correctOption.text}
                </p>
              )}
              
              {question.explanation && (
                <div className="mt-6 p-4 bg-white/10 rounded-xl text-left">
                  <p className="text-sm text-white/70">
                    <span className="font-medium text-white">Explanation:</span> {question.explanation}
                  </p>
                </div>
              )}
            </div>
            
            <div className="absolute bottom-4 text-white/50 text-sm flex items-center gap-2">
              <RotateCw className="w-4 h-4" />
              Tap to see question
            </div>
          </div>
        </motion.div>
      </div>

      {/* Navigation */}
      <div className="mt-6 flex items-center gap-4">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={handlePrev}
          disabled={currentIndex === 0}
          className={`
            p-3 rounded-xl transition-colors
            ${currentIndex === 0
              ? 'bg-white/5 text-gray-600 cursor-not-allowed'
              : 'bg-white/10 text-white hover:bg-white/20'
            }
          `}
        >
          <ChevronLeft className="w-6 h-6" />
        </motion.button>
        
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={handleFlip}
          className="p-3 rounded-xl bg-purple-500 text-white hover:bg-purple-600 transition-colors"
        >
          <RotateCw className="w-6 h-6" />
        </motion.button>
        
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={handleNext}
          disabled={currentIndex === totalCards - 1}
          className={`
            p-3 rounded-xl transition-colors
            ${currentIndex === totalCards - 1
              ? 'bg-white/5 text-gray-600 cursor-not-allowed'
              : 'bg-white/10 text-white hover:bg-white/20'
            }
          `}
        >
          <ChevronRight className="w-6 h-6" />
        </motion.button>
      </div>
    </div>
  );
};

export default Flashcard;
