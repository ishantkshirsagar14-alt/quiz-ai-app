import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FileText, Brain, CheckCircle } from 'lucide-react';
import Loader from '../components/ui/Loader';
import ProgressBar from '../components/ui/ProgressBar';
import Card from '../components/ui/Card';
import { useQuiz } from '../context/QuizContext';
import { QUIZ_STATUS } from '../utils/constants';

const stages = [
  { threshold: 0, icon: FileText, label: 'Reading document...' },
  { threshold: 30, icon: FileText, label: 'Extracting text...' },
  { threshold: 70, icon: Brain, label: 'Analyzing questions...' },
  { threshold: 90, icon: CheckCircle, label: 'Finalizing...' },
];

const Processing = () => {
  const navigate = useNavigate();
  const {
    processingProgress,
    processingStatus,
    status,
    error,
    questions,
  } = useQuiz();

  // Redirect if not processing
  useEffect(() => {
    if (status === QUIZ_STATUS.READY && questions.length > 0) {
      navigate('/quiz');
    } else if (status === QUIZ_STATUS.IDLE && !error) {
      navigate('/');
    }
  }, [status, questions, navigate, error]);

  // Get current stage
  const getCurrentStage = () => {
    for (let i = stages.length - 1; i >= 0; i--) {
      if (processingProgress >= stages[i].threshold) {
        return stages[i];
      }
    }
    return stages[0];
  };

  const currentStage = getCurrentStage();

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900/20 to-gray-900 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full"
        >
          <Card variant="glass" className="p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">❌</span>
            </div>
            <h2 className="text-xl font-semibold text-white mb-2">
              Processing Failed
            </h2>
            <p className="text-gray-400 mb-6">{error}</p>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate('/')}
              className="px-6 py-3 bg-purple-500 text-white rounded-xl font-medium hover:bg-purple-600 transition-colors"
            >
              Try Again
            </motion.button>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900/20 to-gray-900 flex items-center justify-center p-4">
      {/* Background Effects */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{ duration: 4, repeat: Infinity }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-purple-500/30 rounded-full blur-3xl"
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative max-w-md w-full"
      >
        <Card variant="glass" className="p-8">
          {/* Loader */}
          <div className="flex justify-center mb-8">
            <Loader size="lg" text="" />
          </div>

          {/* Status */}
          <motion.div
            key={processingStatus}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-6"
          >
            <h2 className="text-xl font-semibold text-white mb-2">
              Processing Your Document
            </h2>
            <p className="text-gray-400">{processingStatus || 'Please wait...'}</p>
          </motion.div>

          {/* Progress Bar */}
          <ProgressBar
            value={processingProgress}
            showLabel
            label="Progress"
            variant="primary"
            className="mb-6"
          />

          {/* Stages */}
          <div className="space-y-3">
            {stages.map((stage, index) => {
              const isActive = processingProgress >= stage.threshold;
              const isCurrent = currentStage.threshold === stage.threshold;

              return (
                <motion.div
                  key={stage.label}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`
                    flex items-center gap-3 p-3 rounded-lg transition-all
                    ${isCurrent ? 'bg-purple-500/20' : 'bg-white/5'}
                  `}
                >
                  <div className={`
                    w-8 h-8 rounded-full flex items-center justify-center
                    ${isActive ? 'bg-purple-500' : 'bg-white/10'}
                  `}>
                    {isActive ? (
                      <CheckCircle className="w-4 h-4 text-white" />
                    ) : (
                      <stage.icon className="w-4 h-4 text-gray-500" />
                    )}
                  </div>
                  <span className={`
                    text-sm
                    ${isCurrent ? 'text-white font-medium' : isActive ? 'text-gray-400' : 'text-gray-600'}
                  `}>
                    {stage.label}
                  </span>
                </motion.div>
              );
            })}
          </div>

          {/* Fun Facts */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="mt-6 p-4 bg-white/5 rounded-lg text-center"
          >
            <p className="text-xs text-gray-500">
              💡 Tip: For best results, ensure your document has clearly formatted MCQ questions with options (a, b, c, d)
            </p>
          </motion.div>
        </Card>
      </motion.div>
    </div>
  );
};

export default Processing;
