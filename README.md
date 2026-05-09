# QuizGenius AI

QuizGenius AI is a React and Vite web app that turns PDF and DOCX documents into interactive multiple-choice quizzes. Upload a study document, extract questions automatically, take a timed quiz, review your score, and study again with flashcards.

## GitHub Description

AI-powered quiz generator that converts PDF and DOCX documents into interactive MCQ quizzes, results, and flashcards.

## Features

- Upload PDF and DOCX documents
- Extract text from documents in the browser
- Detect and parse MCQ-style questions
- Run timed interactive quizzes
- Navigate between questions and track answered items
- View score, time taken, and question summary
- Review generated questions with flashcards
- Share quiz results when supported by the browser
- Single-file production build with Vite

## Tech Stack

- React 19
- Vite 7
- Tailwind CSS 4
- React Router
- Framer Motion
- PDF.js
- Mammoth
- Lucide React

## Getting Started

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Project Structure

```text
src/
  components/      Reusable UI, upload, quiz, result, and flashcard components
  context/         Quiz state provider
  hooks/           Timer hook
  pages/           Main app pages
  services/        PDF, DOCX, parser, and storage services
  utils/           Constants, helpers, regex utilities
```

## Supported Question Format

The parser is designed for common MCQ formats such as:

```text
1. What is React?
a) A JavaScript library
b) A database
c) An operating system
d) A browser
Answer: a
```

## Author

Created by Ishant Kshirsagar.
