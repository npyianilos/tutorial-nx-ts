import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardContent, Badge, Button } from '@monorepo-prototype/design-system';
import type { Assignment, Submission, Roster } from '@monorepo-prototype/types';

// Mock data for dashboard
interface ClassPerformance {
  rosterId: string;
  rosterName: string;
  averageScore: number;
  completionRate: number;
  totalStudents: number;
  submittedCount: number;
}

interface AssignmentSummary {
  id: string;
  title: string;
  rosterName: string;
  dueDate: string;
  completionRate: number;
  averageScore: number;
  totalSubmissions: number;
  gradedCount: number;
}

const mockClassPerformance: ClassPerformance[] = [
  { rosterId: '1', rosterName: 'Math 101 - Period 1', averageScore: 85, completionRate: 92, totalStudents: 25, submittedCount: 23 },
  { rosterId: '2', rosterName: 'Math 101 - Period 2', averageScore: 78, completionRate: 88, totalStudents: 28, submittedCount: 25 },
  { rosterId: '3', rosterName: 'Algebra II - Period 3', averageScore: 72, completionRate: 95, totalStudents: 22, submittedCount: 21 },
  { rosterId: '4', rosterName: 'Geometry - Period 4', averageScore: 91, completionRate: 100, totalStudents: 20, submittedCount: 20 },
  { rosterId: '5', rosterName: 'Calculus - Period 5', averageScore: 65, completionRate: 75, totalStudents: 18, submittedCount: 14 },
];

const mockAssignmentSummaries: AssignmentSummary[] = [
  { id: '1', title: 'Chapter 5 Quiz', rosterName: 'Math 101 - Period 1', dueDate: '2024-01-15', completionRate: 92, averageScore: 85, totalSubmissions: 23, gradedCount: 23 },
  { id: '2', title: 'Midterm Exam', rosterName: 'Math 101 - Period 2', dueDate: '2024-01-20', completionRate: 100, averageScore: 78, totalSubmissions: 28, gradedCount: 25 },
  { id: '3', title: 'Quadratic Equations Test', rosterName: 'Algebra II - Period 3', dueDate: '2024-01-18', completionRate: 95, averageScore: 72, totalSubmissions: 21, gradedCount: 21 },
  { id: '4', title: 'Triangle Properties Quiz', rosterName: 'Geometry - Period 4', dueDate: '2024-01-12', completionRate: 100, averageScore: 91, totalSubmissions: 20, gradedCount: 20 },
  { id: '5', title: 'Derivatives Practice', rosterName: 'Calculus - Period 5', dueDate: '2024-01-22', completionRate: 75, averageScore: 65, totalSubmissions: 14, gradedCount: 10 },
];

// Helper function to get score color class
function getScoreColorClass(score: number): string {
  if (score >= 80) return 'text-green-600';
  if (score >= 60) return 'text-yellow-600';
  return 'text-red-600';
}

// Helper function to get score background color class
function getScoreBgClass(score: number): string {
  if (score >= 80) return 'bg-green-500';
  if (score >= 60) return 'bg-yellow-500';
  return 'bg-red-500';
}

// Helper function to get badge variant based on score
function getScoreBadgeVariant(score: number): 'success' | 'warning' | 'danger' {
  if (score >= 80) return 'success';
  if (score >= 60) return 'warning';
  return 'danger';
}

// Simple progress bar component
function ProgressBar({ value, colorClass }: { value: number; colorClass: string }) {
  return (
    <div className="w-full bg-gray-200 rounded-full h-2.5">
      <div
        className={`h-2.5 rounded-full ${colorClass}`}
        style={{ width: `${Math.min(value, 100)}%` }}
      />
    </div>
  );
}

