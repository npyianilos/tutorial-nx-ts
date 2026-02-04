import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardContent, Badge, Button, Table } from '@monorepo-prototype/design-system';
import type { Column } from '@monorepo-prototype/design-system';

// Types for student grades
interface GradedSubmission {
  id: string;
  assignmentId: string;
  assignmentTitle: string;
  className: string;
  score: number;
  maxScore: number;
  percentage: number;
  submittedAt: string;
  gradedAt: string;
  feedback?: string;
}

interface GradesSummary {
  totalAssignments: number;
  completedAssignments: number;
  overallAverage: number;
  highestScore: number;
  lowestScore: number;
}

// Mock data for student grades
const mockGradedSubmissions: GradedSubmission[] = [
  { id: 's1', assignmentId: '1', assignmentTitle: 'Chapter 5 Quiz', className: 'Math 101 - Period 1', score: 95, maxScore: 100, percentage: 95, submittedAt: '2024-01-14T10:30:00Z', gradedAt: '2024-01-14T14:00:00Z', feedback: 'Excellent work! Your understanding of quadratic equations is outstanding.' },
  { id: 's2', assignmentId: '2', assignmentTitle: 'Midterm Exam', className: 'Math 101 - Period 1', score: 88, maxScore: 100, percentage: 88, submittedAt: '2024-01-19T11:15:00Z', gradedAt: '2024-01-20T09:30:00Z', feedback: 'Good effort overall. Review the section on polynomial long division.' },
  { id: 's3', assignmentId: '3', assignmentTitle: 'History Essay', className: 'US History - Period 2', score: 82, maxScore: 100, percentage: 82, submittedAt: '2024-01-12T14:00:00Z', gradedAt: '2024-01-13T10:00:00Z', feedback: 'Well-researched but could use better organization in the conclusion.' },
  { id: 's4', assignmentId: '4', assignmentTitle: 'Lab Report #3', className: 'Chemistry - Period 3', score: 45, maxScore: 50, percentage: 90, submittedAt: '2024-01-18T09:00:00Z', gradedAt: '2024-01-18T16:00:00Z', feedback: 'Great experimental procedure documentation!' },
  { id: 's5', assignmentId: '5', assignmentTitle: 'Spanish Vocabulary Test', className: 'Spanish II - Period 4', score: 72, maxScore: 100, percentage: 72, submittedAt: '2024-01-20T08:30:00Z', gradedAt: '2024-01-20T12:00:00Z', feedback: 'Practice the irregular verb conjugations more.' },
  { id: 's6', assignmentId: '6', assignmentTitle: 'Physics Problem Set', className: 'Physics - Period 5', score: 38, maxScore: 60, percentage: 63, submittedAt: '2024-01-17T15:00:00Z', gradedAt: '2024-01-18T10:00:00Z', feedback: 'Review the concepts of momentum and energy conservation.' },
  { id: 's7', assignmentId: '7', assignmentTitle: 'Literature Analysis', className: 'English - Period 6', score: 55, maxScore: 100, percentage: 55, submittedAt: '2024-01-16T12:00:00Z', gradedAt: '2024-01-17T14:00:00Z', feedback: 'Your thesis needs to be more clearly stated. See me during office hours.' },
  { id: 's8', assignmentId: '8', assignmentTitle: 'Chapter 6 Quiz', className: 'Math 101 - Period 1', score: 92, maxScore: 100, percentage: 92, submittedAt: '2024-01-21T10:00:00Z', gradedAt: '2024-01-21T15:00:00Z', feedback: 'Great improvement from the last quiz!' },
];

const mockGradesSummary: GradesSummary = {
  totalAssignments: 10,
  completedAssignments: 8,
  overallAverage: 80,
  highestScore: 95,
  lowestScore: 55,
};

// Helper function to get score color class
function getScoreColorClass(score: number): string {
  if (score >= 80) return 'text-green-600';
  if (score >= 60) return 'text-yellow-600';
  return 'text-red-600';
}

// Helper function to get score background class
function getScoreBgClass(score: number): string {
  if (score >= 80) return 'bg-green-100';
  if (score >= 60) return 'bg-yellow-100';
  return 'bg-red-100';
}

// Helper function to get badge variant
function getScoreBadgeVariant(score: number): 'success' | 'warning' | 'danger' {
  if (score >= 80) return 'success';
  if (score >= 60) return 'warning';
  return 'danger';
}

// Helper function to get letter grade
function getLetterGrade(percentage: number): string {
  if (percentage >= 93) return 'A';
  if (percentage >= 90) return 'A-';
  if (percentage >= 87) return 'B+';
  if (percentage >= 83) return 'B';
  if (percentage >= 80) return 'B-';
  if (percentage >= 77) return 'C+';
  if (percentage >= 73) return 'C';
  if (percentage >= 70) return 'C-';
  if (percentage >= 67) return 'D+';
  if (percentage >= 63) return 'D';
  if (percentage >= 60) return 'D-';
  return 'F';
}

// Progress bar component
function ProgressBar({ value, colorClass }: { value: number; colorClass: string }) {
  return (
    <div className="w-full bg-gray-200 rounded-full h-2">
      <div
        className={`h-2 rounded-full ${colorClass}`}
        style={{ width: `${Math.min(value, 100)}%` }}
      />
    </div>
  );
}

