import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * Custom hook for timer functionality
 * @param {number} initialTime - Initial time in seconds
 * @param {Object} options - Timer options
 */
export const useTimer = (initialTime = 0, options = {}) => {
  const {
    autoStart = false,
    countDown = false,
    onComplete = null,
    interval = 1000,
  } = options;

  const [time, setTime] = useState(initialTime);
  const [isRunning, setIsRunning] = useState(autoStart);
  const [isPaused, setIsPaused] = useState(false);
  const timerRef = useRef(null);

  // Start the timer
  const start = useCallback(() => {
    setIsRunning(true);
    setIsPaused(false);
  }, []);

  // Pause the timer
  const pause = useCallback(() => {
    setIsRunning(false);
    setIsPaused(true);
  }, []);

  // Resume the timer
  const resume = useCallback(() => {
    setIsRunning(true);
    setIsPaused(false);
  }, []);

  // Stop and reset the timer
  const reset = useCallback((newTime = initialTime) => {
    setIsRunning(false);
    setIsPaused(false);
    setTime(newTime);
  }, [initialTime]);

  // Stop the timer without resetting
  const stop = useCallback(() => {
    setIsRunning(false);
    setIsPaused(false);
  }, []);

  // Timer effect
  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setTime((prevTime) => {
          if (countDown) {
            if (prevTime <= 1) {
              setIsRunning(false);
              if (onComplete) onComplete();
              return 0;
            }
            return prevTime - 1;
          }
          return prevTime + 1;
        });
      }, interval);
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isRunning, countDown, interval, onComplete]);

  return {
    time,
    isRunning,
    isPaused,
    start,
    pause,
    resume,
    reset,
    stop,
  };
};

/**
 * Hook for question timer with auto-advance
 */
export const useQuestionTimer = (duration, onTimeUp) => {
  const [timeLeft, setTimeLeft] = useState(duration);
  const [isActive, setIsActive] = useState(true);
  const timerRef = useRef(null);

  useEffect(() => {
    setTimeLeft(duration);
    setIsActive(true);
  }, [duration]);

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            setIsActive(false);
            if (onTimeUp) onTimeUp();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isActive, timeLeft, onTimeUp]);

  const resetTimer = useCallback(() => {
    setTimeLeft(duration);
    setIsActive(true);
  }, [duration]);

  const pauseTimer = useCallback(() => {
    setIsActive(false);
  }, []);

  const resumeTimer = useCallback(() => {
    setIsActive(true);
  }, []);

  return {
    timeLeft,
    isActive,
    resetTimer,
    pauseTimer,
    resumeTimer,
    percentage: (timeLeft / duration) * 100,
  };
};

export default useTimer;
