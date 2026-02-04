import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api, Student, GradeEntry } from '../api/client';

export function StudentReport() {
  const { id } = useParams<{ id: string }>();
  const [student, setStudent] = useState<Student | null>(null);
  const [grades, setGrades] = useState<GradeEntry[]>([]);
  const [stats, setStats] = useState({
    totalAssignments: 0,
    completed: 0,
    averageGrade: 0,
    highestGrade: 0,
    lowestGrade: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) loadData();
  }, [id]);

  const loadData = async () => {
    try {
      setLoading(true);

      const students = await api.getStudents();
      const studentData = students.find((s) => s.id === id);
      setStudent(studentData || null);

      const assignments = await api.getAssignments();
      const gradesData: GradeEntry[] = [];

      for (const assignment of assignments) {
        try {
          const submissions = await api.getAssignmentSubmissions(assignment.id);
          const submission = submissions.find((s) => s.studentId === id);

          gradesData.push({
            assignmentId: assignment.id,
            assignmentTitle: assignment.title,
            status: submission?.status || 'not-started',
            score: submission?.score,
            maxScore: submission?.maxScore,
            percentage: submission?.percentage,
            submittedAt: submission?.submittedAt,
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
      setError(err instanceof Error ? err.message : 'Failed to load data');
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

  if (!student) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Student not found</p>
        <Link
          to="/reporting/dashboard"
          className="text-blue-600 hover:text-blue-800 mt-4 inline-block"
        >
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Link to="/reporting/dashboard" className="text-blue-600 hover:text-blue-800 text-sm">
          &larr; Back to Dashboard
        </Link>
        <h1 className="text-2xl font-bold text-gray-900 mt-2">
          {student.firstName} {student.lastName}
        </h1>
        <p className="text-gray-600">{student.email}</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Stats */}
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
          <p className="text-sm text-gray-500">Average</p>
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

      {/* Current GPA */}
      {stats.completed > 0 && (
        <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100">Current Grade</p>
              <p className="text-5xl font-bold">{getGradeLetter(stats.averageGrade)}</p>
              <p className="text-purple-100 mt-1">{stats.averageGrade.toFixed(1)}% average</p>
            </div>
            <div className="text-right">
              <p className="text-purple-100">Progress</p>
              <p className="text-3xl font-bold">
                {stats.completed}/{stats.totalAssignments}
              </p>
              <p className="text-purple-100 mt-1">completed</p>
            </div>
          </div>
        </div>
      )}

      {/* Grades List */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">Assignment Grades</h2>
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
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {grades.map((grade) => (
              <tr key={grade.assignmentId} className="hover:bg-gray-50">
                <td className="px-6 py-4 text-sm font-medium text-gray-900">
                  {grade.assignmentTitle}
                </td>
                <td className="px-6 py-4">
                  <span
                    className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                      grade.status === 'graded'
                        ? 'bg-green-100 text-green-800'
                        : grade.status === 'submitted'
                          ? 'bg-purple-100 text-purple-800'
                          : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {grade.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm">
                  {grade.score !== undefined ? (
                    `${grade.score}/${grade.maxScore}`
                  ) : (
                    <span className="text-gray-400">-</span>
                  )}
                </td>
                <td className="px-6 py-4">
                  {grade.percentage !== undefined ? (
                    <span className={`text-lg font-bold ${getGradeColor(grade.percentage)}`}>
                      {getGradeLetter(grade.percentage)} ({grade.percentage}%)
                    </span>
                  ) : (
                    <span className="text-gray-400">-</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
