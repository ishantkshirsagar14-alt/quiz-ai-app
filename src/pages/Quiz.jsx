import React, { useEffect, useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, Flag, Pause, Play } from 'lucide-react';
import toast from 'react-hot-toast';
import QuestionCard from '../components/quiz/QuestionCard';
import QuizNavigator from '../components/quiz/QuizNavigator';
import Timer from '../components/quiz/Timer';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import ProgressBar from '../components/ui/ProgressBar';
import { useQuiz } from '../context/QuizContext';
import { QUIZ_STATUS, TIMER_DURATION } from '../utils/constants';
import { useQuestionTimer } from '../hooks/useTimer';

const Quiz = () => {
  const navigate = useNavigate();
  const {
    questions,
    currentIndex,
    userAnswers,
    currentQuestion,
    answeredCount,
    status,
    showFeedback,
    setUserAnswer,
    setCurrentIndex,
    setShowFeedback,
    nextQuestion,
    prevQuestion,
    startQuiz,
    completeQuiz,
    setTimeSpent,
  } = useQuiz();

  const [totalTime, setTotalTime] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [quizStarted, setQuizStarted] = useState(false);

  // Question timer
  const { timeLeft, percentage, resetTimer, pauseTimer, resumeTimer } = useQuestionTimer(
    TIMER_DURATION,
    () => {
      // Auto-advance on timeout if no answer selected
      if (!userAnswers[currentQuestion?.id]) {
        handleNextQuestion();
      }
    }
  );

  // Redirect if no questions
  useEffect(() => {
    if (status === QUIZ_STATUS.IDLE || questions.length === 0) {
      navigate('/');
    } else if (status === QUIZ_STATUS.COMPLETED) {
      navigate('/result');
    }
  }, [status, questions, navigate]);

  // Start quiz on mount
  useEffect(() => {
    if (status === QUIZ_STATUS.READY && !quizStarted) {
      startQuiz();
      setQuizStarted(true);
    }
  }, [status, startQuiz, quizStarted]);

  // Track total time
  useEffect(() => {
    if (!isPaused && status === QUIZ_STATUS.IN_PROGRESS) {
      const interval = setInterval(() => {
        setTotalTime((prev) => prev + 1);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [isPaused, status]);

  // Reset timer when question changes
  useEffect(() => {
    resetTimer();
  }, [currentIndex, resetTimer]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (showFeedback) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleNextQuestion();
        }
        return;
      }

      const keyMap = { a: 'a', b: 'b', c: 'c', d: 'd', '1': 'a', '2': 'b', '3': 'c', '4': 'd' };
      const answer = keyMap[e.key.toLowerCase()];
      
      if (answer && currentQuestion && !userAnswers[currentQuestion.id]) {
        handleSelectAnswer(answer);
      }

      if (e.key === 'ArrowLeft') {
        handlePrevQuestion();
      } else if (e.key === 'ArrowRight') {
        handleNextQuestion();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentQuestion, userAnswers, showFeedback, currentIndex]);

  const handleSelectAnswer = useCallback((answer) => {
    if (!currentQuestion || userAnswers[currentQuestion.id]) return;
    
    setUserAnswer(currentQuestion.id, answer);
    pauseTimer();
    
    const isCorrect = currentQuestion.correctAnswer === answer;
    if (isCorrect) {
      toast.success('Correct! 🎉', { duration: 1500 });
    } else {
      toast.error('Incorrect!', { duration: 1500 });
    }
  }, [currentQuestion, userAnswers, setUserAnswer, pauseTimer]);

  const handleNextQuestion = useCallback(() => {
    if (currentIndex < questions.length - 1) {
      nextQuestion();
      resetTimer();
    } else {
      // Quiz complete
      setTimeSpent(totalTime);
      completeQuiz();
      navigate('/result');
    }
  }, [currentIndex, questions.length, nextQuestion, resetTimer, setTimeSpent, totalTime, completeQuiz, navigate]);

  const handlePrevQuestion = useCallback(() => {
    if (currentIndex > 0) {
      prevQuestion();
      resetTimer();
    }
  }, [currentIndex, prevQuestion, resetTimer]);

  const handleNavigate = useCallback((index) => {
    setCurrentIndex(index);
    resetTimer();
  }, [setCurrentIndex, resetTimer]);

  const togglePause = () => {
    if (isPaused) {
      resumeTimer();
    } else {
      pauseTimer();
    }
    setIsPaused(!isPaused);
  };

  const handleFinishQuiz = () => {
    if (answeredCount < questions.length) {
      toast((t) => (
        <div className="flex flex-col gap-2">
          <p className="text-sm">You have {questions.length - answeredCount} unanswered questions. Finish anyway?</p>
          <div className="flex gap-2">
            <button
              onClick={() => {
                toast.dismiss(t.id);
                setTimeSpent(totalTime);
                completeQuiz();
                navigate('/result');
              }}
              className="px-3 py-1 bg-purple-500 text-white rounded-lg text-sm"
            >
              Yes, finish
            </button>
            <button
              onClick={() => toast.dismiss(t.id)}
              className="px-3 py-1 bg-white/10 text-white rounded-lg text-sm"
            >
              Continue
            </button>
          </div>
        </div>
      ), { duration: 5000 });
    } else {
      setTimeSpent(totalTime);
      completeQuiz();
      navigate('/result');
    }
  };

  if (!currentQuestion || status !== QUIZ_STATUS.IN_PROGRESS) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900/20 to-gray-900">
      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            {/* Progress Info */}
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-400">
                Question {currentIndex + 1} of {questions.length}
              </span>
              <span className="text-sm text-purple-400">
                {answeredCount} answered
              </span>
            </div>

            {/* Timer & Controls */}
            <div className="flex items-center gap-4">
              <Timer time={totalTime} />
              <Button
                variant="ghost"
                size="sm"
                icon={isPaused ? Play : Pause}
                onClick={togglePause}
              >
                {isPaused ? 'Resume' : 'Pause'}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                icon={Flag}
                onClick={handleFinishQuiz}
              >
                Finish
              </Button>
            </div>
          </div>

          {/* Progress Bar */}
          <ProgressBar
            value={currentIndex + 1}
            max={questions.length}
            className="mt-4"
          />
        </motion.div>

        {/* Pause Overlay */}
        <AnimatePresence>
          {isPaused && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center"
            >
              <Card variant="glass" className="p-8 text-center max-w-sm">
                <Pause className="w-16 h-16 text-purple-400 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-white mb-2">Quiz Paused</h2>
                <p className="text-gray-400 mb-6">Take a break! Click resume when you're ready.</p>
                <Button onClick={togglePause} icon={Play}>
                  Resume Quiz
                </Button>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Question Card */}
          <div className="lg:col-span-2">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentQuestion.id}
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.3 }}
              >
                <QuestionCard
                  question={currentQuestion}
                  questionNumber={currentIndex + 1}
                  totalQuestions={questions.length}
                  selectedAnswer={userAnswers[currentQuestion.id]?.answer}
                  onSelectAnswer={handleSelectAnswer}
                  showFeedback={showFeedback}
                  onNext={handleNextQuestion}
                  isLastQuestion={currentIndex === questions.length - 1}
                />
              </motion.div>
            </AnimatePresence>

            {/* Question Timer */}
            {!showFeedback && (
              <div className="mt-4 flex items-center justify-center">
                <div className="w-48">
                  <ProgressBar
                    value={percentage}
                    variant={percentage <= 33 ? 'danger' : percentage <= 66 ? 'warning' : 'primary'}
                    size="sm"
                  />
                  <p className="text-center text-xs text-gray-500 mt-1">
                    {timeLeft}s remaining
                  </p>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="mt-6 flex justify-between">
              <Button
                variant="secondary"
                onClick={handlePrevQuestion}
                disabled={currentIndex === 0}
                icon={ArrowLeft}
              >
                Previous
              </Button>
              
              {!showFeedback && userAnswers[currentQuestion.id] && (
                <Button
                  onClick={handleNextQuestion}
                  icon={ArrowRight}
                  iconPosition="right"
                >
                  {currentIndex === questions.length - 1 ? 'Finish' : 'Next'}
                </Button>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Score */}
            <Card variant="glass" className="p-4">
              <h3 className="text-sm font-medium text-gray-400 mb-2">Current Score</h3>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold text-white">
                  {Object.values(userAnswers).filter(a => a.isCorrect).length}
                </span>
                <span className="text-gray-500">/ {questions.length}</span>
              </div>
            </Card>

            {/* Navigator */}
            <QuizNavigator
              questions={questions}
              currentIndex={currentIndex}
              userAnswers={userAnswers}
              onNavigate={handleNavigate}
            />

            {/* Keyboard Shortcuts */}
            <Card variant="glass" className="p-4">
              <h3 className="text-sm font-medium text-gray-400 mb-3">Keyboard Shortcuts</h3>
              <div className="space-y-2 text-xs text-gray-500">
                <div className="flex justify-between">
                  <span>Select option</span>
                  <span className="text-gray-400">A, B, C, D</span>
                </div>
                <div className="flex justify-between">
                  <span>Previous</span>
                  <span className="text-gray-400">←</span>
                </div>
                <div className="flex justify-between">
                  <span>Next</span>
                  <span className="text-gray-400">→</span>
                </div>
                <div className="flex justify-between">
                  <span>Continue</span>
                  <span className="text-gray-400">Enter / Space</span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Quiz;
