import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Shuffle, Home } from 'lucide-react';
import Flashcard from '../components/flashcards/Flashcard';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import ProgressBar from '../components/ui/ProgressBar';
import { useQuiz } from '../context/QuizContext';
import { shuffleArray } from '../utils/helpers';

const Flashcards = () => {
  const navigate = useNavigate();
  const { questions } = useQuiz();
  
  const [currentIndex, setCurrentIndex] = useState(0);
  const [cards, setCards] = useState(questions);
  const [reviewedCards, setReviewedCards] = useState(new Set());

  // Redirect if no questions
  useEffect(() => {
    if (questions.length === 0) {
      navigate('/');
    }
  }, [questions, navigate]);

  // Mark card as reviewed
  useEffect(() => {
    setReviewedCards((prev) => new Set([...prev, currentIndex]));
  }, [currentIndex]);

  const handleNext = () => {
    if (currentIndex < cards.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleShuffle = () => {
    setCards(shuffleArray(cards));
    setCurrentIndex(0);
    setReviewedCards(new Set());
  };

  const handleReset = () => {
    setCards(questions);
    setCurrentIndex(0);
    setReviewedCards(new Set());
  };

  if (questions.length === 0) return null;

  const currentCard = cards[currentIndex];
  const progress = (reviewedCards.size / cards.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900/20 to-gray-900">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              icon={ArrowLeft}
              onClick={() => navigate(-1)}
            >
              Back
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-white">Flashcards</h1>
              <p className="text-sm text-gray-400">
                Review your questions with flashcards
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              icon={Shuffle}
              onClick={handleShuffle}
            >
              Shuffle
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleReset}
            >
              Reset Order
            </Button>
          </div>
        </motion.div>

        {/* Progress */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="mb-8"
        >
          <ProgressBar
            value={reviewedCards.size}
            max={cards.length}
            showLabel
            label={`Reviewed: ${reviewedCards.size} of ${cards.length}`}
          />
        </motion.div>

        {/* Flashcard */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="mb-8"
        >
          <Flashcard
            question={currentCard}
            currentIndex={currentIndex}
            totalCards={cards.length}
            onNext={handleNext}
            onPrev={handlePrev}
          />
        </motion.div>

        {/* Card Dots Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="flex justify-center gap-2 mb-8"
        >
          {cards.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`
                w-2 h-2 rounded-full transition-all
                ${index === currentIndex
                  ? 'w-6 bg-purple-500'
                  : reviewedCards.has(index)
                    ? 'bg-purple-500/50'
                    : 'bg-white/20'
                }
              `}
            />
          ))}
        </motion.div>

        {/* Tips */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <Card variant="glass" className="p-6">
            <h3 className="text-sm font-medium text-gray-400 mb-3">Study Tips</h3>
            <ul className="space-y-2 text-sm text-gray-500">
              <li className="flex items-start gap-2">
                <span className="text-purple-400">•</span>
                Try to answer the question before flipping the card
              </li>
              <li className="flex items-start gap-2">
                <span className="text-purple-400">•</span>
                Review cards you got wrong more frequently
              </li>
              <li className="flex items-start gap-2">
                <span className="text-purple-400">•</span>
                Use the shuffle feature to test your knowledge
              </li>
            </ul>
          </Card>
        </motion.div>

        {/* Navigation Home */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-6 text-center"
        >
          <Button onClick={() => navigate('/')} icon={Home} variant="ghost">
            Back to Home
          </Button>
        </motion.div>
      </div>
    </div>
  );
};

export default Flashcards;
