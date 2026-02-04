import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Button,
  Badge,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from '@monorepo-prototype/design-system';
import type { SubmissionStatus } from '@monorepo-prototype/types';

// Student assignment type with display data
interface StudentAssignment {
  id: string;
  assignmentId: string;
  title: string;
  assessmentName: string;
  teacherName: string;
  dueDate: string;
  status: SubmissionStatus;
  score?: number;
  maxScore?: number;
  startedAt?: string;
  submittedAt?: string;
}

// Mock data for student assignments
const mockStudentAssignments: StudentAssignment[] = [
  {
    id: 'sub-1',
    assignmentId: 'assign-1',
    title: 'Math Quiz - Chapter 5',
    assessmentName: 'Basic Algebra Quiz',
    teacherName: 'Mrs. Johnson',
    dueDate: '2024-01-20T23:59:59Z',
    status: 'in-progress',
    startedAt: '2024-01-18T10:30:00Z',
  },
  {
    id: 'sub-2',
    assignmentId: 'assign-2',
    title: 'Science Test - Cell Biology',
    assessmentName: 'Cell Biology Unit Test',
    teacherName: 'Mr. Smith',
    dueDate: '2024-01-25T23:59:59Z',
    status: 'not-started',
  },
  {
    id: 'sub-3',
    assignmentId: 'assign-3',
    title: 'English Essay - Shakespeare',
    assessmentName: 'Shakespeare Analysis Essay',
    teacherName: 'Ms. Davis',
    dueDate: '2024-01-12T23:59:59Z',
    status: 'graded',
    score: 85,
    maxScore: 100,
    submittedAt: '2024-01-11T14:22:00Z',
  },
  {
    id: 'sub-4',
    assignmentId: 'assign-4',
    title: 'History Quiz - American Revolution',
    assessmentName: 'American Revolution Quiz',
    teacherName: 'Mr. Williams',
    dueDate: '2024-01-19T23:59:59Z',
    status: 'submitted',
    submittedAt: '2024-01-19T11:45:00Z',
  },
  {
    id: 'sub-5',
    assignmentId: 'assign-5',
    title: 'Chemistry Lab Report',
    assessmentName: 'Lab Report - Chemical Reactions',
    teacherName: 'Dr. Brown',
    dueDate: '2024-01-22T23:59:59Z',
    status: 'not-started',
  },
];

const getStatusBadgeVariant = (
  status: SubmissionStatus
): 'default' | 'primary' | 'warning' | 'success' => {
  switch (status) {
    case 'not-started':
      return 'default';
    case 'in-progress':
      return 'warning';
    case 'submitted':
      return 'primary';
    case 'graded':
      return 'success';
    default:
      return 'default';
  }
};

const getStatusLabel = (status: SubmissionStatus): string => {
  switch (status) {
    case 'not-started':
      return 'Not Started';
    case 'in-progress':
      return 'In Progress';
    case 'submitted':
      return 'Submitted';
    case 'graded':
      return 'Graded';
    default:
      return status;
  }
};

const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
};

const getDueDateStatus = (
  dueDate: string,
  status: SubmissionStatus
): 'overdue' | 'due-soon' | 'normal' => {
  if (status === 'graded' || status === 'submitted') {
    return 'normal';
  }

  const now = new Date();
  const due = new Date(dueDate);
  const hoursUntilDue = (due.getTime() - now.getTime()) / (1000 * 60 * 60);

  if (hoursUntilDue < 0) {
    return 'overdue';
  }
  if (hoursUntilDue < 24) {
    return 'due-soon';
  }
  return 'normal';
};

export function StudentAssignmentList() {
  const navigate = useNavigate();

  const handleStartAssignment = (assignmentId: string) => {
    navigate(`/delivery/take/${assignmentId}`);
  };

  const handleContinueAssignment = (assignmentId: string) => {
    navigate(`/delivery/take/${assignmentId}`);
  };

  const handleViewResults = (assignmentId: string) => {
    // Navigate to results page
    console.log('View results for:', assignmentId);
  };

  const renderActionButton = (assignment: StudentAssignment) => {
    switch (assignment.status) {
      case 'not-started':
        return (
          <Button
            size="sm"
            onClick={() => handleStartAssignment(assignment.assignmentId)}
          >
            Start
          </Button>
        );
      case 'in-progress':
        return (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => handleContinueAssignment(assignment.assignmentId)}
          >
            Continue
          </Button>
        );
      case 'submitted':
        return (
          <Button size="sm" variant="outline" disabled>
            Awaiting Grade
          </Button>
        );
      case 'graded':
        return (
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleViewResults(assignment.assignmentId)}
          >
            View Results
          </Button>
        );
      default:
        return null;
    }
  };

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle>My Assignments</CardTitle>
        </CardHeader>
        <CardContent>
          {mockStudentAssignments.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              You have no assignments at this time.
            </div>
          ) : (
            <div className="space-y-4">
              {mockStudentAssignments.map((assignment) => {
                const dueDateStatus = getDueDateStatus(
                  assignment.dueDate,
                  assignment.status
                );

                return (
                  <div
                    key={assignment.id}
                    className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-medium text-gray-900">
                            {assignment.title}
                          </h3>
                          <Badge
                            variant={getStatusBadgeVariant(assignment.status)}
                          >
                            {getStatusLabel(assignment.status)}
                          </Badge>
                        </div>

                        <div className="text-sm text-gray-600 space-y-1">
                          <p>
                            <span className="font-medium">Assessment:</span>{' '}
                            {assignment.assessmentName}
                          </p>
                          <p>
                            <span className="font-medium">Teacher:</span>{' '}
                            {assignment.teacherName}
                          </p>
                          <p
                            className={`${
                              dueDateStatus === 'overdue'
                                ? 'text-red-600 font-medium'
                                : dueDateStatus === 'due-soon'
                                  ? 'text-yellow-600 font-medium'
                                  : ''
                            }`}
                          >
                            <span className="font-medium">Due:</span>{' '}
                            {formatDate(assignment.dueDate)}
                            {dueDateStatus === 'overdue' && ' (Overdue)'}
                            {dueDateStatus === 'due-soon' && ' (Due Soon)'}
                          </p>

                          {assignment.status === 'graded' &&
                            assignment.score !== undefined && (
                              <p className="text-green-600 font-medium">
                                Score: {assignment.score}/{assignment.maxScore}{' '}
                                (
                                {Math.round(
                                  (assignment.score / assignment.maxScore!) *
                                    100
                                )}
                                %)
                              </p>
                            )}

                          {assignment.submittedAt && (
                            <p className="text-gray-500">
                              <span className="font-medium">Submitted:</span>{' '}
                              {formatDate(assignment.submittedAt)}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="ml-4">
                        {renderActionButton(assignment)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default StudentAssignmentList;
