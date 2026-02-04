import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Table, Badge, Card } from '@monorepo-prototype/design-system';
import type { Question, QuestionType } from '@monorepo-prototype/types';

// Mock data for demo
const mockQuestions: Question[] = [
  {
    id: '1',
    type: 'multiple-choice',
    text: 'What is the capital of France?',
    points: 10,
    options: [
      { id: 'a', text: 'London', isCorrect: false },
      { id: 'b', text: 'Paris', isCorrect: true },
      { id: 'c', text: 'Berlin', isCorrect: false },
      { id: 'd', text: 'Madrid', isCorrect: false },
    ],
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
  },
  {
    id: '2',
    type: 'true-false',
    text: 'The Earth is flat.',
    points: 5,
    correctAnswer: false,
    createdAt: '2024-01-16T09:30:00Z',
    updatedAt: '2024-01-16T09:30:00Z',
  },
  {
    id: '3',
    type: 'short-answer',
    text: 'What is 2 + 2?',
    points: 5,
    correctAnswers: ['4', 'four', 'Four'],
    caseSensitive: false,
    createdAt: '2024-01-17T14:00:00Z',
    updatedAt: '2024-01-17T14:00:00Z',
  },
  {
    id: '4',
    type: 'essay',
    text: 'Describe the water cycle in your own words.',
    points: 20,
    rubric: 'Must include evaporation, condensation, and precipitation.',
    minWords: 100,
    maxWords: 500,
    createdAt: '2024-01-18T11:00:00Z',
    updatedAt: '2024-01-18T11:00:00Z',
  },
  {
    id: '5',
    type: 'multiple-choice',
    text: 'Which planet is known as the Red Planet?',
    points: 10,
    options: [
      { id: 'a', text: 'Venus', isCorrect: false },
      { id: 'b', text: 'Mars', isCorrect: true },
      { id: 'c', text: 'Jupiter', isCorrect: false },
      { id: 'd', text: 'Saturn', isCorrect: false },
    ],
    createdAt: '2024-01-19T08:00:00Z',
    updatedAt: '2024-01-19T08:00:00Z',
  },
];

const typeLabels: Record<QuestionType, string> = {
  'multiple-choice': 'Multiple Choice',
  'true-false': 'True/False',
  'short-answer': 'Short Answer',
  essay: 'Essay',
};

const typeBadgeVariants: Record<QuestionType, 'primary' | 'success' | 'warning' | 'info'> = {
  'multiple-choice': 'primary',
  'true-false': 'success',
  'short-answer': 'warning',
  essay: 'info',
};

export function QuestionList() {
  const navigate = useNavigate();
  const [questions] = useState<Question[]>(mockQuestions);

  const columns = [
    {
      key: 'text',
      header: 'Question Text',
      render: (question: Question) => (
        <div className="max-w-md truncate" title={question.text}>
          {question.text}
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      render: (question: Question) => (
        <Badge variant={typeBadgeVariants[question.type]}>
          {typeLabels[question.type]}
        </Badge>
      ),
    },
    {
      key: 'points',
      header: 'Points',
      render: (question: Question) => (
        <span className="font-medium">{question.points}</span>
      ),
    },
    {
      key: 'updatedAt',
      header: 'Last Updated',
      render: (question: Question) => (
        <span className="text-gray-500">
          {new Date(question.updatedAt).toLocaleDateString()}
        </span>
      ),
    },
  ];

  const handleRowClick = (question: Question) => {
    navigate(`/create/questions/${question.id}`);
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Questions</h1>
          <p className="text-gray-500 mt-1">
            Manage your question bank for assessments
          </p>
        </div>
        <Link to="/create/questions/new">
          <Button>Create Question</Button>
        </Link>
      </div>

      <Card padding="none">
        <Table
          columns={columns}
          data={questions}
          keyField="id"
          onRowClick={handleRowClick}
          emptyMessage="No questions found. Create your first question to get started."
        />
      </Card>

      <div className="mt-4 text-sm text-gray-500">
        Showing {questions.length} question{questions.length !== 1 ? 's' : ''}
      </div>
    </div>
  );
}

export default QuestionList;
