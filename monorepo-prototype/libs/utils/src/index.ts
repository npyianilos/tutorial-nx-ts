import type {
  Question,
  QuestionResponse,
  QuestionResult,
  MultipleChoiceQuestion,
  TrueFalseQuestion,
  ShortAnswerQuestion,
} from '@monorepo-prototype/types';

// ID Generation
export function generateId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 9)}`;
}

// Date Formatting
export function formatDate(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatTime(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

// Scoring Functions
export function gradeQuestion(
  question: Question,
  response: QuestionResponse
): QuestionResult {
  const baseResult: QuestionResult = {
    questionId: question.id,
    answer: response.answer,
    isCorrect: null,
    pointsEarned: 0,
  };

  switch (question.type) {
    case 'multiple-choice': {
      const mcQuestion = question as MultipleChoiceQuestion;
      const correctOption = mcQuestion.options.find((o) => o.isCorrect);
      const isCorrect = correctOption?.id === response.answer;
      return {
        ...baseResult,
        isCorrect,
        pointsEarned: isCorrect ? question.points : 0,
      };
    }

    case 'true-false': {
      const tfQuestion = question as TrueFalseQuestion;
      const isCorrect = tfQuestion.correctAnswer === response.answer;
      return {
        ...baseResult,
        isCorrect,
        pointsEarned: isCorrect ? question.points : 0,
      };
    }

    case 'short-answer': {
      const saQuestion = question as ShortAnswerQuestion;
      const studentAnswer = String(response.answer).trim();
      const isCorrect = saQuestion.correctAnswers.some((correct) =>
        saQuestion.caseSensitive
          ? correct.trim() === studentAnswer
          : correct.trim().toLowerCase() === studentAnswer.toLowerCase()
      );
      return {
        ...baseResult,
        isCorrect,
        pointsEarned: isCorrect ? question.points : 0,
      };
    }

    case 'essay':
      // Essays require manual grading
      return {
        ...baseResult,
        isCorrect: null,
        pointsEarned: 0,
        feedback: 'Pending manual review',
      };

    default:
      return baseResult;
  }
}

export function calculateScore(
  questions: Question[],
  responses: QuestionResponse[]
): {
  results: QuestionResult[];
  score: number;
  maxScore: number;
  percentage: number;
} {
  const questionMap = new Map(questions.map((q) => [q.id, q]));
  const results: QuestionResult[] = [];
  let score = 0;
  let maxScore = 0;

  for (const response of responses) {
    const question = questionMap.get(response.questionId);
    if (question) {
      const result = gradeQuestion(question, response);
      results.push(result);
      score += result.pointsEarned;
      maxScore += question.points;
    }
  }

  return {
    results,
    score,
    maxScore,
    percentage: maxScore > 0 ? Math.round((score / maxScore) * 100) : 0,
  };
}

// Validators
export type ValidationResult = { valid: true } | { valid: false; message: string };

export function required(value: unknown, fieldName = 'Field'): ValidationResult {
  if (value === null || value === undefined || value === '') {
    return { valid: false, message: `${fieldName} is required` };
  }
  if (typeof value === 'string' && value.trim() === '') {
    return { valid: false, message: `${fieldName} is required` };
  }
  return { valid: true };
}

export function email(value: string): ValidationResult {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(value)) {
    return { valid: false, message: 'Invalid email address' };
  }
  return { valid: true };
}

export function minLength(value: string, min: number, fieldName = 'Field'): ValidationResult {
  if (value.length < min) {
    return { valid: false, message: `${fieldName} must be at least ${min} characters` };
  }
  return { valid: true };
}

export function maxLength(value: string, max: number, fieldName = 'Field'): ValidationResult {
  if (value.length > max) {
    return { valid: false, message: `${fieldName} must be at most ${max} characters` };
  }
  return { valid: true };
}

export function validate(
  value: unknown,
  validators: ((v: unknown) => ValidationResult)[]
): ValidationResult {
  for (const validator of validators) {
    const result = validator(value);
    if (!result.valid) {
      return result;
    }
  }
  return { valid: true };
}

// String Utilities
export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength - 3) + '...';
}

export function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

// Array Utilities
export function groupBy<T, K extends string | number>(
  items: T[],
  keyFn: (item: T) => K
): Record<K, T[]> {
  return items.reduce(
    (acc, item) => {
      const key = keyFn(item);
      if (!acc[key]) {
        acc[key] = [];
      }
      acc[key].push(item);
      return acc;
    },
    {} as Record<K, T[]>
  );
}

export function sortBy<T>(items: T[], keyFn: (item: T) => string | number, desc = false): T[] {
  return [...items].sort((a, b) => {
    const aVal = keyFn(a);
    const bVal = keyFn(b);
    if (aVal < bVal) return desc ? 1 : -1;
    if (aVal > bVal) return desc ? -1 : 1;
    return 0;
  });
}

// Class Name Utility
export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}
