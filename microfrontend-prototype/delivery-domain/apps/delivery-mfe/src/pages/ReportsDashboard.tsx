import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, Assignment } from '../api/client';

interface AssignmentWithStats extends Assignment {
  submissionCount?: number;
  averageScore?: number;
}

export function ReportsDashboard() {
  const [assignments, setAssignments] = useState<AssignmentWithStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Summary stats
  const [stats, setStats] = useState({
    totalAssignments: 0,
    activeAssignments: 0,
    totalSubmissions: 0,
    averageClassScore: 0,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const assignmentsData = await api.getAssignments({});

      // Calculate stats for each assignment
      const assignmentsWithStats = await Promise.all(
        assignmentsData.map(async (assignment) => {
          try {
            const submissions = await api.getAssignmentSubmissions(assignment.id);
            const gradedSubmissions = submissions.filter((s) => s.status === 'graded');
            const avgScore =
              gradedSubmissions.length > 0
                ? gradedSubmissions.reduce((sum, s) => sum + (s.percentage || 0), 0) /
                  gradedSubmissions.length
                : 0;

            return {
              ...assignment,
              submissionCount: submissions.length,
              averageScore: avgScore,
            };
          } catch {
            return { ...assignment, submissionCount: 0, averageScore: 0 };
          }
        })
      );

      setAssignments(assignmentsWithStats);

      // Calculate summary stats
      const totalSubmissions = assignmentsWithStats.reduce(
        (sum, a) => sum + (a.submissionCount || 0),
        0
      );
      const assignmentsWithScores = assignmentsWithStats.filter((a) => (a.averageScore || 0) > 0);
      const overallAverage =
        assignmentsWithScores.length > 0
          ? assignmentsWithScores.reduce((sum, a) => sum + (a.averageScore || 0), 0) /
            assignmentsWithScores.length
          : 0;

      setStats({
        totalAssignments: assignmentsWithStats.length,
        activeAssignments: assignmentsWithStats.filter((a) => a.status === 'active').length,
        totalSubmissions,
        averageClassScore: overallAverage,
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
        <h1 className="text-2xl font-bold text-gray-900">Reports & Scores</h1>
        <p className="text-gray-600 mt-1">View scoring reports and class performance analytics</p>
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
          <p className="text-3xl font-bold text-gray-900">{stats.totalAssignments}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-500">Active Assignments</p>
          <p className="text-3xl font-bold text-green-600">{stats.activeAssignments}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-500">Total Submissions</p>
          <p className="text-3xl font-bold text-blue-600">{stats.totalSubmissions}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-500">Overall Average</p>
          <p className={`text-3xl font-bold ${getScoreColor(stats.averageClassScore)}`}>
            {stats.averageClassScore.toFixed(1)}%
          </p>
        </div>
      </div>

      {/* Assignments with Scores */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">Assignment Scores</h2>
        </div>
        <div className="divide-y divide-gray-200">
          {assignments.length === 0 ? (
            <div className="px-6 py-8 text-center text-gray-500">
              No assignments found. Create assignments to see reports.
            </div>
          ) : (
            assignments.map((assignment) => (
              <div
                key={assignment.id}
                className="px-6 py-4 flex items-center justify-between hover:bg-gray-50"
              >
                <div className="flex-1">
                  <h3 className="text-sm font-medium text-gray-900">{assignment.title}</h3>
                  <div className="flex items-center space-x-4 mt-1">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                        assignment.status === 'active'
                          ? 'bg-green-100 text-green-800'
                          : assignment.status === 'closed'
                            ? 'bg-gray-100 text-gray-800'
                            : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {assignment.status}
                    </span>
                    <span className="text-sm text-gray-500">
                      {assignment.submissionCount || 0} submissions
                    </span>
                    <span className="text-sm text-gray-500">
                      {assignment.roster?.name || 'Unknown roster'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center space-x-4">
                  {(assignment.submissionCount || 0) > 0 ? (
                    <div
                      className={`px-3 py-1 rounded-lg ${getScoreBg(assignment.averageScore || 0)}`}
                    >
                      <span className={`text-lg font-bold ${getScoreColor(assignment.averageScore || 0)}`}>
                        {(assignment.averageScore || 0).toFixed(1)}%
                      </span>
                      <span className="text-xs text-gray-500 ml-1">avg</span>
                    </div>
                  ) : (
                    <span className="text-sm text-gray-400">No scores yet</span>
                  )}

                  <Link
                    to={`/delivery/assignments/${assignment.id}/report`}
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

      {/* Score Distribution Overview */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Score Overview</h2>
        <div className="grid grid-cols-5 gap-4 text-center">
          {[
            { grade: 'A', range: '90-100%', color: 'bg-green-500' },
            { grade: 'B', range: '80-89%', color: 'bg-blue-500' },
            { grade: 'C', range: '70-79%', color: 'bg-yellow-500' },
            { grade: 'D', range: '60-69%', color: 'bg-orange-500' },
            { grade: 'F', range: '0-59%', color: 'bg-red-500' },
          ].map((item) => (
            <div key={item.grade} className="p-4 rounded-lg bg-gray-50">
              <div className={`w-12 h-12 ${item.color} rounded-full mx-auto mb-2 flex items-center justify-center`}>
                <span className="text-white text-xl font-bold">{item.grade}</span>
              </div>
              <p className="text-xs text-gray-500">{item.range}</p>
            </div>
          ))}
        </div>
        <p className="text-sm text-gray-500 mt-4 text-center">
          Click "View Report" on any assignment for detailed grade distribution and analytics.
        </p>
      </div>
    </div>
  );
}
