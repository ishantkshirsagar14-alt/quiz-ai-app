import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { RotateCcw, Layers, Home, Share2, Download } from 'lucide-react';
import confetti from 'canvas-confetti';
import ScoreCard from '../components/result/ScoreCard';
import ResultSummary from '../components/result/ResultSummary';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import { useQuiz } from '../context/QuizContext';
import { QUIZ_STATUS } from '../utils/constants';
import { calculatePercentage, formatTime } from '../utils/helpers';

const Result = () => {
  const navigate = useNavigate();
  const {
    questions,
    userAnswers,
    score,
    totalQuestions,
    timeSpent,
    status,
    resetQuiz,
  } = useQuiz();

  const [showSummary, setShowSummary] = useState(false);

  // Redirect if not completed
  useEffect(() => {
    if (status !== QUIZ_STATUS.COMPLETED && questions.length === 0) {
      navigate('/');
    }
  }, [status, questions, navigate]);

  // Confetti effect for good scores
  useEffect(() => {
    const percentage = calculatePercentage(score, totalQuestions);
    
    if (percentage >= 70) {
      const duration = 3000;
      const animationEnd = Date.now() + duration;
      
      const randomInRange = (min, max) => Math.random() * (max - min) + min;
      
      const interval = setInterval(() => {
        const timeLeft = animationEnd - Date.now();
        
        if (timeLeft <= 0) {
          clearInterval(interval);
          return;
        }
        
        const particleCount = 50 * (timeLeft / duration);
        
        confetti({
          particleCount,
          startVelocity: 30,
          spread: 360,
          origin: {
            x: randomInRange(0.1, 0.9),
            y: Math.random() - 0.2,
          },
          colors: ['#9333ea', '#6366f1', '#a855f7', '#8b5cf6'],
        });
      }, 250);
      
      return () => clearInterval(interval);
    }
  }, [score, totalQuestions]);

  const handleRetry = () => {
    resetQuiz();
    navigate('/');
  };

  const handleFlashcards = () => {
    navigate('/flashcards');
  };

  const handleShare = () => {
    const percentage = calculatePercentage(score, totalQuestions);
    const text = `I scored ${percentage}% on QuizGenius AI! 🎯 ${score}/${totalQuestions} correct answers in ${formatTime(timeSpent)}.`;
    
    if (navigator.share) {
      navigator.share({
        title: 'QuizGenius AI - My Quiz Results',
        text,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(text);
    }
  };

  const percentage = calculatePercentage(score, totalQuestions);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900/20 to-gray-900">
      <div className="max-w-4xl mx-auto px-4 py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl font-bold text-white mb-2">Quiz Complete! 🎉</h1>
          <p className="text-gray-400">Here's how you performed</p>
        </motion.div>

        {/* Score Card */}
        <Card variant="glass" className="p-8 mb-8">
          <ScoreCard
            score={score}
            total={totalQuestions}
            timeSpent={timeSpent}
          />
        </Card>

        {/* Quick Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8"
        >
          <Card variant="glass" className="p-4 text-center">
            <p className="text-2xl font-bold text-white">{totalQuestions}</p>
            <p className="text-xs text-gray-500">Total Questions</p>
          </Card>
          <Card variant="glass" className="p-4 text-center">
            <p className="text-2xl font-bold text-green-400">{score}</p>
            <p className="text-xs text-gray-500">Correct</p>
          </Card>
          <Card variant="glass" className="p-4 text-center">
            <p className="text-2xl font-bold text-red-400">{totalQuestions - score}</p>
            <p className="text-xs text-gray-500">Wrong</p>
          </Card>
          <Card variant="glass" className="p-4 text-center">
            <p className="text-2xl font-bold text-purple-400">{formatTime(timeSpent)}</p>
            <p className="text-xs text-gray-500">Time Taken</p>
          </Card>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="flex flex-wrap justify-center gap-4 mb-8"
        >
          <Button onClick={handleRetry} icon={RotateCcw} variant="primary">
            Try Again
          </Button>
          <Button onClick={handleFlashcards} icon={Layers} variant="secondary">
            Review with Flashcards
          </Button>
          <Button onClick={handleShare} icon={Share2} variant="ghost">
            Share Results
          </Button>
        </motion.div>

        {/* Toggle Summary */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center mb-6"
        >
          <button
            onClick={() => setShowSummary(!showSummary)}
            className="text-purple-400 hover:text-purple-300 transition-colors"
          >
            {showSummary ? 'Hide' : 'Show'} Question Summary ↓
          </button>
        </motion.div>

        {/* Question Summary */}
        {showSummary && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <Card variant="glass" className="p-6">
              <ResultSummary
                questions={questions}
                userAnswers={userAnswers}
              />
            </Card>
          </motion.div>
        )}

        {/* Home Button */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-8 text-center"
        >
          <Button onClick={() => navigate('/')} icon={Home} variant="ghost">
            Back to Home
          </Button>
        </motion.div>
      </div>
    </div>
  );
};

export default Result;
