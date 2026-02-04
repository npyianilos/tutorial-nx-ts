import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardContent, Badge, Button, Table } from '@monorepo-prototype/design-system';
import type { Column } from '@monorepo-prototype/design-system';
import type { SubmissionStatus } from '@monorepo-prototype/types';

// Types for assignment report data
interface StudentSubmission {
  id: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  status: SubmissionStatus;
  score: number | null;
  maxScore: number;
  percentage: number | null;
  submittedAt: string | null;
  gradedAt: string | null;
}

interface AssignmentDetails {
  id: string;
  title: string;
  rosterName: string;
  totalStudents: number;
  submittedCount: number;
  gradedCount: number;
  averageScore: number;
  highestScore: number;
  lowestScore: number;
  maxScore: number;
  dueDate: string;
  startDate: string;
}

// Mock data
const mockAssignmentDetails: Record<string, AssignmentDetails> = {
  '1': {
    id: '1',
    title: 'Chapter 5 Quiz',
    rosterName: 'Math 101 - Period 1',
    totalStudents: 25,
    submittedCount: 23,
    gradedCount: 23,
    averageScore: 85,
    highestScore: 100,
    lowestScore: 52,
    maxScore: 100,
    dueDate: '2024-01-15',
    startDate: '2024-01-10',
  },
  '2': {
    id: '2',
    title: 'Midterm Exam',
    rosterName: 'Math 101 - Period 2',
    totalStudents: 28,
    submittedCount: 28,
    gradedCount: 25,
    averageScore: 78,
    highestScore: 98,
    lowestScore: 45,
    maxScore: 100,
    dueDate: '2024-01-20',
    startDate: '2024-01-15',
  },
};

const mockStudentSubmissions: Record<string, StudentSubmission[]> = {
  '1': [
    { id: 's1', studentId: '101', studentName: 'Alice Johnson', studentEmail: 'alice@school.edu', status: 'graded', score: 95, maxScore: 100, percentage: 95, submittedAt: '2024-01-14T10:30:00Z', gradedAt: '2024-01-14T14:00:00Z' },
    { id: 's2', studentId: '102', studentName: 'Bob Smith', studentEmail: 'bob@school.edu', status: 'graded', score: 88, maxScore: 100, percentage: 88, submittedAt: '2024-01-14T11:15:00Z', gradedAt: '2024-01-14T14:30:00Z' },
    { id: 's3', studentId: '103', studentName: 'Carol Davis', studentEmail: 'carol@school.edu', status: 'graded', score: 100, maxScore: 100, percentage: 100, submittedAt: '2024-01-13T09:00:00Z', gradedAt: '2024-01-13T15:00:00Z' },
    { id: 's4', studentId: '104', studentName: 'David Wilson', studentEmail: 'david@school.edu', status: 'graded', score: 72, maxScore: 100, percentage: 72, submittedAt: '2024-01-14T14:45:00Z', gradedAt: '2024-01-14T16:00:00Z' },
    { id: 's5', studentId: '105', studentName: 'Emma Brown', studentEmail: 'emma@school.edu', status: 'graded', score: 52, maxScore: 100, percentage: 52, submittedAt: '2024-01-15T08:00:00Z', gradedAt: '2024-01-15T10:00:00Z' },
    { id: 's6', studentId: '106', studentName: 'Frank Miller', studentEmail: 'frank@school.edu', status: 'submitted', score: null, maxScore: 100, percentage: null, submittedAt: '2024-01-15T09:30:00Z', gradedAt: null },
    { id: 's7', studentId: '107', studentName: 'Grace Lee', studentEmail: 'grace@school.edu', status: 'not-started', score: null, maxScore: 100, percentage: null, submittedAt: null, gradedAt: null },
    { id: 's8', studentId: '108', studentName: 'Henry Taylor', studentEmail: 'henry@school.edu', status: 'graded', score: 91, maxScore: 100, percentage: 91, submittedAt: '2024-01-14T12:00:00Z', gradedAt: '2024-01-14T15:00:00Z' },
    { id: 's9', studentId: '109', studentName: 'Ivy Chen', studentEmail: 'ivy@school.edu', status: 'in-progress', score: null, maxScore: 100, percentage: null, submittedAt: null, gradedAt: null },
    { id: 's10', studentId: '110', studentName: 'Jack Anderson', studentEmail: 'jack@school.edu', status: 'graded', score: 85, maxScore: 100, percentage: 85, submittedAt: '2024-01-14T13:30:00Z', gradedAt: '2024-01-14T16:30:00Z' },
  ],
  '2': [
    { id: 's11', studentId: '201', studentName: 'Kate Martin', studentEmail: 'kate@school.edu', status: 'graded', score: 92, maxScore: 100, percentage: 92, submittedAt: '2024-01-19T10:00:00Z', gradedAt: '2024-01-20T09:00:00Z' },
    { id: 's12', studentId: '202', studentName: 'Liam Garcia', studentEmail: 'liam@school.edu', status: 'graded', score: 78, maxScore: 100, percentage: 78, submittedAt: '2024-01-19T11:00:00Z', gradedAt: '2024-01-20T09:30:00Z' },
    { id: 's13', studentId: '203', studentName: 'Mia Robinson', studentEmail: 'mia@school.edu', status: 'submitted', score: null, maxScore: 100, percentage: null, submittedAt: '2024-01-20T08:00:00Z', gradedAt: null },
  ],
};

