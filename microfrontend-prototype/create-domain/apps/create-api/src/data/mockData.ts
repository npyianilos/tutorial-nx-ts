export type QuestionType = 'multiple-choice' | 'true-false' | 'short-answer' | 'essay';

export interface MultipleChoiceOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface Question {
  id: string;
  type: QuestionType;
  text: string;
  points: number;
  options?: MultipleChoiceOption[];
  correctAnswer?: boolean;
  correctAnswers?: string[];
  caseSensitive?: boolean;
  rubric?: string;
  minWords?: number;
  maxWords?: number;
  createdAt: string;
  updatedAt: string;
}

export interface AssessmentSettings {
  timeLimit?: number;
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
  showResults: boolean;
  allowRetake: boolean;
  maxAttempts?: number;
  passingScore?: number;
}

export interface AssessmentQuestion {
  questionId: string;
  order: number;
  points: number;
}

export interface Assessment {
  id: string;
  title: string;
  description: string;
  status: 'draft' | 'published' | 'archived';
  questions: AssessmentQuestion[];
  settings: AssessmentSettings;
  totalPoints: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

// Mock Questions
export const questions: Question[] = [
  // Multiple Choice Questions
  { id: 'q-1', type: 'multiple-choice', text: 'What is 2 + 2?', points: 5, options: [{ id: 'a', text: '3', isCorrect: false }, { id: 'b', text: '4', isCorrect: true }, { id: 'c', text: '5', isCorrect: false }, { id: 'd', text: '6', isCorrect: false }], createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'q-2', type: 'multiple-choice', text: 'What is the capital of France?', points: 5, options: [{ id: 'a', text: 'London', isCorrect: false }, { id: 'b', text: 'Berlin', isCorrect: false }, { id: 'c', text: 'Paris', isCorrect: true }, { id: 'd', text: 'Madrid', isCorrect: false }], createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'q-3', type: 'multiple-choice', text: 'Which planet is known as the Red Planet?', points: 5, options: [{ id: 'a', text: 'Venus', isCorrect: false }, { id: 'b', text: 'Mars', isCorrect: true }, { id: 'c', text: 'Jupiter', isCorrect: false }, { id: 'd', text: 'Saturn', isCorrect: false }], createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'q-4', type: 'multiple-choice', text: 'What is the largest ocean on Earth?', points: 5, options: [{ id: 'a', text: 'Atlantic Ocean', isCorrect: false }, { id: 'b', text: 'Indian Ocean', isCorrect: false }, { id: 'c', text: 'Pacific Ocean', isCorrect: true }, { id: 'd', text: 'Arctic Ocean', isCorrect: false }], createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'q-5', type: 'multiple-choice', text: 'Who wrote "Romeo and Juliet"?', points: 10, options: [{ id: 'a', text: 'Charles Dickens', isCorrect: false }, { id: 'b', text: 'William Shakespeare', isCorrect: true }, { id: 'c', text: 'Jane Austen', isCorrect: false }, { id: 'd', text: 'Mark Twain', isCorrect: false }], createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },

  // True/False Questions
  { id: 'q-6', type: 'true-false', text: 'The Earth is flat.', points: 5, correctAnswer: false, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'q-7', type: 'true-false', text: 'Water boils at 100 degrees Celsius at sea level.', points: 5, correctAnswer: true, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'q-8', type: 'true-false', text: 'The sun revolves around the Earth.', points: 5, correctAnswer: false, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'q-9', type: 'true-false', text: 'Humans have 206 bones in their body.', points: 5, correctAnswer: true, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'q-10', type: 'true-false', text: 'Lightning never strikes the same place twice.', points: 5, correctAnswer: false, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },

  // Short Answer Questions
  { id: 'q-11', type: 'short-answer', text: 'What is the chemical symbol for water?', points: 10, correctAnswers: ['H2O', 'h2o'], caseSensitive: false, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'q-12', type: 'short-answer', text: 'What is the square root of 144?', points: 10, correctAnswers: ['12', 'twelve'], caseSensitive: false, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'q-13', type: 'short-answer', text: 'Name the process by which plants make their food.', points: 10, correctAnswers: ['photosynthesis', 'Photosynthesis'], caseSensitive: false, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'q-14', type: 'short-answer', text: 'What year did World War II end?', points: 10, correctAnswers: ['1945'], caseSensitive: false, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'q-15', type: 'short-answer', text: 'What is the formula for the area of a circle?', points: 15, correctAnswers: ['πr²', 'pi*r^2', 'pi r squared', 'πr^2'], caseSensitive: false, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },

  // Essay Questions
  { id: 'q-16', type: 'essay', text: 'Explain the causes and effects of climate change.', points: 25, rubric: 'Students should discuss at least 3 causes and 3 effects with supporting evidence.', minWords: 150, maxWords: 500, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'q-17', type: 'essay', text: 'Describe the significance of the American Revolution.', points: 25, rubric: 'Include key events, figures, and long-term impacts on democracy.', minWords: 200, maxWords: 600, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'q-18', type: 'essay', text: 'Analyze the themes in "To Kill a Mockingbird".', points: 30, rubric: 'Discuss at least 2 major themes with specific examples from the text.', minWords: 250, maxWords: 750, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'q-19', type: 'essay', text: 'Compare and contrast mitosis and meiosis.', points: 20, rubric: 'Include diagrams if possible. Discuss purposes, stages, and outcomes.', minWords: 150, maxWords: 400, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'q-20', type: 'essay', text: 'Discuss the impact of social media on modern society.', points: 25, rubric: 'Consider both positive and negative aspects with real-world examples.', minWords: 200, maxWords: 500, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
];

// Mock Assessments
export const assessments: Assessment[] = [
  {
    id: 'assess-1',
    title: 'Math Basics Quiz',
    description: 'A quick quiz covering basic math concepts.',
    status: 'published',
    questions: [
      { questionId: 'q-1', order: 1, points: 5 },
      { questionId: 'q-12', order: 2, points: 10 },
    ],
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
    questions: [
      { questionId: 'q-2', order: 1, points: 5 },
      { questionId: 'q-4', order: 2, points: 5 },
      { questionId: 'q-6', order: 3, points: 5 },
    ],
    settings: { timeLimit: 20, shuffleQuestions: true, shuffleOptions: true, showResults: true, allowRetake: false },
    totalPoints: 15,
    createdBy: 'user-2',
    createdAt: '2024-01-11T00:00:00Z',
    updatedAt: '2024-01-11T00:00:00Z',
  },
  {
    id: 'assess-3',
    title: 'Science Comprehensive Exam',
    description: 'Covers biology, chemistry, and physics concepts.',
    status: 'published',
    questions: [
      { questionId: 'q-3', order: 1, points: 5 },
      { questionId: 'q-7', order: 2, points: 5 },
      { questionId: 'q-11', order: 3, points: 10 },
      { questionId: 'q-13', order: 4, points: 10 },
      { questionId: 'q-19', order: 5, points: 20 },
    ],
    settings: { timeLimit: 60, shuffleQuestions: false, shuffleOptions: true, showResults: true, allowRetake: true, maxAttempts: 2, passingScore: 60 },
    totalPoints: 50,
    createdBy: 'user-2',
    createdAt: '2024-01-12T00:00:00Z',
    updatedAt: '2024-01-12T00:00:00Z',
  },
  {
    id: 'assess-4',
    title: 'History Essay Exam',
    description: 'Essay-based exam on historical events.',
    status: 'draft',
    questions: [
      { questionId: 'q-14', order: 1, points: 10 },
      { questionId: 'q-17', order: 2, points: 25 },
    ],
    settings: { timeLimit: 45, shuffleQuestions: false, shuffleOptions: false, showResults: false, allowRetake: false },
    totalPoints: 35,
    createdBy: 'user-2',
    createdAt: '2024-01-13T00:00:00Z',
    updatedAt: '2024-01-13T00:00:00Z',
  },
  {
    id: 'assess-5',
    title: 'Literature Analysis',
    description: 'Analyze major works of literature.',
    status: 'published',
    questions: [
      { questionId: 'q-5', order: 1, points: 10 },
      { questionId: 'q-18', order: 2, points: 30 },
    ],
    settings: { timeLimit: 90, shuffleQuestions: false, shuffleOptions: false, showResults: true, allowRetake: true, maxAttempts: 1, passingScore: 75 },
    totalPoints: 40,
    createdBy: 'user-2',
    createdAt: '2024-01-14T00:00:00Z',
    updatedAt: '2024-01-14T00:00:00Z',
  },
  {
    id: 'assess-6',
    title: 'True/False Quick Check',
    description: 'Quick true/false questions on various topics.',
    status: 'published',
    questions: [
      { questionId: 'q-6', order: 1, points: 5 },
      { questionId: 'q-7', order: 2, points: 5 },
      { questionId: 'q-8', order: 3, points: 5 },
      { questionId: 'q-9', order: 4, points: 5 },
      { questionId: 'q-10', order: 5, points: 5 },
    ],
    settings: { timeLimit: 10, shuffleQuestions: true, shuffleOptions: false, showResults: true, allowRetake: true, maxAttempts: 5, passingScore: 60 },
    totalPoints: 25,
    createdBy: 'user-2',
    createdAt: '2024-01-15T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z',
  },
  {
    id: 'assess-7',
    title: 'Social Studies Final',
    description: 'Final exam covering social studies topics.',
    status: 'draft',
    questions: [
      { questionId: 'q-2', order: 1, points: 5 },
      { questionId: 'q-14', order: 2, points: 10 },
      { questionId: 'q-17', order: 3, points: 25 },
      { questionId: 'q-20', order: 4, points: 25 },
    ],
    settings: { timeLimit: 120, shuffleQuestions: false, shuffleOptions: true, showResults: false, allowRetake: false },
    totalPoints: 65,
    createdBy: 'user-2',
    createdAt: '2024-01-16T00:00:00Z',
    updatedAt: '2024-01-16T00:00:00Z',
  },
  {
    id: 'assess-8',
    title: 'Biology Unit Test',
    description: 'Unit test on cell biology and genetics.',
    status: 'published',
    questions: [
      { questionId: 'q-9', order: 1, points: 5 },
      { questionId: 'q-13', order: 2, points: 10 },
      { questionId: 'q-19', order: 3, points: 20 },
    ],
    settings: { timeLimit: 45, shuffleQuestions: false, shuffleOptions: true, showResults: true, allowRetake: true, maxAttempts: 2, passingScore: 65 },
    totalPoints: 35,
    createdBy: 'user-2',
    createdAt: '2024-01-17T00:00:00Z',
    updatedAt: '2024-01-17T00:00:00Z',
  },
  {
    id: 'assess-9',
    title: 'Chemistry Pop Quiz',
    description: 'Quick chemistry concepts quiz.',
    status: 'published',
    questions: [
      { questionId: 'q-7', order: 1, points: 5 },
      { questionId: 'q-11', order: 2, points: 10 },
    ],
    settings: { timeLimit: 10, shuffleQuestions: true, shuffleOptions: false, showResults: true, allowRetake: true, maxAttempts: 3 },
    totalPoints: 15,
    createdBy: 'user-2',
    createdAt: '2024-01-18T00:00:00Z',
    updatedAt: '2024-01-18T00:00:00Z',
  },
  {
    id: 'assess-10',
    title: 'Mixed Review Assessment',
    description: 'Review assessment with various question types.',
    status: 'archived',
    questions: [
      { questionId: 'q-1', order: 1, points: 5 },
      { questionId: 'q-6', order: 2, points: 5 },
      { questionId: 'q-11', order: 3, points: 10 },
      { questionId: 'q-16', order: 4, points: 25 },
    ],
    settings: { timeLimit: 60, shuffleQuestions: false, shuffleOptions: true, showResults: true, allowRetake: false },
    totalPoints: 45,
    createdBy: 'user-2',
    createdAt: '2024-01-19T00:00:00Z',
    updatedAt: '2024-01-19T00:00:00Z',
  },
];
