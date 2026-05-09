import { v4 as uuidv4 } from 'uuid';

/**
 * Parse MCQs from extracted text
 * @param {string} text - Extracted text from PDF/DOCX
 * @returns {Array} - Array of parsed MCQ objects
 */
export const parseMCQs = (text) => {
  if (!text || typeof text !== 'string') return [];

  // Normalize the text
  const normalizedText = normalizeText(text);
  
  // Try different parsing strategies
  let questions = [];
  
  // Strategy 1: Standard format with clear question/option separation
  questions = parseStandardFormat(normalizedText);
  
  // If Strategy 1 didn't find enough, try Strategy 2
  if (questions.length < 2) {
    questions = parseAlternativeFormat(normalizedText);
  }
  
  // If still not enough, try Strategy 3
  if (questions.length < 2) {
    questions = parseRelaxedFormat(normalizedText);
  }
  
  // Validate and clean questions
  return questions.filter(isValidQuestion).map(cleanQuestion);
};

/**
 * Normalize text for consistent parsing
 */
const normalizeText = (text) => {
  return text
    // Normalize line endings
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    // Fix common OCR issues
    .replace(/[|Il1]\s*[)]:]/g, (match) => match.replace(/[|Il1]/, '1'))
    .replace(/[O0]\s*[)]:]/g, (match) => match.replace(/[O0]/, '0'))
    // Normalize option markers
    .replace(/\(\s*([a-dA-D])\s*\)/g, '$1)')
    .replace(/\[\s*([a-dA-D])\s*\]/g, '$1)')
    // Remove extra whitespace
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
};

/**
 * Parse standard MCQ format:
 * 1. Question text
 * a) Option A
 * b) Option B
 * c) Option C
 * d) Option D
 * Answer: X
 */
const parseStandardFormat = (text) => {
  const questions = [];
  const lines = text.split('\n').map(l => l.trim()).filter(l => l);
  
  let currentQuestion = null;
  let questionLines = [];
  let options = [];
  let correctAnswer = null;
  let explanation = '';
  let isExplanation = false;
  
  const questionPatterns = [
    /^(\d+)\s*[.)]\s*/,
    /^Q\.?\s*(\d+)\s*[.)]?\s*/i,
    /^Question\s*(\d+)\s*[.)]?\s*/i,
    /^(\d+)\s*[-:]\s*/,
  ];
  
  const optionPattern = /^([a-dA-D])\s*[.)]\s*/;
  const answerPattern = /^(?:answer|ans|correct|key)\s*[:\-.]\s*/i;
  const explanationPattern = /^(?:explanation|explain|reason|solution|note)\s*[:\-.]\s*/i;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    
    // Check if this is a new question
    const isQuestionStart = questionPatterns.some(pattern => pattern.test(line));
    
    if (isQuestionStart) {
      // Save previous question if exists
      if (currentQuestion !== null && (options.length > 0 || questionLines.length > 0)) {
        questions.push(createQuestion(currentQuestion, questionLines, options, correctAnswer, explanation));
      }
      
      // Start new question
      currentQuestion = questions.length + 1;
      questionLines = [line.replace(questionPatterns.find(p => p.test(line)), '').trim()];
      options = [];
      correctAnswer = null;
      explanation = '';
      isExplanation = false;
      continue;
    }
    
    // Check if this is an option
    const optionMatch = line.match(optionPattern);
    if (optionMatch && currentQuestion !== null) {
      const optionLetter = optionMatch[1].toLowerCase();
      const optionText = line.replace(optionPattern, '').trim();
      options.push({
        letter: optionLetter,
        text: optionText,
      });
      isExplanation = false;
      continue;
    }
    
    // Check if this is an answer line
    if (answerPattern.test(line) && currentQuestion !== null) {
      const answerText = line.replace(answerPattern, '').trim();
      correctAnswer = extractAnswerLetter(answerText);
      isExplanation = false;
      continue;
    }
    
    // Check if this is an explanation line
    if (explanationPattern.test(line) && currentQuestion !== null) {
      explanation = line.replace(explanationPattern, '').trim();
      isExplanation = true;
      continue;
    }
    
    // Continue explanation
    if (isExplanation && currentQuestion !== null) {
      explanation += ' ' + line;
      continue;
    }
    
    // Otherwise, it's part of the question text
    if (currentQuestion !== null && !optionMatch) {
      // If we already have options, this might be continuation of last option
      if (options.length > 0 && !answerPattern.test(line)) {
        const lastOption = options[options.length - 1];
        if (!optionPattern.test(line) && !isQuestionStart) {
          lastOption.text += ' ' + line;
          continue;
        }
      }
      questionLines.push(line);
    }
  }
  
  // Don't forget the last question
  if (currentQuestion !== null && (options.length > 0 || questionLines.length > 0)) {
    questions.push(createQuestion(currentQuestion, questionLines, options, correctAnswer, explanation));
  }
  
  return questions;
};

/**
 * Parse alternative formats where questions and options are on same line
 * Format: "1. Question? A) option B) option C) option D) option Answer: C"
 */
