import type { Assignment, Submission } from '@monorepo-prototype/types';

export const assignments: Assignment[] = [
  { id: 'assign-1', assessmentId: 'assess-1', rosterId: 'roster-1', title: 'Math Quiz Week 1', instructions: 'Complete all questions. Show your work.', startDate: '2024-01-15T00:00:00Z', endDate: '2024-01-22T23:59:59Z', status: 'closed', createdBy: 'user-2', createdAt: '2024-01-10T00:00:00Z', updatedAt: '2024-01-10T00:00:00Z' },
  { id: 'assign-2', assessmentId: 'assess-2', rosterId: 'roster-1', title: 'Geography Test', instructions: 'Answer all questions to the best of your ability.', startDate: '2024-02-01T00:00:00Z', endDate: '2024-02-20T23:59:59Z', status: 'active', createdBy: 'user-2', createdAt: '2024-01-20T00:00:00Z', updatedAt: '2024-01-20T00:00:00Z' },
  { id: 'assign-3', assessmentId: 'assess-3', rosterId: 'roster-2', title: 'Science Exam', instructions: 'This is a comprehensive exam. Take your time.', startDate: '2024-02-15T00:00:00Z', endDate: '2024-02-25T23:59:59Z', status: 'active', createdBy: 'user-2', createdAt: '2024-02-01T00:00:00Z', updatedAt: '2024-02-01T00:00:00Z' },
];

export const submissions: Submission[] = [
  { id: 'sub-1', assignmentId: 'assign-1', studentId: 'user-3', status: 'graded', responses: [{ questionId: 'q-1', answer: 'b', answeredAt: '2024-01-16T10:30:00Z' }], results: [{ questionId: 'q-1', answer: 'b', isCorrect: true, pointsEarned: 5 }], score: 15, maxScore: 15, percentage: 100, startedAt: '2024-01-16T10:00:00Z', submittedAt: '2024-01-16T10:30:00Z', gradedAt: '2024-01-17T09:00:00Z', gradedBy: 'user-2' },
];
