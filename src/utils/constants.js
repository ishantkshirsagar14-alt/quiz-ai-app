// App Constants
export const APP_NAME = 'QuizGenius AI';

export const SUPPORTED_FILES = {
  PDF: 'application/pdf',
  DOCX: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};

export const STORAGE_KEYS = {
  QUIZ_DATA: 'quizgenius_quiz_data',
  USER_ANSWERS: 'quizgenius_user_answers',
  CURRENT_SESSION: 'quizgenius_current_session',
  SETTINGS: 'quizgenius_settings',
};

export const QUIZ_STATUS = {
  IDLE: 'idle',
  PROCESSING: 'processing',
  READY: 'ready',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
};

export const QUESTION_STATUS = {
  UNANSWERED: 'unanswered',
  ANSWERED: 'answered',
  CORRECT: 'correct',
  WRONG: 'wrong',
  SKIPPED: 'skipped',
};

export const MCQ_PATTERNS = {
  QUESTION_NUMBER: /^(\d+)[.)]\s*|^Q\.?\s*(\d+)[.)]?\s*|^Question\s*(\d+)[.)]?\s*/i,
  OPTION: /^[a-d][).]\s*|^[A-D][).]\s*|^\([a-d]\)\s*|^\([A-D]\)\s*/,
  ANSWER: /^(?:answer|ans|correct)[:\s-]*/i,
  EXPLANATION: /^(?:explanation|explain|reason)[:\s-]*/i,
};

export const PERFORMANCE_MESSAGES = {
  EXCELLENT: { min: 90, message: '🎉 Outstanding! You\'re a genius!', emoji: '🏆' },
  GREAT: { min: 80, message: '🌟 Excellent work! Keep it up!', emoji: '⭐' },
  GOOD: { min: 70, message: '👍 Good job! Room for improvement.', emoji: '💪' },
  AVERAGE: { min: 60, message: '📚 Not bad! Keep studying.', emoji: '📖' },
  NEEDS_WORK: { min: 50, message: '💪 Keep practicing! You can do it!', emoji: '🎯' },
  POOR: { min: 0, message: '📖 More study needed. Don\'t give up!', emoji: '🔄' },
};

export const TIMER_DURATION = 30; // seconds per question
