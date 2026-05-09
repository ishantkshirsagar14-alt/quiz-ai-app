import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { QUIZ_STATUS, QUESTION_STATUS } from '../utils/constants';
import { 
  saveQuizData, 
  loadQuizData, 
  saveUserAnswers, 
  loadUserAnswers,
  saveCurrentSession,
  loadCurrentSession,
  clearCurrentSession 
} from '../services/storageService';
import { optionLetterToIndex } from '../utils/helpers';

// Initial state
const initialState = {
  // Quiz data
  questions: [],
  originalText: '',
  fileName: '',
  
  // Quiz state
  status: QUIZ_STATUS.IDLE,
  currentIndex: 0,
  userAnswers: {},
  
  // Processing state
  processingProgress: 0,
  processingStatus: '',
  error: null,
  
  // Results
  score: 0,
  totalQuestions: 0,
  timeSpent: 0,
  
  // UI state
  showFeedback: false,
};

// Action types
const ACTIONS = {
  SET_QUESTIONS: 'SET_QUESTIONS',
  SET_FILE_INFO: 'SET_FILE_INFO',
  SET_STATUS: 'SET_STATUS',
  SET_CURRENT_INDEX: 'SET_CURRENT_INDEX',
  SET_USER_ANSWER: 'SET_USER_ANSWER',
  SET_PROCESSING_PROGRESS: 'SET_PROCESSING_PROGRESS',
  SET_PROCESSING_STATUS: 'SET_PROCESSING_STATUS',
  SET_ERROR: 'SET_ERROR',
  CALCULATE_SCORE: 'CALCULATE_SCORE',
  SET_TIME_SPENT: 'SET_TIME_SPENT',
  SHOW_FEEDBACK: 'SHOW_FEEDBACK',
  RESET_QUIZ: 'RESET_QUIZ',
  LOAD_STATE: 'LOAD_STATE',
  NEXT_QUESTION: 'NEXT_QUESTION',
  PREV_QUESTION: 'PREV_QUESTION',
};

// Reducer
const quizReducer = (state, action) => {
  switch (action.type) {
    case ACTIONS.SET_QUESTIONS:
      return {
        ...state,
        questions: action.payload,
        totalQuestions: action.payload.length,
      };
    
    case ACTIONS.SET_FILE_INFO:
      return {
        ...state,
        originalText: action.payload.text,
        fileName: action.payload.fileName,
      };
    
    case ACTIONS.SET_STATUS:
      return {
        ...state,
        status: action.payload,
      };
    
    case ACTIONS.SET_CURRENT_INDEX:
      return {
        ...state,
        currentIndex: action.payload,
        showFeedback: false,
      };
    
    case ACTIONS.SET_USER_ANSWER: {
      const { questionId, answer } = action.payload;
      const question = state.questions.find(q => q.id === questionId);
      const isCorrect = question && question.correctAnswer === answer;
      
      return {
        ...state,
        userAnswers: {
          ...state.userAnswers,
          [questionId]: {
            answer,
            isCorrect,
            timestamp: Date.now(),
          },
        },
        questions: state.questions.map(q =>
          q.id === questionId
            ? { ...q, status: isCorrect ? QUESTION_STATUS.CORRECT : QUESTION_STATUS.WRONG }
            : q
        ),
        showFeedback: true,
      };
    }
    
    case ACTIONS.SET_PROCESSING_PROGRESS:
      return {
        ...state,
        processingProgress: action.payload,
      };
    
    case ACTIONS.SET_PROCESSING_STATUS:
      return {
        ...state,
        processingStatus: action.payload,
      };
    
    case ACTIONS.SET_ERROR:
      return {
        ...state,
        error: action.payload,
      };
    
    case ACTIONS.CALCULATE_SCORE: {
      let correct = 0;
      state.questions.forEach(q => {
        if (state.userAnswers[q.id]?.isCorrect) {
          correct++;
        }
      });
      return {
        ...state,
        score: correct,
      };
    }
    
    case ACTIONS.SET_TIME_SPENT:
      return {
        ...state,
        timeSpent: action.payload,
      };
    
    case ACTIONS.SHOW_FEEDBACK:
      return {
        ...state,
        showFeedback: action.payload,
      };
    
    case ACTIONS.RESET_QUIZ:
      clearCurrentSession();
      return {
        ...initialState,
      };
    
    case ACTIONS.LOAD_STATE:
      return {
        ...state,
        ...action.payload,
      };
    
    case ACTIONS.NEXT_QUESTION:
      return {
        ...state,
        currentIndex: Math.min(state.currentIndex + 1, state.questions.length - 1),
        showFeedback: false,
      };
    
    case ACTIONS.PREV_QUESTION:
      return {
        ...state,
        currentIndex: Math.max(state.currentIndex - 1, 0),
        showFeedback: false,
      };
    
    default:
      return state;
  }
};

