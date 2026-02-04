import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api, AssignmentFull, SubmissionWithStudent, Question } from '../api/client';

interface QuestionStats {
  questionId: string;
  questionText: string;
  questionType: string;
  totalAttempts: number;
  correctCount: number;
  incorrectCount: number;
  pendingCount: number;
  averagePoints: number;
  maxPoints: number;
  successRate: number;
}

interface ClassStats {
  totalStudents: number;
  submittedCount: number;
  gradedCount: number;
  averageScore: number;
  averagePercentage: number;
  highestScore: number;
  lowestScore: number;
  passingCount: number;
  passingRate: number;
}

export function AssignmentReport() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [assignment, setAssignment] = useState<AssignmentFull | null>(null);
  const [submissions, setSubmissions] = useState<SubmissionWithStudent[]>([]);
  const [classStats, setClassStats] = useState<ClassStats | null>(null);
  const [questionStats, setQuestionStats] = useState<QuestionStats[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'students' | 'questions'>('overview');

  useEffect(() => {
    if (id) {
      loadData();
    }
  }, [id]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [assignmentData, submissionsData] = await Promise.all([
        api.getAssignment(id!),
        api.getAssignmentSubmissions(id!),
      ]);

      setAssignment(assignmentData);
      setSubmissions(submissionsData);

      // Calculate class statistics
      const stats = calculateClassStats(assignmentData, submissionsData);
      setClassStats(stats);

      // Calculate question statistics
      const qStats = calculateQuestionStats(assignmentData, submissionsData);
      setQuestionStats(qStats);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load report');
    } finally {
      setLoading(false);
    }
  };

  const calculateClassStats = (
    assignment: AssignmentFull,
    submissions: SubmissionWithStudent[]
  ): ClassStats => {
    const totalStudents = assignment.students.length;
    const gradedSubmissions = submissions.filter((s) => s.status === 'graded');
    const submittedSubmissions = submissions.filter(
      (s) => s.status === 'submitted' || s.status === 'graded'
    );

    const scores = gradedSubmissions.map((s) => s.score || 0);
    const percentages = gradedSubmissions.map((s) => s.percentage || 0);
    const passingScore = assignment.assessment?.settings.passingScore || 60;

    return {
      totalStudents,
      submittedCount: submittedSubmissions.length,
      gradedCount: gradedSubmissions.length,
      averageScore: scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0,
      averagePercentage:
        percentages.length > 0 ? percentages.reduce((a, b) => a + b, 0) / percentages.length : 0,
      highestScore: scores.length > 0 ? Math.max(...scores) : 0,
      lowestScore: scores.length > 0 ? Math.min(...scores) : 0,
      passingCount: percentages.filter((p) => p >= passingScore).length,
      passingRate:
        gradedSubmissions.length > 0
          ? (percentages.filter((p) => p >= passingScore).length / gradedSubmissions.length) * 100
          : 0,
    };
  };

  const calculateQuestionStats = (
    assignment: AssignmentFull,
    submissions: SubmissionWithStudent[]
  ): QuestionStats[] => {
    if (!assignment.assessment?.questions) return [];

    return assignment.assessment.questions.map((aq) => {
      const question = aq.question;
      const results = submissions
        .filter((s) => s.results)
        .flatMap((s) => s.results!)
        .filter((r) => r.questionId === aq.questionId);

      const correctCount = results.filter((r) => r.isCorrect === true).length;
      const incorrectCount = results.filter((r) => r.isCorrect === false).length;
      const pendingCount = results.filter((r) => r.isCorrect === null).length;
      const totalPoints = results.reduce((sum, r) => sum + r.pointsEarned, 0);

      return {
        questionId: aq.questionId,
        questionText: question.text,
        questionType: question.type,
        totalAttempts: results.length,
        correctCount,
        incorrectCount,
        pendingCount,
        averagePoints: results.length > 0 ? totalPoints / results.length : 0,
        maxPoints: aq.points,
        successRate: results.length > 0 ? (correctCount / results.length) * 100 : 0,
      };
    });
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

  if (!assignment) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Assignment not found</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Assignment Report</h1>
          <p className="text-gray-600 mt-1">{assignment.title}</p>
        </div>
        <button
          onClick={() => navigate('/delivery/assignments')}
          className="px-4 py-2 text-gray-700 font-medium rounded-lg hover:bg-gray-100"
        >
          Back to Assignments
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8">
          {(['overview', 'students', 'questions'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`py-4 px-1 border-b-2 font-medium text-sm capitalize ${
                activeTab === tab
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab}
            </button>
          ))}
        </nav>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && classStats && (
        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white rounded-lg border border-gray-200 p-4">
              <p className="text-sm text-gray-500">Class Average</p>
              <p className={`text-3xl font-bold ${getGradeColor(classStats.averagePercentage)}`}>
                {classStats.averagePercentage.toFixed(1)}%
              </p>
              <p className="text-sm text-gray-500">
                Grade: {getGradeLetter(classStats.averagePercentage)}
              </p>
            </div>
            <div className="bg-white rounded-lg border border-gray-200 p-4">
              <p className="text-sm text-gray-500">Completion Rate</p>
              <p className="text-3xl font-bold text-blue-600">
                {classStats.totalStudents > 0
                  ? ((classStats.submittedCount / classStats.totalStudents) * 100).toFixed(0)
                  : 0}
                %
              </p>
              <p className="text-sm text-gray-500">
                {classStats.submittedCount} of {classStats.totalStudents} submitted
              </p>
            </div>
            <div className="bg-white rounded-lg border border-gray-200 p-4">
              <p className="text-sm text-gray-500">Passing Rate</p>
              <p className="text-3xl font-bold text-green-600">
                {classStats.passingRate.toFixed(0)}%
              </p>
              <p className="text-sm text-gray-500">
                {classStats.passingCount} of {classStats.gradedCount} passed
              </p>
            </div>
            <div className="bg-white rounded-lg border border-gray-200 p-4">
              <p className="text-sm text-gray-500">Score Range</p>
              <p className="text-3xl font-bold text-gray-900">
                {classStats.lowestScore} - {classStats.highestScore}
              </p>
              <p className="text-sm text-gray-500">
                out of {assignment.assessment?.totalPoints || 0}
              </p>
            </div>
          </div>

          {/* Score Distribution */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Score Distribution</h3>
            <div className="space-y-3">
              {[
                { label: 'A (90-100%)', min: 90, max: 100, color: 'bg-green-500' },
                { label: 'B (80-89%)', min: 80, max: 89, color: 'bg-blue-500' },
                { label: 'C (70-79%)', min: 70, max: 79, color: 'bg-yellow-500' },
                { label: 'D (60-69%)', min: 60, max: 69, color: 'bg-orange-500' },
                { label: 'F (0-59%)', min: 0, max: 59, color: 'bg-red-500' },
              ].map((grade) => {
                const count = submissions.filter(
                  (s) =>
                    s.status === 'graded' &&
                    s.percentage !== undefined &&
                    s.percentage >= grade.min &&
                    s.percentage <= grade.max
                ).length;
                const percentage =
                  classStats.gradedCount > 0 ? (count / classStats.gradedCount) * 100 : 0;

                return (
                  <div key={grade.label} className="flex items-center">
                    <div className="w-24 text-sm text-gray-600">{grade.label}</div>
                    <div className="flex-1 h-6 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${grade.color} rounded-full`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <div className="w-16 text-right text-sm text-gray-600">
                      {count} ({percentage.toFixed(0)}%)
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Students Tab */}
      {activeTab === 'students' && (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Student
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Score
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Percentage
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Grade
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Submitted
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {assignment.students.map((student) => {
                const submission = submissions.find((s) => s.studentId === student.id);

                return (
                  <tr key={student.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {student.firstName} {student.lastName}
                      </div>
                      <div className="text-sm text-gray-500">{student.email}</div>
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
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {submission?.status === 'graded'
                        ? `${submission.score}/${submission.maxScore}`
                        : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {submission?.status === 'graded' && submission.percentage !== undefined ? (
                        <span className={`text-sm font-medium ${getGradeColor(submission.percentage)}`}>
                          {submission.percentage}%
                        </span>
                      ) : (
                        <span className="text-sm text-gray-500">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {submission?.status === 'graded' && submission.percentage !== undefined ? (
                        <span className={`text-sm font-bold ${getGradeColor(submission.percentage)}`}>
                          {getGradeLetter(submission.percentage)}
                        </span>
                      ) : (
                        <span className="text-sm text-gray-500">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {submission?.submittedAt
                        ? new Date(submission.submittedAt).toLocaleString()
                        : '-'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Questions Tab */}
      {activeTab === 'questions' && (
        <div className="space-y-4">
          {questionStats.map((stat, index) => (
            <div key={stat.questionId} className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="text-sm font-medium text-gray-500">Q{index + 1}</span>
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800 capitalize">
                      {stat.questionType.replace('-', ' ')}
                    </span>
                  </div>
                  <p className="text-gray-900">{stat.questionText}</p>
                </div>
                <div className="text-right ml-4">
                  <p className={`text-2xl font-bold ${getGradeColor(stat.successRate)}`}>
                    {stat.successRate.toFixed(0)}%
                  </p>
                  <p className="text-sm text-gray-500">success rate</p>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-4 pt-4 border-t border-gray-100">
                <div>
                  <p className="text-sm text-gray-500">Attempts</p>
                  <p className="text-lg font-medium">{stat.totalAttempts}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Correct</p>
                  <p className="text-lg font-medium text-green-600">{stat.correctCount}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Incorrect</p>
                  <p className="text-lg font-medium text-red-600">{stat.incorrectCount}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Avg Points</p>
                  <p className="text-lg font-medium">
                    {stat.averagePoints.toFixed(1)}/{stat.maxPoints}
                  </p>
                </div>
              </div>

              {/* Visual bar for success rate */}
              <div className="mt-4">
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      stat.successRate >= 70
                        ? 'bg-green-500'
                        : stat.successRate >= 50
                          ? 'bg-yellow-500'
                          : 'bg-red-500'
                    }`}
                    style={{ width: `${stat.successRate}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
