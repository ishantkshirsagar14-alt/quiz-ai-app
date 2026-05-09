import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FileText, Sparkles, Brain, Zap, ArrowRight, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import FileUploader from '../components/upload/FileUploader';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import { useQuiz } from '../context/QuizContext';
import { extractTextFromPDF, isValidPDF } from '../services/pdfService';
import { extractTextFromDOCX, isValidDOCX } from '../services/docxService';
import { parseMCQs, inferCorrectAnswers } from '../services/parserService';
import { QUIZ_STATUS } from '../utils/constants';

const features = [
  {
    icon: FileText,
    title: 'Upload Any Document',
    description: 'Support for PDF and DOCX files with smart text extraction',
  },
  {
    icon: Brain,
    title: 'AI-Powered Parsing',
    description: 'Automatically detects and extracts MCQ questions',
  },
  {
    icon: Zap,
    title: 'Instant Quiz',
    description: 'Start practicing immediately with interactive quizzes',
  },
  {
    icon: Clock,
    title: 'Track Progress',
    description: 'Monitor your performance with detailed analytics',
  },
];

const Home = () => {
  const navigate = useNavigate();
  const {
    setQuestions,
    setFileInfo,
    setStatus,
    setProcessingProgress,
    setProcessingStatus,
    setError,
    questions,
    status,
  } = useQuiz();

  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileSelect = useCallback(async (file) => {
    if (!file) return;

    setIsProcessing(true);
    setStatus(QUIZ_STATUS.PROCESSING);
    setError(null);

    try {
      // Navigate to processing page
      navigate('/processing');

      let extractedText = '';
      let fileName = file.name;

      if (isValidPDF(file)) {
        setProcessingStatus('Extracting text from PDF...');
        const result = await extractTextFromPDF(file, (progress) => {
          setProcessingProgress(progress);
        });
        extractedText = result.text;
        fileName = result.fileName;
      } else if (isValidDOCX(file)) {
        setProcessingStatus('Extracting text from DOCX...');
        const result = await extractTextFromDOCX(file, (progress) => {
          setProcessingProgress(progress);
        });
        extractedText = result.text;
        fileName = result.fileName;
      } else {
        throw new Error('Unsupported file format');
      }

      if (!extractedText || extractedText.trim().length < 50) {
        throw new Error('Could not extract enough text from the document');
      }

      setProcessingStatus('Detecting MCQ questions...');
      setProcessingProgress(80);

      // Parse MCQs
      let parsedQuestions = parseMCQs(extractedText);
      
      if (parsedQuestions.length === 0) {
        throw new Error('No MCQ questions found in the document. Please ensure the document contains questions in a recognizable format.');
      }

      // Infer missing correct answers
      parsedQuestions = inferCorrectAnswers(parsedQuestions);

      setProcessingStatus('Quiz ready!');
      setProcessingProgress(100);

      // Save to context
      setFileInfo(extractedText, fileName);
      setQuestions(parsedQuestions);
      setStatus(QUIZ_STATUS.READY);

      toast.success(`Found ${parsedQuestions.length} questions!`);

      // Navigate to quiz
      setTimeout(() => {
        navigate('/quiz');
      }, 500);

    } catch (error) {
      console.error('Processing error:', error);
      setError(error.message);
      setStatus(QUIZ_STATUS.IDLE);
      toast.error(error.message || 'Failed to process file');
      navigate('/');
    } finally {
      setIsProcessing(false);
    }
  }, [navigate, setQuestions, setFileInfo, setStatus, setProcessingProgress, setProcessingStatus, setError]);

  const hasExistingQuiz = questions.length > 0 && status !== QUIZ_STATUS.IDLE;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900/20 to-gray-900">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500/30 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-indigo-500/30 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-6xl mx-auto px-4 py-16 sm:py-24">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200, damping: 15 }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-purple-500/20 rounded-full mb-6"
            >
              <Sparkles className="w-4 h-4 text-purple-400" />
              <span className="text-sm text-purple-300">AI-Powered Quiz Generator</span>
            </motion.div>
            
            <h1 className="text-4xl sm:text-6xl font-bold text-white mb-4">
              Transform Documents into{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
                Interactive Quizzes
              </span>
            </h1>
            
            <p className="text-lg text-gray-400 max-w-2xl mx-auto">
              Upload your PDF or Word documents and let our AI extract MCQs automatically.
              Practice, learn, and track your progress with beautiful flashcards.
            </p>
          </motion.div>

          {/* Resume Quiz Banner */}
          {hasExistingQuiz && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8"
            >
              <Card variant="gradient" className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center">
                      <Clock className="w-5 h-5 text-purple-400" />
                    </div>
                    <div>
                      <p className="text-white font-medium">Continue your quiz?</p>
                      <p className="text-sm text-gray-400">
                        You have {questions.length} questions waiting
                      </p>
                    </div>
                  </div>
                  <Button onClick={() => navigate('/quiz')} size="sm">
                    Resume
                  </Button>
                </div>
              </Card>
            </motion.div>
          )}

          {/* Upload Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="max-w-2xl mx-auto mb-16"
          >
            <Card variant="glass" className="p-8">
              <h2 className="text-xl font-semibold text-white mb-6 text-center">
                Upload Your Document
              </h2>
              <FileUploader
                onFileSelect={handleFileSelect}
                disabled={isProcessing}
              />
            </Card>
          </motion.div>

          {/* Features Grid */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + index * 0.1 }}
              >
                <Card variant="glass" hover className="p-6 h-full">
                  <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center mb-4">
                    <feature.icon className="w-6 h-6 text-purple-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-gray-400">
                    {feature.description}
                  </p>
                </Card>
              </motion.div>
            ))}
          </motion.div>

          {/* Supported Formats */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="mt-12 text-center"
          >
            <p className="text-sm text-gray-500 mb-3">Supported formats</p>
            <div className="flex items-center justify-center gap-4">
              <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-lg">
                <FileText className="w-4 h-4 text-red-400" />
                <span className="text-sm text-gray-400">PDF</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-lg">
                <FileText className="w-4 h-4 text-blue-400" />
                <span className="text-sm text-gray-400">DOCX</span>
              </div>
            </div>
          </motion.div>

          {/* Creator Credit */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1 }}
            className="mt-16 text-center"
          >
            <div className="inline-flex flex-col items-center">
              <div className="w-16 h-16 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center mb-3 shadow-lg shadow-purple-500/30">
                <span className="text-2xl font-bold text-white">I</span>
              </div>
              <p className="text-sm text-gray-500 mb-1">Created by</p>
              <motion.h3
                className="text-2xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-indigo-400 text-transparent bg-clip-text"
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                transition={{ 
                  repeat: Infinity, 
                  repeatType: "reverse", 
                  duration: 2 
                }}
              >
                ISHANT KSHIRSAGAR
              </motion.h3>
              <div className="flex items-center gap-2 mt-2">
                <div className="h-px w-12 bg-gradient-to-r from-transparent to-purple-500"></div>
                <span className="text-xs text-purple-400">Developer</span>
                <div className="h-px w-12 bg-gradient-to-l from-transparent to-purple-500"></div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Home;
