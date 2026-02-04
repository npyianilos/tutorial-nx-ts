import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, Assignment, Submission } from '../api/client';

const STUDENT_ID = 'student-1'; // Mock student ID

interface GradeEntry {
  assignment: Assignment;
  submission: Submission | null;
}

export function MyGrades() {
  const [grades, setGrades] = useState<GradeEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Summary stats
  const [stats, setStats] = useState({
    totalAssignments: 0,
    completedAssignments: 0,
    averageGrade: 0,
    highestGrade: 0,
    lowestGrade: 0,
  });

  useEffect(() => {
    loadGrades();
  }, []);

  const loadGrades = async () => {
    try {
      setLoading(true);
      const assignments = await api.getAssignments({ studentId: STUDENT_ID });

      const gradesData = await Promise.all(
        assignments.map(async (assignment) => {
          const submission = await api.getSubmission(assignment.id, STUDENT_ID);
          return { assignment, submission };
        })
      );

      setGrades(gradesData);

      // Calculate stats
      const completedGrades = gradesData.filter(
        (g) => g.submission?.status === 'graded' && g.submission.percentage !== undefined
      );
      const scores = completedGrades.map((g) => g.submission!.percentage!);

      setStats({
        totalAssignments: gradesData.length,
        completedAssignments: completedGrades.length,
        averageGrade: scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0,
        highestGrade: scores.length > 0 ? Math.max(...scores) : 0,
        lowestGrade: scores.length > 0 ? Math.min(...scores) : 0,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load grades');
    } finally {
      setLoading(false);
    }
  };

  const getGradeColor = (percentage: number) => {
    if (percentage >= 90) return 'text-green-600';
    if (percentage >= 80) return 'text-blue-600';
    if (percentage >= 70) return 'text-yellow-600';
    if (percentage >= 60) return 'text-orange-600';
    return 'text-red-600';
  };

  const getGradeBg = (percentage: number) => {
    if (percentage >= 90) return 'bg-green-100';
    if (percentage >= 80) return 'bg-blue-100';
    if (percentage >= 70) return 'bg-yellow-100';
    if (percentage >= 60) return 'bg-orange-100';
    return 'bg-red-100';
  };

  const getGradeLetter = (percentage: number) => {
    if (percentage >= 90) return 'A';
    if (percentage >= 80) return 'B';
    if (percentage >= 70) return 'C';
    if (percentage >= 60) return 'D';
    return 'F';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Grades</h1>
        <p className="text-gray-600 mt-1">View your assessment scores and performance</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-500">Total Assignments</p>
          <p className="text-3xl font-bold text-gray-900">{stats.totalAssignments}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-500">Completed</p>
          <p className="text-3xl font-bold text-green-600">{stats.completedAssignments}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-500">Average Grade</p>
          <p className={`text-3xl font-bold ${getGradeColor(stats.averageGrade)}`}>
            {stats.averageGrade > 0 ? `${stats.averageGrade.toFixed(1)}%` : '-'}
          </p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-500">Highest</p>
          <p className={`text-3xl font-bold ${getGradeColor(stats.highestGrade)}`}>
            {stats.highestGrade > 0 ? `${stats.highestGrade}%` : '-'}
          </p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-500">Lowest</p>
          <p className={`text-3xl font-bold ${getGradeColor(stats.lowestGrade)}`}>
            {stats.lowestGrade > 0 ? `${stats.lowestGrade}%` : '-'}
          </p>
        </div>
      </div>

      {/* GPA Card */}
      {stats.completedAssignments > 0 && (
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100">Current Average</p>
              <p className="text-5xl font-bold">{getGradeLetter(stats.averageGrade)}</p>
              <p className="text-blue-100 mt-1">{stats.averageGrade.toFixed(1)}% overall</p>
            </div>
            <div className="text-right">
              <p className="text-blue-100">Completed</p>
              <p className="text-3xl font-bold">
                {stats.completedAssignments}/{stats.totalAssignments}
              </p>
              <p className="text-blue-100 mt-1">assignments</p>
            </div>
          </div>
        </div>
      )}

      {/* Grades List */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">All Grades</h2>
        </div>
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Assignment
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Score
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Grade
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Date
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {grades.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                  No assignments found.
                </td>
              </tr>
            ) : (
              grades.map(({ assignment, submission }) => (
                <tr key={assignment.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-900">{assignment.title}</div>
                    <div className="text-sm text-gray-500">
                      {assignment.assessment?.title || 'Unknown assessment'}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        !submission
                          ? 'bg-gray-100 text-gray-800'
                          : submission.status === 'graded'
                            ? 'bg-green-100 text-green-800'
                            : submission.status === 'submitted'
                              ? 'bg-purple-100 text-purple-800'
                              : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {submission?.status || 'Not Started'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {submission?.status === 'graded' ? (
                      <span className="text-sm font-medium">
                        {submission.score}/{submission.maxScore}
                      </span>
                    ) : (
                      <span className="text-sm text-gray-400">-</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {submission?.status === 'graded' && submission.percentage !== undefined ? (
                      <div className="flex items-center space-x-2">
                        <span
                          className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-sm font-bold ${getGradeBg(submission.percentage)} ${getGradeColor(submission.percentage)}`}
                        >
                          {getGradeLetter(submission.percentage)}
                        </span>
                        <span className={`text-sm font-medium ${getGradeColor(submission.percentage)}`}>
                          {submission.percentage}%
                        </span>
                      </div>
                    ) : (
                      <span className="text-sm text-gray-400">-</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {submission?.submittedAt
                      ? new Date(submission.submittedAt).toLocaleDateString()
                      : '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    {submission?.status === 'graded' ? (
                      <Link
                        to={`/delivery/take/${assignment.id}`}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        View Results
                      </Link>
                    ) : !submission || submission.status === 'not-started' ? (
                      <Link
                        to={`/delivery/take/${assignment.id}`}
                        className="text-green-600 hover:text-green-900"
                      >
                        Start
                      </Link>
                    ) : (
                      <Link
                        to={`/delivery/take/${assignment.id}`}
                        className="text-yellow-600 hover:text-yellow-900"
                      >
                        Continue
                      </Link>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