// Helper function to get score color class
function getScoreColorClass(score: number | null): string {
  if (score === null) return 'text-gray-400';
  if (score >= 80) return 'text-green-600';
  if (score >= 60) return 'text-yellow-600';
  return 'text-red-600';
}

// Helper function to get status badge variant
function getStatusBadgeVariant(status: SubmissionStatus): 'success' | 'warning' | 'danger' | 'info' | 'default' {
  switch (status) {
    case 'graded':
      return 'success';
    case 'submitted':
      return 'info';
    case 'in-progress':
      return 'warning';
    case 'not-started':
    default:
      return 'default';
  }
}

// Helper function to format status
function formatStatus(status: SubmissionStatus): string {
  switch (status) {
    case 'graded':
      return 'Graded';
    case 'submitted':
      return 'Submitted';
    case 'in-progress':
      return 'In Progress';
    case 'not-started':
    default:
      return 'Not Started';
  }
}

// Score distribution component
function ScoreDistribution({ submissions }: { submissions: StudentSubmission[] }) {
  const gradedSubmissions = submissions.filter((s) => s.percentage !== null);
  const ranges = [
    { label: '90-100%', min: 90, max: 100, color: 'bg-green-500' },
    { label: '80-89%', min: 80, max: 89, color: 'bg-green-400' },
    { label: '70-79%', min: 70, max: 79, color: 'bg-yellow-500' },
    { label: '60-69%', min: 60, max: 69, color: 'bg-yellow-400' },
    { label: 'Below 60%', min: 0, max: 59, color: 'bg-red-500' },
  ];

  const distribution = ranges.map((range) => ({
    ...range,
    count: gradedSubmissions.filter((s) => s.percentage! >= range.min && s.percentage! <= range.max).length,
  }));

  const maxCount = Math.max(...distribution.map((d) => d.count), 1);

  return (
    <div className="space-y-2">
      {distribution.map((item) => (
        <div key={item.label} className="flex items-center gap-3">
          <span className="text-sm text-gray-600 w-20">{item.label}</span>
          <div className="flex-1 bg-gray-200 rounded-full h-4">
            <div
              className={`h-4 rounded-full ${item.color}`}
              style={{ width: `${(item.count / maxCount) * 100}%` }}
            />
          </div>
          <span className="text-sm font-medium text-gray-700 w-8">{item.count}</span>
        </div>
      ))}
    </div>
  );
}

