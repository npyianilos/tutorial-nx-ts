import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, AssignmentStat } from '../api/client';

export function ReportsDashboard() {
  const [stats, setStats] = useState<AssignmentStat[]>([]);
  const [summary, setSummary] = useState({
    totalAssignments: 0,
    activeAssignments: 0,
    totalSubmissions: 0,
    averageScore: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const assignments = await api.getAssignments();

      const assignmentStats: AssignmentStat[] = await Promise.all(
        assignments.map(async (assignment) => {
          try {
            const submissions = await api.getAssignmentSubmissions(assignment.id);
            const graded = submissions.filter((s) => s.status === 'graded');
            const avgScore =
              graded.length > 0
                ? graded.reduce((sum, s) => sum + (s.percentage || 0), 0) / graded.length
                : 0;

            return {
              assignmentId: assignment.id,
              title: assignment.title,
              status: assignment.status,
              submissionCount: submissions.length,
              gradedCount: graded.length,
              averageScore: avgScore,
            };
          } catch {
            return {
              assignmentId: assignment.id,
              title: assignment.title,
              status: assignment.status,
              submissionCount: 0,
              gradedCount: 0,
              averageScore: 0,
            };
          }
        })
      );

      setStats(assignmentStats);

      const totalSubmissions = assignmentStats.reduce((sum, a) => sum + a.submissionCount, 0);
      const withScores = assignmentStats.filter((a) => a.averageScore > 0);
      const avgScore =
        withScores.length > 0
          ? withScores.reduce((sum, a) => sum + a.averageScore, 0) / withScores.length
          : 0;

      setSummary({
        totalAssignments: assignmentStats.length,
        activeAssignments: assignmentStats.filter((a) => a.status === 'active').length,
        totalSubmissions,
        averageScore: avgScore,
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

  const getScoreBg = (score: number) => {
    if (score >= 90) return 'bg-green-100';
    if (score >= 80) return 'bg-blue-100';
    if (score >= 70) return 'bg-yellow-100';
    if (score >= 60) return 'bg-orange-100';
    return 'bg-red-100';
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
        <h1 className="text-2xl font-bold text-gray-900">Reports Dashboard</h1>
        <p className="text-gray-600 mt-1">View scoring reports and performance analytics</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-500">Total Assignments</p>
          <p className="text-3xl font-bold text-gray-900">{summary.totalAssignments}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-500">Active</p>
          <p className="text-3xl font-bold text-green-600">{summary.activeAssignments}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-500">Total Submissions</p>
          <p className="text-3xl font-bold text-blue-600">{summary.totalSubmissions}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-500">Average Score</p>
          <p className={`text-3xl font-bold ${getScoreColor(summary.averageScore)}`}>
            {summary.averageScore > 0 ? `${summary.averageScore.toFixed(1)}%` : '-'}
          </p>
        </div>
      </div>

      {/* Assignment Reports */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">Assignment Reports</h2>
        </div>
        <div className="divide-y divide-gray-200">
          {stats.length === 0 ? (
            <div className="px-6 py-8 text-center text-gray-500">
              No assignments found.
            </div>
          ) : (
            stats.map((stat) => (
              <div
                key={stat.assignmentId}
                className="px-6 py-4 flex items-center justify-between hover:bg-gray-50"
              >
                <div className="flex-1">
                  <h3 className="text-sm font-medium text-gray-900">{stat.title}</h3>
                  <div className="flex items-center space-x-4 mt-1">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                        stat.status === 'active'
                          ? 'bg-green-100 text-green-800'
                          : stat.status === 'closed'
                            ? 'bg-gray-100 text-gray-800'
                            : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {stat.status}
                    </span>
                    <span className="text-sm text-gray-500">
                      {stat.gradedCount}/{stat.submissionCount} graded
                    </span>
                  </div>
                </div>

                <div className="flex items-center space-x-4">
                  {stat.gradedCount > 0 ? (
                    <div className={`px-3 py-1 rounded-lg ${getScoreBg(stat.averageScore)}`}>
                      <span className={`text-lg font-bold ${getScoreColor(stat.averageScore)}`}>
                        {stat.averageScore.toFixed(1)}%
                      </span>
                    </div>
                  ) : (
                    <span className="text-sm text-gray-400">No grades</span>
                  )}

                  <Link
                    to={`/reporting/assignments/${stat.assignmentId}`}
                    className="px-3 py-1 bg-blue-600 text-white text-sm font-medium rounded hover:bg-blue-700"
                  >
                    View Report
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Grade Legend */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Grade Scale</h2>
        <div className="grid grid-cols-5 gap-4 text-center">
          {[
            { grade: 'A', range: '90-100%', color: 'bg-green-500' },
            { grade: 'B', range: '80-89%', color: 'bg-blue-500' },
            { grade: 'C', range: '70-79%', color: 'bg-yellow-500' },
            { grade: 'D', range: '60-69%', color: 'bg-orange-500' },
            { grade: 'F', range: '0-59%', color: 'bg-red-500' },
          ].map((item) => (
            <div key={item.grade} className="p-4 rounded-lg bg-gray-50">
              <div
                className={`w-12 h-12 ${item.color} rounded-full mx-auto mb-2 flex items-center justify-center`}
              >
                <span className="text-white text-xl font-bold">{item.grade}</span>
              </div>
              <p className="text-xs text-gray-500">{item.range}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
