import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api, SubmissionWithStudent } from '../api/client';

interface AssignmentData {
  id: string;
  title: string;
  status: string;
}

export function AssignmentReport() {
  const { id } = useParams<{ id: string }>();
  const [assignment, setAssignment] = useState<AssignmentData | null>(null);
  const [submissions, setSubmissions] = useState<SubmissionWithStudent[]>([]);
  const [stats, setStats] = useState({
    totalStudents: 0,
    submitted: 0,
    graded: 0,
    averageScore: 0,
    highestScore: 0,
    lowestScore: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'students'>('overview');

  useEffect(() => {
    if (id) loadData();
  }, [id]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [assignments, subs] = await Promise.all([
        api.getAssignments(),
        api.getAssignmentSubmissions(id!),
      ]);

      const assignmentData = assignments.find((a) => a.id === id);
      if (assignmentData) {
        setAssignment({
          id: assignmentData.id,
          title: assignmentData.title,
          status: assignmentData.status,
        });
      }

      setSubmissions(subs);

      const graded = subs.filter((s) => s.status === 'graded');
      const scores = graded.map((s) => s.percentage || 0).filter((s) => s > 0);

      setStats({
        totalStudents: subs.length,
        submitted: subs.filter((s) => s.status !== 'not-started').length,
        graded: graded.length,
        averageScore: scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0,
        highestScore: scores.length > 0 ? Math.max(...scores) : 0,
        lowestScore: scores.length > 0 ? Math.min(...scores) : 0,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 80) return 'text-blue-600';
    if (score >= 70) return 'text-yellow-600';
    if (score >= 60) return 'text-orange-600';
    return 'text-red-600';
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

  if (!assignment) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Assignment not found</p>
        <Link to="/reporting/dashboard" className="text-blue-600 hover:text-blue-800 mt-4 inline-block">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link to="/reporting/dashboard" className="text-blue-600 hover:text-blue-800 text-sm">
            &larr; Back to Dashboard
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 mt-2">{assignment.title}</h1>
          <p className="text-gray-600">Assignment Report</p>
        </div>
        <span
          className={`px-3 py-1 rounded-full text-sm font-medium ${
            assignment.status === 'active'
              ? 'bg-green-100 text-green-800'
              : 'bg-gray-100 text-gray-800'
          }`}
        >
          {assignment.status}
        </span>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-500">Students</p>
          <p className="text-2xl font-bold text-gray-900">{stats.totalStudents}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-500">Submitted</p>
          <p className="text-2xl font-bold text-blue-600">{stats.submitted}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-500">Graded</p>
          <p className="text-2xl font-bold text-green-600">{stats.graded}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-500">Average</p>
          <p className={`text-2xl font-bold ${getScoreColor(stats.averageScore)}`}>
            {stats.averageScore > 0 ? `${stats.averageScore.toFixed(1)}%` : '-'}
          </p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-500">Highest</p>
          <p className={`text-2xl font-bold ${getScoreColor(stats.highestScore)}`}>
            {stats.highestScore > 0 ? `${stats.highestScore}%` : '-'}
          </p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-500">Lowest</p>
          <p className={`text-2xl font-bold ${getScoreColor(stats.lowestScore)}`}>
            {stats.lowestScore > 0 ? `${stats.lowestScore}%` : '-'}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('overview')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'overview'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab('students')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'students'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Students ({submissions.length})
          </button>
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Score Distribution</h3>
          <div className="space-y-3">
            {['A (90-100%)', 'B (80-89%)', 'C (70-79%)', 'D (60-69%)', 'F (0-59%)'].map(
              (grade, idx) => {
                const ranges = [
                  [90, 100],
                  [80, 89],
                  [70, 79],
                  [60, 69],
                  [0, 59],
                ];
                const [min, max] = ranges[idx];
                const count = submissions.filter(
                  (s) =>
                    s.status === 'graded' &&
                    s.percentage !== undefined &&
                    s.percentage >= min &&
                    s.percentage <= max
                ).length;
                const percentage = stats.graded > 0 ? (count / stats.graded) * 100 : 0;
                const colors = [
                  'bg-green-500',
                  'bg-blue-500',
                  'bg-yellow-500',
                  'bg-orange-500',
                  'bg-red-500',
                ];

                return (
                  <div key={grade} className="flex items-center">
                    <span className="w-24 text-sm text-gray-600">{grade}</span>
                    <div className="flex-1 h-6 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${colors[idx]} transition-all`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <span className="w-16 text-right text-sm text-gray-600">{count} students</span>
                  </div>
                );
              }
            )}
          </div>
        </div>
      )}

      {activeTab === 'students' && (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Student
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
                  Submitted
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {submissions.map((sub) => (
                <tr key={sub.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-900">
                      {sub.student
                        ? `${sub.student.firstName} ${sub.student.lastName}`
                        : 'Unknown Student'}
                    </div>
                    <div className="text-sm text-gray-500">{sub.student?.email}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                        sub.status === 'graded'
                          ? 'bg-green-100 text-green-800'
                          : sub.status === 'submitted'
                            ? 'bg-purple-100 text-purple-800'
                            : sub.status === 'in-progress'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {sub.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm">
                    {sub.status === 'graded' ? (
                      <span className="font-medium">
                        {sub.score}/{sub.maxScore}
                      </span>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    {sub.status === 'graded' && sub.percentage !== undefined ? (
                      <div className="flex items-center space-x-2">
                        <span
                          className={`text-lg font-bold ${getScoreColor(sub.percentage)}`}
                        >
                          {getGradeLetter(sub.percentage)}
                        </span>
                        <span className="text-sm text-gray-500">{sub.percentage}%</span>
                      </div>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {sub.submittedAt
                      ? new Date(sub.submittedAt).toLocaleDateString()
                      : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