export function AssignmentReport() {
  const { id } = useParams<{ id: string }>();
  const [isLoading, setIsLoading] = useState(true);
  const [assignment, setAssignment] = useState<AssignmentDetails | null>(null);
  const [submissions, setSubmissions] = useState<StudentSubmission[]>([]);
  const [statusFilter, setStatusFilter] = useState<SubmissionStatus | 'all'>('all');

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      await new Promise((resolve) => setTimeout(resolve, 500));

      const assignmentId = id || '1';
      setAssignment(mockAssignmentDetails[assignmentId] || mockAssignmentDetails['1']);
      setSubmissions(mockStudentSubmissions[assignmentId] || mockStudentSubmissions['1']);
      setIsLoading(false);
    };
    loadData();
  }, [id]);

  const filteredSubmissions = statusFilter === 'all'
    ? submissions
    : submissions.filter((s) => s.status === statusFilter);

  const columns: Column<StudentSubmission>[] = [
    {
      key: 'studentName',
      header: 'Student',
      render: (item) => (
        <div>
          <div className="font-medium text-gray-900">{item.studentName}</div>
          <div className="text-sm text-gray-500">{item.studentEmail}</div>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (item) => (
        <Badge variant={getStatusBadgeVariant(item.status)} size="sm">
          {formatStatus(item.status)}
        </Badge>
      ),
    },
    {
      key: 'score',
      header: 'Score',
      render: (item) => (
        <span className={`font-medium ${getScoreColorClass(item.percentage)}`}>
          {item.score !== null ? `${item.score}/${item.maxScore}` : '-'}
        </span>
      ),
    },
    {
      key: 'percentage',
      header: 'Percentage',
      render: (item) => (
        <span className={`font-bold ${getScoreColorClass(item.percentage)}`}>
          {item.percentage !== null ? `${item.percentage}%` : '-'}
        </span>
      ),
    },
    {
      key: 'submittedAt',
      header: 'Submitted',
      render: (item) => (
        <span className="text-sm text-gray-600">
          {item.submittedAt ? new Date(item.submittedAt).toLocaleString() : '-'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (item) => (
        item.status === 'graded' || item.status === 'submitted' ? (
          <Link to={`/reporting/submissions/${item.id}`}>
            <Button variant="secondary" size="sm">
              View Details
            </Button>
          </Link>
        ) : (
          <span className="text-gray-400 text-sm">-</span>
        )
      ),
    },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!assignment) {
    return (
      <div className="p-6 text-center">
        <p className="text-gray-500">Assignment not found</p>
        <Link to="/reporting/dashboard" className="text-blue-600 hover:underline mt-2 inline-block">
          Return to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <Link to="/reporting/dashboard" className="text-blue-600 hover:underline text-sm mb-2 inline-block">
          Back to Dashboard
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">{assignment.title}</h1>
        <p className="text-gray-600">{assignment.rosterName}</p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <Card>
          <CardContent>
            <p className="text-sm text-gray-500">Total Students</p>
            <p className="text-2xl font-bold text-gray-900">{assignment.totalStudents}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <p className="text-sm text-gray-500">Submitted</p>
            <p className="text-2xl font-bold text-blue-600">{assignment.submittedCount}</p>
            <p className="text-xs text-gray-400">{Math.round((assignment.submittedCount / assignment.totalStudents) * 100)}% completion</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <p className="text-sm text-gray-500">Average Score</p>
            <p className={`text-2xl font-bold ${getScoreColorClass(assignment.averageScore)}`}>{assignment.averageScore}%</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <p className="text-sm text-gray-500">Highest Score</p>
            <p className="text-2xl font-bold text-green-600">{assignment.highestScore}%</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <p className="text-sm text-gray-500">Lowest Score</p>
            <p className={`text-2xl font-bold ${getScoreColorClass(assignment.lowestScore)}`}>{assignment.lowestScore}%</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Score Distribution */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Score Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ScoreDistribution submissions={submissions} />
          </CardContent>
        </Card>

        {/* Assignment Info */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Assignment Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">Start Date</p>
                <p className="font-medium">{new Date(assignment.startDate).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Due Date</p>
                <p className="font-medium">{new Date(assignment.dueDate).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Max Score</p>
                <p className="font-medium">{assignment.maxScore} points</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Graded</p>
                <p className="font-medium">{assignment.gradedCount}/{assignment.submittedCount} submissions</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Student Submissions Table */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Student Submissions</CardTitle>
            <div className="flex gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as SubmissionStatus | 'all')}
                className="px-3 py-1.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Status</option>
                <option value="graded">Graded</option>
                <option value="submitted">Submitted</option>
                <option value="in-progress">In Progress</option>
                <option value="not-started">Not Started</option>
              </select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table
            columns={columns}
            data={filteredSubmissions}
            keyField="id"
            emptyMessage="No submissions found"
          />
        </CardContent>
      </Card>
    </div>
  );
}

export default AssignmentReport;
