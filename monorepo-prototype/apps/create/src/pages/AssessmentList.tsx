import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Table, Badge, Card } from '@monorepo-prototype/design-system';
import type { Assessment, AssessmentStatus } from '@monorepo-prototype/types';

// Mock data for demo
const mockAssessments: Assessment[] = [
  {
    id: '1',
    title: 'Geography Quiz - Chapter 5',
    description: 'Test your knowledge of world capitals and landmarks.',
    status: 'published',
    questions: [
      { questionId: '1', order: 1, points: 10 },
      { questionId: '5', order: 2, points: 10 },
    ],
    settings: {
      timeLimit: 30,
      shuffleQuestions: true,
      shuffleOptions: true,
      showResults: true,
      allowRetake: false,
      maxAttempts: 1,
      passingScore: 70,
    },
    totalPoints: 20,
    createdBy: 'teacher-1',
    createdAt: '2024-01-20T10:00:00Z',
    updatedAt: '2024-01-22T14:30:00Z',
  },
  {
    id: '2',
    title: 'Science Fundamentals',
    description: 'Comprehensive test covering basic science concepts.',
    status: 'draft',
    questions: [
      { questionId: '2', order: 1, points: 5 },
      { questionId: '4', order: 2, points: 20 },
    ],
    settings: {
      timeLimit: 45,
      shuffleQuestions: false,
      shuffleOptions: false,
      showResults: true,
      allowRetake: true,
      maxAttempts: 3,
      passingScore: 60,
    },
    totalPoints: 25,
    createdBy: 'teacher-1',
    createdAt: '2024-01-21T09:00:00Z',
    updatedAt: '2024-01-21T09:00:00Z',
  },
  {
    id: '3',
    title: 'Math Assessment - Algebra',
    description: 'Test algebraic problem-solving skills.',
    status: 'published',
    questions: [
      { questionId: '3', order: 1, points: 5 },
    ],
    settings: {
      timeLimit: 60,
      shuffleQuestions: true,
      shuffleOptions: false,
      showResults: false,
      allowRetake: false,
      maxAttempts: 1,
      passingScore: 80,
    },
    totalPoints: 5,
    createdBy: 'teacher-2',
    createdAt: '2024-01-19T08:00:00Z',
    updatedAt: '2024-01-25T11:00:00Z',
  },
  {
    id: '4',
    title: 'English Literature Essay',
    description: 'Essay-based assessment on classic literature.',
    status: 'draft',
    questions: [
      { questionId: '4', order: 1, points: 20 },
    ],
    settings: {
      shuffleQuestions: false,
      shuffleOptions: false,
      showResults: true,
      allowRetake: true,
      maxAttempts: 2,
    },
    totalPoints: 20,
    createdBy: 'teacher-1',
    createdAt: '2024-01-23T13:00:00Z',
    updatedAt: '2024-01-23T13:00:00Z',
  },
  {
    id: '5',
    title: 'History Final Exam',
    description: 'End of semester history examination.',
    status: 'archived',
    questions: [
      { questionId: '1', order: 1, points: 10 },
      { questionId: '2', order: 2, points: 5 },
      { questionId: '3', order: 3, points: 5 },
      { questionId: '4', order: 4, points: 20 },
      { questionId: '5', order: 5, points: 10 },
    ],
    settings: {
      timeLimit: 120,
      shuffleQuestions: true,
      shuffleOptions: true,
      showResults: false,
      allowRetake: false,
      maxAttempts: 1,
      passingScore: 65,
    },
    totalPoints: 50,
    createdBy: 'teacher-3',
    createdAt: '2024-01-10T09:00:00Z',
    updatedAt: '2024-01-15T16:00:00Z',
  },
];

const statusLabels: Record<AssessmentStatus, string> = {
  draft: 'Draft',
  published: 'Published',
  archived: 'Archived',
};

const statusBadgeVariants: Record<AssessmentStatus, 'warning' | 'success' | 'default'> = {
  draft: 'warning',
  published: 'success',
  archived: 'default',
};

export function AssessmentList() {
  const navigate = useNavigate();
  const [assessments] = useState<Assessment[]>(mockAssessments);

  const columns = [
    {
      key: 'title',
      header: 'Title',
      render: (assessment: Assessment) => (
        <div>
          <div className="font-medium text-gray-900">{assessment.title}</div>
          <div className="text-sm text-gray-500 truncate max-w-md">
            {assessment.description}
          </div>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (assessment: Assessment) => (
        <Badge variant={statusBadgeVariants[assessment.status]}>
          {statusLabels[assessment.status]}
        </Badge>
      ),
    },
    {
      key: 'questions',
      header: 'Questions',
      render: (assessment: Assessment) => (
        <span className="font-medium">{assessment.questions.length}</span>
      ),
    },
    {
      key: 'totalPoints',
      header: 'Total Points',
      render: (assessment: Assessment) => (
        <span className="font-medium">{assessment.totalPoints}</span>
      ),
    },
    {
      key: 'timeLimit',
      header: 'Time Limit',
      render: (assessment: Assessment) => (
        <span className="text-gray-500">
          {assessment.settings.timeLimit
            ? `${assessment.settings.timeLimit} min`
            : 'No limit'}
        </span>
      ),
    },
    {
      key: 'updatedAt',
      header: 'Last Updated',
      render: (assessment: Assessment) => (
        <span className="text-gray-500">
          {new Date(assessment.updatedAt).toLocaleDateString()}
        </span>
      ),
    },
  ];

  const handleRowClick = (assessment: Assessment) => {
    navigate(`/create/assessments/${assessment.id}`);
  };

  const draftCount = assessments.filter((a) => a.status === 'draft').length;
  const publishedCount = assessments.filter((a) => a.status === 'published').length;

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Assessments</h1>
          <p className="text-gray-500 mt-1">
            Create and manage your assessments
          </p>
        </div>
        <Link to="/create/assessments/new">
          <Button>Create Assessment</Button>
        </Link>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <Card>
          <div className="text-center">
            <div className="text-3xl font-bold text-gray-900">
              {assessments.length}
            </div>
            <div className="text-sm text-gray-500">Total Assessments</div>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600">
              {publishedCount}
            </div>
            <div className="text-sm text-gray-500">Published</div>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <div className="text-3xl font-bold text-yellow-600">
              {draftCount}
            </div>
            <div className="text-sm text-gray-500">Drafts</div>
          </div>
        </Card>
      </div>

      <Card padding="none">
        <Table
          columns={columns}
          data={assessments}
          keyField="id"
          onRowClick={handleRowClick}
          emptyMessage="No assessments found. Create your first assessment to get started."
        />
      </Card>

      <div className="mt-4 text-sm text-gray-500">
        Showing {assessments.length} assessment{assessments.length !== 1 ? 's' : ''}
      </div>
    </div>
  );
}

export default AssessmentList;