export function MyGrades() {
  const [isLoading, setIsLoading] = useState(true);
  const [submissions, setSubmissions] = useState<GradedSubmission[]>([]);
  const [summary, setSummary] = useState<GradesSummary | null>(null);
  const [sortBy, setSortBy] = useState<'date' | 'score'>('date');
  const [expandedFeedback, setExpandedFeedback] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      await new Promise((resolve) => setTimeout(resolve, 500));
      setSubmissions(mockGradedSubmissions);
      setSummary(mockGradesSummary);
      setIsLoading(false);
    };
    loadData();
  }, []);

  const sortedSubmissions = [...submissions].sort((a, b) => {
    if (sortBy === 'date') {
      return new Date(b.gradedAt).getTime() - new Date(a.gradedAt).getTime();
    }
    return b.percentage - a.percentage;
  });

  // Group submissions by class for overview
  const submissionsByClass = submissions.reduce((acc, sub) => {
    if (!acc[sub.className]) {
      acc[sub.className] = { total: 0, count: 0 };
    }
    acc[sub.className].total += sub.percentage;
    acc[sub.className].count += 1;
    return acc;
  }, {} as Record<string, { total: number; count: number }>);

  const classAverages = Object.entries(submissionsByClass).map(([className, data]) => ({
    className,
    average: Math.round(data.total / data.count),
    count: data.count,
  }));

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">My Grades</h1>
        <p className="text-gray-600 mt-1">View your graded assignments and performance summary</p>
      </div>

      {/* Summary Stats */}
      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <Card>
            <CardContent>
              <p className="text-sm text-gray-500">Overall Average</p>
              <p className={`text-3xl font-bold ${getScoreColorClass(summary.overallAverage)}`}>
                {summary.overallAverage}%
              </p>
              <p className="text-sm text-gray-400">Grade: {getLetterGrade(summary.overallAverage)}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <p className="text-sm text-gray-500">Completed</p>
              <p className="text-3xl font-bold text-blue-600">
                {summary.completedAssignments}/{summary.totalAssignments}
              </p>
              <p className="text-sm text-gray-400">assignments</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <p className="text-sm text-gray-500">Highest Score</p>
              <p className="text-3xl font-bold text-green-600">{summary.highestScore}%</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <p className="text-sm text-gray-500">Lowest Score</p>
              <p className={`text-3xl font-bold ${getScoreColorClass(summary.lowestScore)}`}>
                {summary.lowestScore}%
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <p className="text-sm text-gray-500">Pending</p>
              <p className="text-3xl font-bold text-gray-600">
                {summary.totalAssignments - summary.completedAssignments}
              </p>
              <p className="text-sm text-gray-400">to complete</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Class Performance Overview */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Performance by Class</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {classAverages.map(({ className, average, count }) => (
              <div key={className} className={`p-4 rounded-lg ${getScoreBgClass(average)}`}>
                <div className="flex justify-between items-start mb-2">
                  <span className="font-medium text-gray-900 text-sm">{className}</span>
                  <Badge variant={getScoreBadgeVariant(average)} size="sm">
                    {getLetterGrade(average)}
                  </Badge>
                </div>
                <p className={`text-2xl font-bold ${getScoreColorClass(average)}`}>{average}%</p>
                <p className="text-xs text-gray-500">{count} assignment{count !== 1 ? 's' : ''}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Grades List */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Graded Assignments</CardTitle>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'date' | 'score')}
              className="px-3 py-1.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="date">Sort by Date</option>
              <option value="score">Sort by Score</option>
            </select>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-gray-200">
            {sortedSubmissions.map((submission) => (
              <div key={submission.id} className="p-4 hover:bg-gray-50">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="font-medium text-gray-900">{submission.assignmentTitle}</h3>
                      <Badge variant={getScoreBadgeVariant(submission.percentage)} size="sm">
                        {getLetterGrade(submission.percentage)}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-500">{submission.className}</p>
                    <p className="text-xs text-gray-400 mt-1">
                      Submitted: {new Date(submission.submittedAt).toLocaleDateString()} |
                      Graded: {new Date(submission.gradedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className={`text-2xl font-bold ${getScoreColorClass(submission.percentage)}`}>
                      {submission.percentage}%
                    </p>
                    <p className="text-sm text-gray-500">
                      {submission.score}/{submission.maxScore} pts
                    </p>
                  </div>
                </div>

                {/* Score progress bar */}
                <div className="mt-3">
                  <ProgressBar
                    value={submission.percentage}
                    colorClass={submission.percentage >= 80 ? 'bg-green-500' : submission.percentage >= 60 ? 'bg-yellow-500' : 'bg-red-500'}
                  />
                </div>

                {/* Feedback section */}
                {submission.feedback && (
                  <div className="mt-3">
                    <button
                      onClick={() => setExpandedFeedback(expandedFeedback === submission.id ? null : submission.id)}
                      className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
                    >
                      {expandedFeedback === submission.id ? 'Hide' : 'Show'} Feedback
                      <span className="text-xs">{expandedFeedback === submission.id ? '[-]' : '[+]'}</span>
                    </button>
                    {expandedFeedback === submission.id && (
                      <div className="mt-2 p-3 bg-blue-50 rounded-md">
                        <p className="text-sm text-gray-700">{submission.feedback}</p>
                      </div>
                    )}
                  </div>
                )}

                {/* View details link */}
                <div className="mt-3">
                  <Link to={`/reporting/submissions/${submission.id}`}>
                    <Button variant="secondary" size="sm">
                      View Detailed Report
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default MyGrades;
