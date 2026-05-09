// Regular Expressions for MCQ Detection

// Match question numbers: 1. 2) Q1. Q2) Question 1:
export const QUESTION_NUMBER_REGEX = /^(\d+)[.)]\s*|^Q\.?\s*(\d+)[.)]?\s*|^Question\s*(\d+)[.)]?\s*/i;

// Match options: a) b. A) B. (a) (A)
export const OPTION_REGEX = /^[a-d][).]\s*|^[A-D][).]\s*|^\([a-d]\)\s*|^\([A-D]\)\s*/i;

// Match answer indicators
export const ANSWER_REGEX = /^(?:answer|ans|correct)[:\s-]*/i;

// Match explanation indicators
export const EXPLANATION_REGEX = /^(?:explanation|explain|reason|solution)[:\s-]*/i;

// Match option letters only
export const OPTION_LETTER_REGEX = /^[a-d]$/i;

// Clean text regex - remove extra whitespace
export const CLEAN_TEXT_REGEX = /\s+/g;

// Match bullet points
export const BULLET_REGEX = /^[•·\-]\s*/;

// Match Roman numerals
export const ROMAN_NUMERAL_REGEX = /^(?:i{1,3}|iv|v|vi{1,3}|ix|x)[).]\s*/i;

// Helper function to check if line is a question
export const isQuestionLine = (line) => {
  const trimmed = line.trim();
  return QUESTION_NUMBER_REGEX.test(trimmed);
};

// Helper function to check if line is an option
export const isOptionLine = (line) => {
  const trimmed = line.trim();
  return OPTION_REGEX.test(trimmed);
};

// Helper function to check if line is an answer
export const isAnswerLine = (line) => {
  const trimmed = line.trim();
  return ANSWER_REGEX.test(trimmed);
};

// Helper function to extract option letter
export const extractOptionLetter = (text) => {
  const match = text.trim().match(/^([a-dA-D])[).]|^\(([a-dA-D])\)/);
  return (match?.[1] || match?.[2] || '').toLowerCase();
};

// Helper function to extract question number
export const extractQuestionNumber = (text) => {
  const match = text.trim().match(/(\d+)/);
  return match ? parseInt(match[1], 10) : null;
};

// Helper function to extract answer letter from answer line
export const extractAnswerLetter = (text) => {
  const cleaned = text.replace(ANSWER_REGEX, '').trim();
  const match = cleaned.match(/^([a-dA-D])/);
  return match ? match[1].toLowerCase() : null;
};