const parseAlternativeFormat = (text) => {
  const questions = [];
  
  // Pattern to match question with inline options
  const pattern = /(\d+)\s*[.)]\s*(.+?)(?=\d+\s*[.)]|$)/gs;
  const optionPattern = /([a-dA-D])\s*[.)]\s*([^a-dA-D]+?)(?=[a-dA-D]\s*[.)]|answer|ans|$)/gi;
  const answerPattern = /answer\s*[:\-.]?\s*([a-dA-D])/i;
  
  let match;
  while ((match = pattern.exec(text)) !== null) {
    const fullMatch = match[2];
    
    // Extract question (everything before first option)
    const firstOptionIndex = fullMatch.search(/[a-dA-D]\s*[.)]/i);
    const questionText = firstOptionIndex > 0 
      ? fullMatch.substring(0, firstOptionIndex).trim()
      : fullMatch.split(/[a-dA-D]\s*[.)]/i)[0].trim();
    
    // Extract options
    const options = [];
    let optionMatch;
    const optionRegex = /([a-dA-D])\s*[.)]\s*([^a-dA-D]+?)(?=[a-dA-D]\s*[.)]|answer|ans|$)/gi;
    
    while ((optionMatch = optionRegex.exec(fullMatch)) !== null) {
      options.push({
        letter: optionMatch[1].toLowerCase(),
        text: optionMatch[2].trim(),
      });
    }
    
    // Extract answer
    const answerMatch = fullMatch.match(answerPattern);
    const correctAnswer = answerMatch ? answerMatch[1].toLowerCase() : null;
    
    if (questionText && options.length >= 2) {
      questions.push({
        id: uuidv4(),
        question: questionText,
        options,
        correctAnswer,
        explanation: '',
        status: 'unanswered',
      });
    }
  }
  
  return questions;
};

/**
 * Relaxed format parsing - more lenient detection
 */
const parseRelaxedFormat = (text) => {
  const questions = [];
  const lines = text.split('\n').map(l => l.trim()).filter(l => l);
  
  // Find all lines that could be questions (end with ? or are numbered)
  const questionIndices = [];
  lines.forEach((line, index) => {
    if (
      /\?\s*$/.test(line) || // Ends with question mark
      /^\d+[.)]\s/.test(line) || // Starts with number
      /^Q\d+/i.test(line) // Starts with Q
    ) {
      questionIndices.push(index);
    }
  });
  
  // For each potential question, look for nearby options
  questionIndices.forEach((qIndex, i) => {
    const nextQIndex = questionIndices[i + 1] || lines.length;
    const relevantLines = lines.slice(qIndex, nextQIndex);
    
    const options = [];
    let questionText = '';
    let correctAnswer = null;
    
    relevantLines.forEach(line => {
      const optionMatch = line.match(/^([a-dA-D])\s*[.)]\s*(.+)/);
      if (optionMatch) {
        options.push({
          letter: optionMatch[1].toLowerCase(),
          text: optionMatch[2].trim(),
        });
      } else if (options.length === 0) {
        questionText += (questionText ? ' ' : '') + line;
      }
      
      const answerMatch = line.match(/(?:answer|ans)\s*[:\-.]?\s*([a-dA-D])/i);
      if (answerMatch) {
        correctAnswer = answerMatch[1].toLowerCase();
      }
    });
    
    // Clean question text (remove number prefix)
    questionText = questionText.replace(/^\d+[.)]\s*/, '').replace(/^Q\.?\s*\d+[.)]?\s*/i, '');
    
    if (questionText && options.length >= 2) {
      questions.push({
        id: uuidv4(),
        question: questionText,
        options,
        correctAnswer,
        explanation: '',
        status: 'unanswered',
      });
    }
  });
  
  return questions;
};

/**
 * Create a question object
 */
const createQuestion = (number, questionLines, options, correctAnswer, explanation) => {
  return {
    id: uuidv4(),
    number,
    question: questionLines.join(' ').trim(),
    options: options.map(opt => ({
      letter: opt.letter.toLowerCase(),
      text: opt.text.trim(),
    })),
    correctAnswer: correctAnswer || (options.length > 0 ? options[0].letter : null),
    explanation: explanation.trim(),
    status: 'unanswered',
  };
};

/**
 * Extract answer letter from text
 */
const extractAnswerLetter = (text) => {
  if (!text) return null;
  
  // Try to find a single letter
  const match = text.match(/^([a-dA-D])$/);
  if (match) return match[1].toLowerCase();
  
  // Try to find letter in text like "C. Correct answer"
  const matchWithDot = text.match(/^([a-dA-D])\s*[.)]/);
  if (matchWithDot) return matchWithDot[1].toLowerCase();
  
  // Just get first letter if it's a-d
  const firstLetter = text.trim()[0];
  if (firstLetter && /[a-dA-D]/.test(firstLetter)) {
    return firstLetter.toLowerCase();
  }
  
  return null;
};

/**
 * Validate question
 */
const isValidQuestion = (question) => {
  return (
    question &&
    question.question &&
    question.question.length > 5 &&
    question.options &&
    question.options.length >= 2
  );
};

/**
 * Clean question
 */
const cleanQuestion = (question) => {
  return {
    ...question,
    question: question.question.replace(/\s+/g, ' ').trim(),
    options: question.options.map(opt => ({
      ...opt,
      text: opt.text.replace(/\s+/g, ' ').trim(),
    })),
    explanation: question.explanation ? question.explanation.replace(/\s+/g, ' ').trim() : '',
  };
};

/**
 * Auto-detect correct answers based on patterns
 */
export const inferCorrectAnswers = (questions) => {
  return questions.map(q => {
    if (q.correctAnswer) return q;
    
    // Try to find answer in question text
    const answerMatch = q.question.match(/\(correct\s*[:\-.]?\s*([a-dA-D])\)/i);
    if (answerMatch) {
      return {
        ...q,
        correctAnswer: answerMatch[1].toLowerCase(),
        question: q.question.replace(/\(correct\s*[:\-.]?\s*[a-dA-D]\)/i, '').trim(),
      };
    }
    
    // Default to first option if no answer found
    return {
      ...q,
      correctAnswer: q.options[0]?.letter || 'a',
    };
  });
};
