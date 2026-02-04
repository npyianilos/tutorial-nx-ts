import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, Assignment, Submission } from '../api/client';

const STUDENT_ID = 'student-1'; // Mock student ID

export function StudentAssignmentList() {
  const [assignments, setAssignments] = useState<(Assignment & { submission?: Submission })[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadAssignments();
  }, []);

  const loadAssignments = async () => {
    try {
      setLoading(true);
      const assignmentsData = await api.getAssignments({ studentId: STUDENT_ID, status: 'active' });

      // Get submission status for each assignment
      const enrichedAssignments = await Promise.all(
        assignmentsData.map(async (assignment) => {
          const submission = await api.getSubmission(assignment.id, STUDENT_ID);
          return { ...assignment, submission: submission || undefined };
        })
      );

      setAssignments(enrichedAssignments);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load assignments');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (submission?: Submission) => {
    if (!submission) {
      return { bg: 'bg-blue-100', text: 'text-blue-800', label: 'Not Started' };
    }
    switch (submission.status) {
      case 'in-progress':
        return { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'In Progress' };
      case 'submitted':
        return { bg: 'bg-purple-100', text: 'text-purple-800', label: 'Submitted' };
      case 'graded':
        return { bg: 'bg-green-100', text: 'text-green-800', label: 'Graded' };
      default:
        return { bg: 'bg-gray-100', text: 'text-gray-800', label: 'Unknown' };
    }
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
        <h1 className="text-2xl font-bold text-gray-900">My Assignments</h1>
        <p className="text-gray-600 mt-1">View and complete your assigned assessments</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {assignments.length === 0 ? (
        <div className="bg-white rounded-lg border border-gray-200 p-8 text-center text-gray-500">
          No active assignments found.
        </div>
      ) : (
        <div className="grid gap-4">
          {assignments.map((assignment) => {
            const status = getStatusBadge(assignment.submission);

            return (
              <div
                key={assignment.id}
                className="bg-white rounded-lg border border-gray-200 p-6"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <h3 className="text-lg font-medium text-gray-900">{assignment.title}</h3>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${status.bg} ${status.text}`}
                      >
                        {status.label}
                      </span>
                    </div>
                    <p className="text-gray-600 mb-2">{assignment.instructions}</p>
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <span>
                        Due: {new Date(assignment.endDate).toLocaleDateString()}
                      </span>
                      {assignment.assessment?.settings.timeLimit && (
                        <span>Time Limit: {assignment.assessment.settings.timeLimit} min</span>
                      )}
                      <span>Total Points: {assignment.assessment?.totalPoints || 0}</span>
                    </div>

                    {assignment.submission?.status === 'graded' && (
                      <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                        <p className="text-sm font-medium">
                          Score: {assignment.submission.score}/{assignment.submission.maxScore} ({assignment.submission.percentage}%)
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="ml-4">
                    {!assignment.submission || assignment.submission.status === 'not-started' ? (
                      <Link
                        to={`/delivery/take/${assignment.id}`}
                        className="px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700"
                      >
                        Start
                      </Link>
                    ) : assignment.submission.status === 'in-progress' ? (
                      <Link
                        to={`/delivery/take/${assignment.id}`}
                        className="px-4 py-2 bg-yellow-600 text-white font-medium rounded-lg hover:bg-yellow-700"
                      >
                        Continue
                      </Link>
                    ) : (
                      <Link
                        to={`/delivery/take/${assignment.id}`}
                        className="px-4 py-2 bg-gray-200 text-gray-700 font-medium rounded-lg hover:bg-gray-300"
                      >
                        View Results
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
