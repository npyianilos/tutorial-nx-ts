import type { Question, Assessment } from '@monorepo-prototype/types';

// Mock Questions
export const questions: Question[] = [
  { id: 'q-1', type: 'multiple-choice', text: 'What is 2 + 2?', points: 5, options: [{ id: 'a', text: '3', isCorrect: false }, { id: 'b', text: '4', isCorrect: true }, { id: 'c', text: '5', isCorrect: false }, { id: 'd', text: '6', isCorrect: false }], createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'q-2', type: 'multiple-choice', text: 'What is the capital of France?', points: 5, options: [{ id: 'a', text: 'London', isCorrect: false }, { id: 'b', text: 'Berlin', isCorrect: false }, { id: 'c', text: 'Paris', isCorrect: true }, { id: 'd', text: 'Madrid', isCorrect: false }], createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'q-3', type: 'multiple-choice', text: 'Which planet is known as the Red Planet?', points: 5, options: [{ id: 'a', text: 'Venus', isCorrect: false }, { id: 'b', text: 'Mars', isCorrect: true }, { id: 'c', text: 'Jupiter', isCorrect: false }, { id: 'd', text: 'Saturn', isCorrect: false }], createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'q-6', type: 'true-false', text: 'The Earth is flat.', points: 5, correctAnswer: false, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'q-7', type: 'true-false', text: 'Water boils at 100 degrees Celsius at sea level.', points: 5, correctAnswer: true, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'q-11', type: 'short-answer', text: 'What is the chemical symbol for water?', points: 10, correctAnswers: ['H2O', 'h2o'], caseSensitive: false, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'q-16', type: 'essay', text: 'Explain the causes and effects of climate change.', points: 25, rubric: 'Students should discuss at least 3 causes and 3 effects with supporting evidence.', minWords: 150, maxWords: 500, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
] as Question[];

// Mock Assessments
export const assessments: Assessment[] = [
  {
    id: 'assess-1',
    title: 'Math Basics Quiz',
    description: 'A quick quiz covering basic math concepts.',
    status: 'published',
    questions: [{ questionId: 'q-1', order: 1, points: 5 }],
    settings: { timeLimit: 15, shuffleQuestions: false, shuffleOptions: true, showResults: true, allowRetake: true, maxAttempts: 3, passingScore: 70 },
    totalPoints: 15,
    createdBy: 'user-2',
    createdAt: '2024-01-10T00:00:00Z',
    updatedAt: '2024-01-10T00:00:00Z',
  },
  {
    id: 'assess-2',
    title: 'Geography Test',
    description: 'Test your knowledge of world geography.',
    status: 'published',
    questions: [{ questionId: 'q-2', order: 1, points: 5 }, { questionId: 'q-6', order: 2, points: 5 }],
    settings: { timeLimit: 20, shuffleQuestions: true, shuffleOptions: true, showResults: true, allowRetake: false },
    totalPoints: 15,
    createdBy: 'user-2',
    createdAt: '2024-01-11T00:00:00Z',
    updatedAt: '2024-01-11T00:00:00Z',
  },
  {
    id: 'assess-3',
    title: 'Science Exam',
    description: 'Covers biology, chemistry, and physics concepts.',
    status: 'draft',
    questions: [{ questionId: 'q-3', order: 1, points: 5 }, { questionId: 'q-7', order: 2, points: 5 }, { questionId: 'q-11', order: 3, points: 10 }],
    settings: { timeLimit: 60, shuffleQuestions: false, shuffleOptions: true, showResults: true, allowRetake: true, maxAttempts: 2, passingScore: 60 },
    totalPoints: 50,
    createdBy: 'user-2',
    createdAt: '2024-01-12T00:00:00Z',
    updatedAt: '2024-01-12T00:00:00Z',
  },
];
