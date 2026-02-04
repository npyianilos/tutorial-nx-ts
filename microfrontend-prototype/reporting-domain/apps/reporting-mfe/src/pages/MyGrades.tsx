import React, { useEffect, useState } from 'react';
import { api, GradeEntry } from '../api/client';

const STUDENT_ID = 'student-1'; // Mock student ID

export function MyGrades() {
  const [grades, setGrades] = useState<GradeEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState({
    totalAssignments: 0,
    completed: 0,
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
      const assignments = await api.getAssignments();

      const gradesData: GradeEntry[] = [];
      for (const assignment of assignments) {
        try {
          const submissions = await api.getAssignmentSubmissions(assignment.id);
          const mySubmission = submissions.find((s) => s.studentId === STUDENT_ID);

          gradesData.push({
            assignmentId: assignment.id,
            assignmentTitle: assignment.title,
            status: mySubmission?.status || 'not-started',
            score: mySubmission?.score,
            maxScore: mySubmission?.maxScore,
            percentage: mySubmission?.percentage,
            submittedAt: mySubmission?.submittedAt,
          });
        } catch {
          gradesData.push({
            assignmentId: assignment.id,
            assignmentTitle: assignment.title,
            status: 'not-started',
          });
        }
      }

      setGrades(gradesData);

      const completed = gradesData.filter(
        (g) => g.status === 'graded' && g.percentage !== undefined
      );
      const scores = completed.map((g) => g.percentage!);

      setStats({
        totalAssignments: gradesData.length,
        completed: completed.length,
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

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-500">Total Assignments</p>
          <p className="text-3xl font-bold text-gray-900">{stats.totalAssignments}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-500">Completed</p>
          <p className="text-3xl font-bold text-green-600">{stats.completed}</p>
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
      {stats.completed > 0 && (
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
                {stats.completed}/{stats.totalAssignments}
              </p>
              <p className="text-blue-100 mt-1">assignments</p>
            </div>
          </div>
        </div>
      )}

      {/* Grades Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">All Grades</h2>
        </div>
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Assignment
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Score
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Grade
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Date
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {grades.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                  No assignments found.
                </td>
              </tr>
            ) : (
              grades.map((grade) => (
                <tr key={grade.assignmentId} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-900">
                      {grade.assignmentTitle}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                        grade.status === 'graded'
                          ? 'bg-green-100 text-green-800'
                          : grade.status === 'submitted'
                            ? 'bg-purple-100 text-purple-800'
                            : grade.status === 'in-progress'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {grade.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm">
                    {grade.status === 'graded' ? (
                      <span className="font-medium">
                        {grade.score}/{grade.maxScore}
                      </span>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    {grade.status === 'graded' && grade.percentage !== undefined ? (
                      <div className="flex items-center space-x-2">
                        <span
                          className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-sm font-bold ${getGradeBg(grade.percentage)} ${getGradeColor(grade.percentage)}`}
                        >
                          {getGradeLetter(grade.percentage)}
                        </span>
                        <span className={`text-sm font-medium ${getGradeColor(grade.percentage)}`}>
                          {grade.percentage}%
                        </span>
                      </div>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {grade.submittedAt
                      ? new Date(grade.submittedAt).toLocaleDateString()
                      : '-'}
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
