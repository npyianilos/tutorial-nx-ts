export type AssignmentStatus = 'scheduled' | 'active' | 'closed';
export type SubmissionStatus = 'not-started' | 'in-progress' | 'submitted' | 'graded';

export interface Assignment {
  id: string;
  assessmentId: string;
  rosterId: string;
  title: string;
  instructions?: string;
  startDate: string;
  endDate: string;
  status: AssignmentStatus;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface QuestionResponse {
  questionId: string;
  answer: string | boolean | string[];
  answeredAt: string;
}

export interface QuestionResult {
  questionId: string;
  answer: string | boolean | string[];
  isCorrect: boolean | null;
  pointsEarned: number;
  feedback?: string;
}

export interface Submission {
  id: string;
  assignmentId: string;
  studentId: string;
  status: SubmissionStatus;
  responses: QuestionResponse[];
  results?: QuestionResult[];
  score?: number;
  maxScore?: number;
  percentage?: number;
  startedAt?: string;
  submittedAt?: string;
  gradedAt?: string;
  gradedBy?: string;
}

// Mock Assignments
export const assignments: Assignment[] = [
  {
    id: 'assign-1',
    assessmentId: 'assess-1',
    rosterId: 'roster-1',
    title: 'Math Basics Quiz - 5th Grade Period 1',
    instructions: 'Complete all questions. You have 15 minutes.',
    startDate: '2024-01-15T08:00:00Z',
    endDate: '2024-02-15T23:59:59Z',
    status: 'active',
    createdBy: 'user-2',
    createdAt: '2024-01-14T00:00:00Z',
    updatedAt: '2024-01-14T00:00:00Z',
  },
  {
    id: 'assign-2',
    assessmentId: 'assess-2',
    rosterId: 'roster-3',
    title: 'Geography Test - 7th Grade English',
    instructions: 'Answer all questions to the best of your ability.',
    startDate: '2024-01-20T08:00:00Z',
    endDate: '2024-02-20T23:59:59Z',
    status: 'active',
    createdBy: 'user-2',
    createdAt: '2024-01-19T00:00:00Z',
    updatedAt: '2024-01-19T00:00:00Z',
  },
  {
    id: 'assign-3',
    assessmentId: 'assess-6',
    rosterId: 'roster-5',
    title: 'True/False Quick Check - 10th Grade Biology',
    instructions: 'Quick check on various topics.',
    startDate: '2024-01-25T08:00:00Z',
    endDate: '2024-02-25T23:59:59Z',
    status: 'active',
    createdBy: 'user-2',
    createdAt: '2024-01-24T00:00:00Z',
    updatedAt: '2024-01-24T00:00:00Z',
  },
];

// Mock Submissions
export const submissions: Submission[] = [
  {
    id: 'sub-1',
    assignmentId: 'assign-1',
    studentId: 'student-1',
    status: 'graded',
    responses: [
      { questionId: 'q-1', answer: 'b', answeredAt: '2024-01-15T09:05:00Z' },
      { questionId: 'q-12', answer: '12', answeredAt: '2024-01-15T09:08:00Z' },
    ],
    results: [
      { questionId: 'q-1', answer: 'b', isCorrect: true, pointsEarned: 5 },
      { questionId: 'q-12', answer: '12', isCorrect: true, pointsEarned: 10 },
    ],
    score: 15,
    maxScore: 15,
    percentage: 100,
    startedAt: '2024-01-15T09:00:00Z',
    submittedAt: '2024-01-15T09:10:00Z',
    gradedAt: '2024-01-15T09:10:00Z',
  },
  {
    id: 'sub-2',
    assignmentId: 'assign-1',
    studentId: 'student-2',
    status: 'graded',
    responses: [
      { questionId: 'q-1', answer: 'c', answeredAt: '2024-01-15T10:05:00Z' },
      { questionId: 'q-12', answer: '12', answeredAt: '2024-01-15T10:08:00Z' },
    ],
    results: [
      { questionId: 'q-1', answer: 'c', isCorrect: false, pointsEarned: 0 },
      { questionId: 'q-12', answer: '12', isCorrect: true, pointsEarned: 10 },
    ],
    score: 10,
    maxScore: 15,
    percentage: 67,
    startedAt: '2024-01-15T10:00:00Z',
    submittedAt: '2024-01-15T10:10:00Z',
    gradedAt: '2024-01-15T10:10:00Z',
  },
  {
    id: 'sub-3',
    assignmentId: 'assign-1',
    studentId: 'student-3',
    status: 'in-progress',
    responses: [
      { questionId: 'q-1', answer: 'b', answeredAt: '2024-01-16T14:05:00Z' },
    ],
    startedAt: '2024-01-16T14:00:00Z',
  },
];
