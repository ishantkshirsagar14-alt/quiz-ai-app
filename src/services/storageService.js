import { STORAGE_KEYS } from '../utils/constants';

// Save data to localStorage
export const saveToStorage = (key, data) => {
  try {
    const serialized = JSON.stringify(data);
    localStorage.setItem(key, serialized);
    return true;
  } catch (error) {
    console.error('Error saving to localStorage:', error);
    return false;
  }
};

// Load data from localStorage
export const loadFromStorage = (key) => {
  try {
    const serialized = localStorage.getItem(key);
    if (serialized === null) return null;
    return JSON.parse(serialized);
  } catch (error) {
    console.error('Error loading from localStorage:', error);
    return null;
  }
};

// Remove data from localStorage
export const removeFromStorage = (key) => {
  try {
    localStorage.removeItem(key);
    return true;
  } catch (error) {
    console.error('Error removing from localStorage:', error);
    return false;
  }
};

// Clear all app data from localStorage
export const clearAllStorage = () => {
  try {
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
    return true;
  } catch (error) {
    console.error('Error clearing localStorage:', error);
    return false;
  }
};

// Save quiz data
export const saveQuizData = (quizData) => {
  return saveToStorage(STORAGE_KEYS.QUIZ_DATA, quizData);
};

// Load quiz data
export const loadQuizData = () => {
  return loadFromStorage(STORAGE_KEYS.QUIZ_DATA);
};

// Save user answers
export const saveUserAnswers = (answers) => {
  return saveToStorage(STORAGE_KEYS.USER_ANSWERS, answers);
};

// Load user answers
export const loadUserAnswers = () => {
  return loadFromStorage(STORAGE_KEYS.USER_ANSWERS);
};

// Save current session
export const saveCurrentSession = (session) => {
  return saveToStorage(STORAGE_KEYS.CURRENT_SESSION, session);
};

// Load current session
export const loadCurrentSession = () => {
  return loadFromStorage(STORAGE_KEYS.CURRENT_SESSION);
};

// Clear current session
export const clearCurrentSession = () => {
  return removeFromStorage(STORAGE_KEYS.CURRENT_SESSION);
};

// Check if storage is available
export const isStorageAvailable = () => {
  try {
    const test = '__storage_test__';
    localStorage.setItem(test, test);
    localStorage.removeItem(test);
    return true;
  } catch (e) {
    return false;
  }
};
