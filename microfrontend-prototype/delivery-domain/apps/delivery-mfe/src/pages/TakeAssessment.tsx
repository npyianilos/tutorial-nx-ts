import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api, AssignmentFull, Submission, QuestionResponse, AssessmentQuestionFull } from '../api/client';

const STUDENT_ID = 'student-1'; // Mock student ID

export function TakeAssessment() {
  const navigate = useNavigate();
  const { assignmentId } = useParams<{ assignmentId: string }>();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [assignment, setAssignment] = useState<AssignmentFull | null>(null);
  const [submission, setSubmission] = useState<Submission | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [responses, setResponses] = useState<Map<string, QuestionResponse>>(new Map());
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (assignmentId) {
      loadData();
    }
  }, [assignmentId]);

  const loadData = async () => {
    try {
      setLoading(true);
      const assignmentData = await api.getAssignment(assignmentId!);
      setAssignment(assignmentData);

      // Get or create submission
      let sub = await api.getSubmission(assignmentId!, STUDENT_ID);
      if (!sub) {
        sub = await api.startSubmission(assignmentId!, STUDENT_ID);
      }
      setSubmission(sub);

      // Load existing responses
      const responseMap = new Map<string, QuestionResponse>();
      sub.responses.forEach((r) => {
        responseMap.set(r.questionId, r);
      });
      setResponses(responseMap);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load assessment');
    } finally {
      setLoading(false);
    }
  };

  const saveProgress = useCallback(async () => {
    if (!submission) return;
    try {
      await api.saveProgress(submission.id, Array.from(responses.values()));
    } catch (err) {
      console.error('Failed to save progress:', err);
    }
  }, [submission, responses]);

  const handleAnswer = (questionId: string, answer: string | boolean) => {
    const response: QuestionResponse = {
      questionId,
      answer,
      answeredAt: new Date().toISOString(),
    };
    setResponses((prev) => new Map(prev).set(questionId, response));
  };

  const handleSubmit = async () => {
    if (!submission) return;

    if (!confirm('Are you sure you want to submit? You cannot change your answers after submitting.')) {
      return;
    }

    setSubmitting(true);
    try {
      // Save final responses
      await api.saveProgress(submission.id, Array.from(responses.values()));
      // Submit for grading
      const result = await api.submitForGrading(submission.id);
      setSubmission(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!assignment?.assessment) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Assessment not found</p>
      </div>
    );
  }

  const questions = assignment.assessment.questions;
  const currentQuestion = questions[currentQuestionIndex];

  // Results view
  if (submission?.status === 'graded' || submission?.status === 'submitted') {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">{assignment.title}</h1>
          <div className="flex items-center space-x-4">
            <span
              className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                submission.status === 'graded' ? 'bg-green-100 text-green-800' : 'bg-purple-100 text-purple-800'
              }`}
            >
              {submission.status === 'graded' ? 'Graded' : 'Submitted'}
            </span>
            {submission.status === 'graded' && (
              <span className="text-lg font-medium">
                Score: {submission.score}/{submission.maxScore} ({submission.percentage}%)
              </span>
            )}
          </div>
        </div>

        <div className="space-y-4">
          {questions.map((q, index) => {
            const response = submission.responses.find((r) => r.questionId === q.questionId);
            const result = submission.results?.find((r) => r.questionId === q.questionId);

            return (
              <div key={q.questionId} className="bg-white rounded-lg border border-gray-200 p-6">
                <div className="flex items-start justify-between mb-4">
                  <p className="text-gray-900 font-medium">
                    {index + 1}. {q.question.text}
                  </p>
                  {result && (
                    <span
                      className={`flex-shrink-0 ml-4 inline-flex items-center px-2 py-1 rounded text-xs font-medium ${
                        result.isCorrect === true
                          ? 'bg-green-100 text-green-800'
                          : result.isCorrect === false
                            ? 'bg-red-100 text-red-800'
                            : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {result.isCorrect === true
                        ? `+${result.pointsEarned} pts`
                        : result.isCorrect === false
                          ? '0 pts'
                          : 'Pending'}
                    </span>
                  )}
                </div>

                <div className="text-sm text-gray-600">
                  <p>
                    <strong>Your answer:</strong>{' '}
                    {response ? String(response.answer) : 'No answer'}
                  </p>
                  {assignment.assessment!.settings.showResults && result?.isCorrect === false && (
                    <p className="text-green-600 mt-1">
                      <strong>Correct answer:</strong>{' '}
                      {q.question.type === 'multiple-choice' &&
                        q.question.options?.find((o) => o.isCorrect)?.text}
                      {q.question.type === 'true-false' && String(q.question.correctAnswer)}
                      {q.question.type === 'short-answer' && q.question.correctAnswers?.join(' or ')}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <button
          onClick={() => navigate('/delivery/my-assignments')}
          className="px-4 py-2 text-gray-700 font-medium rounded-lg hover:bg-gray-100"
        >
          Back to Assignments
        </button>
      </div>
    );
  }

  // Assessment taking view
  return (
    <div className="max-w-3xl mx-auto">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      {/* Header */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 mb-6">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">{assignment.title}</h1>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-500">
              {responses.size}/{questions.length} answered
            </span>
            <button
              onClick={saveProgress}
              className="px-3 py-1 text-sm text-blue-600 hover:bg-blue-50 rounded"
            >
              Save Progress
            </button>
          </div>
        </div>

        {/* Question navigation */}
        <div className="flex flex-wrap gap-2 mt-4">
          {questions.map((_, index) => {
            const isAnswered = responses.has(questions[index].questionId);
            const isCurrent = index === currentQuestionIndex;

            return (
              <button
                key={index}
                onClick={() => setCurrentQuestionIndex(index)}
                className={`w-8 h-8 rounded-full text-sm font-medium ${
                  isCurrent
                    ? 'bg-blue-600 text-white'
                    : isAnswered
                      ? 'bg-green-100 text-green-800'
                      : 'bg-gray-100 text-gray-600'
                }`}
              >
                {index + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* Current Question */}
      {currentQuestion && (
        <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
          <div className="flex items-start justify-between mb-4">
            <p className="text-lg text-gray-900">
              <span className="font-medium">Q{currentQuestionIndex + 1}.</span>{' '}
              {currentQuestion.question.text}
            </p>
            <span className="flex-shrink-0 ml-4 text-sm text-gray-500">
              {currentQuestion.points} pts
            </span>
          </div>

          <div className="space-y-3">
            {currentQuestion.question.type === 'multiple-choice' &&
              currentQuestion.question.options?.map((option) => (
                <label
                  key={option.id}
                  className={`flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50 ${
                    responses.get(currentQuestion.questionId)?.answer === option.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200'
                  }`}
                >
                  <input
                    type="radio"
                    name={currentQuestion.questionId}
                    checked={responses.get(currentQuestion.questionId)?.answer === option.id}
                    onChange={() => handleAnswer(currentQuestion.questionId, option.id)}
                    className="w-4 h-4 text-blue-600"
                  />
                  <span className="ml-3">{option.text}</span>
                </label>
              ))}

            {currentQuestion.question.type === 'true-false' && (
              <div className="flex space-x-4">
                {[true, false].map((value) => (
                  <label
                    key={String(value)}
                    className={`flex-1 flex items-center justify-center p-4 border rounded-lg cursor-pointer hover:bg-gray-50 ${
                      responses.get(currentQuestion.questionId)?.answer === value
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200'
                    }`}
                  >
                    <input
                      type="radio"
                      name={currentQuestion.questionId}
                      checked={responses.get(currentQuestion.questionId)?.answer === value}
                      onChange={() => handleAnswer(currentQuestion.questionId, value)}
                      className="w-4 h-4 text-blue-600 mr-2"
                    />
                    <span className="font-medium">{value ? 'True' : 'False'}</span>
                  </label>
                ))}
              </div>
            )}

            {currentQuestion.question.type === 'short-answer' && (
              <input
                type="text"
                value={String(responses.get(currentQuestion.questionId)?.answer || '')}
                onChange={(e) => handleAnswer(currentQuestion.questionId, e.target.value)}
                placeholder="Type your answer..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            )}

            {currentQuestion.question.type === 'essay' && (
              <div>
                <textarea
                  value={String(responses.get(currentQuestion.questionId)?.answer || '')}
                  onChange={(e) => handleAnswer(currentQuestion.questionId, e.target.value)}
                  placeholder="Write your essay..."
                  rows={8}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {(currentQuestion.question.minWords || currentQuestion.question.maxWords) && (
                  <p className="text-sm text-gray-500 mt-2">
                    Word limit: {currentQuestion.question.minWords || 0} -{' '}
                    {currentQuestion.question.maxWords || '∞'} words
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setCurrentQuestionIndex((prev) => Math.max(0, prev - 1))}
          disabled={currentQuestionIndex === 0}
          className="px-4 py-2 text-gray-700 font-medium rounded-lg hover:bg-gray-100 disabled:opacity-50"
        >
          Previous
        </button>

        <div className="flex space-x-3">
          {currentQuestionIndex < questions.length - 1 ? (
            <button
              onClick={() => setCurrentQuestionIndex((prev) => prev + 1)}
              className="px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700"
            >
              Next
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="px-4 py-2 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : 'Submit Assessment'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