// Create context
const QuizContext = createContext(null);

// Provider component
export const QuizProvider = ({ children }) => {
  const [state, dispatch] = useReducer(quizReducer, initialState);

  // Load state from localStorage on mount
  useEffect(() => {
    const savedSession = loadCurrentSession();
    if (savedSession && savedSession.questions?.length > 0) {
      dispatch({ type: ACTIONS.LOAD_STATE, payload: savedSession });
    }
  }, []);

  // Save state to localStorage when it changes
  useEffect(() => {
    if (state.questions.length > 0) {
      saveCurrentSession({
        questions: state.questions,
        originalText: state.originalText,
        fileName: state.fileName,
        status: state.status,
        currentIndex: state.currentIndex,
        userAnswers: state.userAnswers,
        score: state.score,
        totalQuestions: state.totalQuestions,
        timeSpent: state.timeSpent,
      });
    }
  }, [state]);

  // Actions
  const setQuestions = (questions) => {
    dispatch({ type: ACTIONS.SET_QUESTIONS, payload: questions });
  };

  const setFileInfo = (text, fileName) => {
    dispatch({ type: ACTIONS.SET_FILE_INFO, payload: { text, fileName } });
  };

  const setStatus = (status) => {
    dispatch({ type: ACTIONS.SET_STATUS, payload: status });
  };

  const setCurrentIndex = (index) => {
    dispatch({ type: ACTIONS.SET_CURRENT_INDEX, payload: index });
  };

  const setUserAnswer = (questionId, answer) => {
    dispatch({ type: ACTIONS.SET_USER_ANSWER, payload: { questionId, answer } });
  };

  const setProcessingProgress = (progress) => {
    dispatch({ type: ACTIONS.SET_PROCESSING_PROGRESS, payload: progress });
  };

  const setProcessingStatus = (status) => {
    dispatch({ type: ACTIONS.SET_PROCESSING_STATUS, payload: status });
  };

  const setError = (error) => {
    dispatch({ type: ACTIONS.SET_ERROR, payload: error });
  };

  const calculateScore = () => {
    dispatch({ type: ACTIONS.CALCULATE_SCORE });
  };

  const setTimeSpent = (time) => {
    dispatch({ type: ACTIONS.SET_TIME_SPENT, payload: time });
  };

  const setShowFeedback = (show) => {
    dispatch({ type: ACTIONS.SHOW_FEEDBACK, payload: show });
  };

  const resetQuiz = () => {
    dispatch({ type: ACTIONS.RESET_QUIZ });
  };

  const nextQuestion = () => {
    dispatch({ type: ACTIONS.NEXT_QUESTION });
  };

  const prevQuestion = () => {
    dispatch({ type: ACTIONS.PREV_QUESTION });
  };

  const startQuiz = () => {
    dispatch({ type: ACTIONS.SET_STATUS, payload: QUIZ_STATUS.IN_PROGRESS });
  };

  const completeQuiz = () => {
    dispatch({ type: ACTIONS.CALCULATE_SCORE });
    dispatch({ type: ACTIONS.SET_STATUS, payload: QUIZ_STATUS.COMPLETED });
  };

  // Get current question
  const currentQuestion = state.questions[state.currentIndex] || null;

  // Get answered count
  const answeredCount = Object.keys(state.userAnswers).length;

  // Check if quiz has saved session
  const hasSession = state.questions.length > 0 && state.status !== QUIZ_STATUS.IDLE;

  const value = {
    ...state,
    currentQuestion,
    answeredCount,
    hasSession,
    setQuestions,
    setFileInfo,
    setStatus,
    setCurrentIndex,
    setUserAnswer,
    setProcessingProgress,
    setProcessingStatus,
    setError,
    calculateScore,
    setTimeSpent,
    setShowFeedback,
    resetQuiz,
    nextQuestion,
    prevQuestion,
    startQuiz,
    completeQuiz,
  };

  return (
    <QuizContext.Provider value={value}>
      {children}
    </QuizContext.Provider>
  );
};

// Custom hook to use quiz context
export const useQuiz = () => {
  const context = useContext(QuizContext);
  if (!context) {
    throw new Error('useQuiz must be used within a QuizProvider');
  }
  return context;
};

export default QuizContext;