// Stat card component
function StatCard({ title, value, subtitle, colorClass }: { title: string; value: string | number; subtitle?: string; colorClass?: string }) {
  return (
    <Card>
      <CardContent>
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <p className={`text-3xl font-bold mt-1 ${colorClass || 'text-gray-900'}`}>{value}</p>
        {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
      </CardContent>
    </Card>
  );
}

export function ReportsDashboard() {
  const [isLoading, setIsLoading] = useState(true);
  const [classPerformance, setClassPerformance] = useState<ClassPerformance[]>([]);
  const [assignmentSummaries, setAssignmentSummaries] = useState<AssignmentSummary[]>([]);

  useEffect(() => {
    // Simulate API call
    const loadData = async () => {
      setIsLoading(true);
      await new Promise((resolve) => setTimeout(resolve, 500));
      setClassPerformance(mockClassPerformance);
      setAssignmentSummaries(mockAssignmentSummaries);
      setIsLoading(false);
    };
    loadData();
  }, []);

  // Calculate overall stats
  const overallAverageScore = classPerformance.length > 0
    ? Math.round(classPerformance.reduce((sum, c) => sum + c.averageScore, 0) / classPerformance.length)
    : 0;
  const overallCompletionRate = classPerformance.length > 0
    ? Math.round(classPerformance.reduce((sum, c) => sum + c.completionRate, 0) / classPerformance.length)
    : 0;
  const totalStudents = classPerformance.reduce((sum, c) => sum + c.totalStudents, 0);
  const totalSubmissions = classPerformance.reduce((sum, c) => sum + c.submittedCount, 0);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Reports Dashboard</h1>
        <p className="text-gray-600 mt-1">Overview of class performance and assignment completion</p>
      </div>

      {/* Overall Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          title="Overall Average Score"
          value={`${overallAverageScore}%`}
          colorClass={getScoreColorClass(overallAverageScore)}
        />
        <StatCard
          title="Completion Rate"
          value={`${overallCompletionRate}%`}
          colorClass={getScoreColorClass(overallCompletionRate)}
        />
        <StatCard
          title="Total Students"
          value={totalStudents}
          subtitle={`${classPerformance.length} classes`}
        />
        <StatCard
          title="Total Submissions"
          value={totalSubmissions}
          subtitle="Across all assignments"
        />
      </div>

      {/* Class Performance Section */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Class Performance Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {classPerformance.map((classData) => (
              <div key={classData.rosterId} className="border-b border-gray-100 pb-4 last:border-0 last:pb-0">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium text-gray-900">{classData.rosterName}</span>
                  <div className="flex items-center gap-4">
                    <span className="text-sm text-gray-500">
                      {classData.submittedCount}/{classData.totalStudents} students
                    </span>
                    <Badge variant={getScoreBadgeVariant(classData.averageScore)}>
                      {classData.averageScore}% avg
                    </Badge>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                      <span>Average Score</span>
                      <span className={getScoreColorClass(classData.averageScore)}>{classData.averageScore}%</span>
                    </div>
                    <ProgressBar value={classData.averageScore} colorClass={getScoreBgClass(classData.averageScore)} />
                  </div>
                  <div>
                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                      <span>Completion Rate</span>
                      <span className={getScoreColorClass(classData.completionRate)}>{classData.completionRate}%</span>
                    </div>
                    <ProgressBar value={classData.completionRate} colorClass={getScoreBgClass(classData.completionRate)} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Assignments Section */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Recent Assignments</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Assignment</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Class</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Due Date</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Completion</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Avg Score</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Graded</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {assignmentSummaries.map((assignment) => (
                  <tr key={assignment.id} className="hover:bg-gray-50">
                    <td className="px-4 py-4 whitespace-nowrap">
                      <Link to={`/reporting/assignments/${assignment.id}`} className="text-blue-600 hover:text-blue-800 font-medium">
                        {assignment.title}
                      </Link>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-600">{assignment.rosterName}</td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-600">
                      {new Date(assignment.dueDate).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <div className="w-16">
                          <ProgressBar value={assignment.completionRate} colorClass={getScoreBgClass(assignment.completionRate)} />
                        </div>
                        <span className={`text-sm ${getScoreColorClass(assignment.completionRate)}`}>
                          {assignment.completionRate}%
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <Badge variant={getScoreBadgeVariant(assignment.averageScore)} size="sm">
                        {assignment.averageScore}%
                      </Badge>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-600">
                      {assignment.gradedCount}/{assignment.totalSubmissions}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <Link to={`/reporting/assignments/${assignment.id}`}>
                        <Button variant="secondary" size="sm">
                          View Report
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default ReportsDashboard;
