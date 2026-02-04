import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardContent, Badge, Button } from '@monorepo-prototype/design-system';
import type { QuestionType } from '@monorepo-prototype/types';

// Types for student report
interface QuestionResult {
  id: string;
  questionNumber: number;
  questionType: QuestionType;
  questionText: string;
  studentAnswer: string | boolean | string[];
  correctAnswer: string | boolean | string[];
  isCorrect: boolean | null;
  pointsEarned: number;
  maxPoints: number;
  feedback?: string;
  options?: { id: string; text: string; isCorrect: boolean }[];
}

interface SubmissionDetails {
  id: string;
  assignmentTitle: string;
  className: string;
  studentName: string;
  score: number;
  maxScore: number;
  percentage: number;
  submittedAt: string;
  gradedAt: string;
  timeSpent: number; // in minutes
  feedback?: string;
  questions: QuestionResult[];
}

// Mock data for student submission report
const mockSubmissionDetails: Record<string, SubmissionDetails> = {
  's1': {
    id: 's1',
    assignmentTitle: 'Chapter 5 Quiz',
    className: 'Math 101 - Period 1',
    studentName: 'Alice Johnson',
    score: 95,
    maxScore: 100,
    percentage: 95,
    submittedAt: '2024-01-14T10:30:00Z',
    gradedAt: '2024-01-14T14:00:00Z',
    timeSpent: 25,
    feedback: 'Excellent work! Your understanding of quadratic equations is outstanding. Keep up the great effort!',
    questions: [
      {
        id: 'q1',
        questionNumber: 1,
        questionType: 'multiple-choice',
        questionText: 'What is the solution to the equation x^2 - 5x + 6 = 0?',
        studentAnswer: 'x = 2 and x = 3',
        correctAnswer: 'x = 2 and x = 3',
        isCorrect: true,
        pointsEarned: 10,
        maxPoints: 10,
        options: [
          { id: 'a', text: 'x = 1 and x = 6', isCorrect: false },
          { id: 'b', text: 'x = 2 and x = 3', isCorrect: true },
          { id: 'c', text: 'x = -2 and x = -3', isCorrect: false },
          { id: 'd', text: 'x = 5 and x = 1', isCorrect: false },
        ],
      },
      {
        id: 'q2',
        questionNumber: 2,
        questionType: 'true-false',
        questionText: 'The quadratic formula can be used to solve any quadratic equation.',
        studentAnswer: true,
        correctAnswer: true,
        isCorrect: true,
        pointsEarned: 10,
        maxPoints: 10,
      },
      {
        id: 'q3',
        questionNumber: 3,
        questionType: 'multiple-choice',
        questionText: 'What is the discriminant of the equation 2x^2 + 4x + 2 = 0?',
        studentAnswer: '0',
        correctAnswer: '0',
        isCorrect: true,
        pointsEarned: 10,
        maxPoints: 10,
        options: [
          { id: 'a', text: '8', isCorrect: false },
          { id: 'b', text: '0', isCorrect: true },
          { id: 'c', text: '-8', isCorrect: false },
          { id: 'd', text: '16', isCorrect: false },
        ],
      },
      {
        id: 'q4',
        questionNumber: 4,
        questionType: 'short-answer',
        questionText: 'Solve for x: x^2 = 49. Write both solutions separated by a comma.',
        studentAnswer: '7, -7',
        correctAnswer: '7, -7',
        isCorrect: true,
        pointsEarned: 15,
        maxPoints: 15,
      },
      {
        id: 'q5',
        questionNumber: 5,
        questionType: 'multiple-choice',
        questionText: 'Which of the following is NOT a method for solving quadratic equations?',
        studentAnswer: 'Cross multiplication',
        correctAnswer: 'Cross multiplication',
        isCorrect: true,
        pointsEarned: 10,
        maxPoints: 10,
        options: [
          { id: 'a', text: 'Factoring', isCorrect: false },
          { id: 'b', text: 'Quadratic formula', isCorrect: false },
          { id: 'c', text: 'Completing the square', isCorrect: false },
          { id: 'd', text: 'Cross multiplication', isCorrect: true },
        ],
      },
      {
        id: 'q6',
        questionNumber: 6,
        questionType: 'true-false',
        questionText: 'A quadratic equation can have at most 2 real solutions.',
        studentAnswer: true,
        correctAnswer: true,
        isCorrect: true,
        pointsEarned: 10,
        maxPoints: 10,
      },
      {
        id: 'q7',
        questionNumber: 7,
        questionType: 'essay',
        questionText: 'Explain the relationship between the discriminant and the number of solutions a quadratic equation has.',
        studentAnswer: 'The discriminant (b^2 - 4ac) determines the number and type of solutions. If the discriminant is positive, there are two distinct real solutions. If it equals zero, there is exactly one real solution (a repeated root). If negative, there are no real solutions, but two complex conjugate solutions.',
        correctAnswer: 'The discriminant determines the nature of solutions.',
        isCorrect: null,
        pointsEarned: 18,
        maxPoints: 20,
        feedback: 'Excellent explanation! You covered all three cases clearly. Minor deduction for not mentioning the formula itself.',
      },
      {
        id: 'q8',
        questionNumber: 8,
        questionType: 'short-answer',
        questionText: 'What is the vertex form of a quadratic equation?',
        studentAnswer: 'y = a(x - h)^2 + k',
        correctAnswer: 'y = a(x - h)^2 + k',
        isCorrect: true,
        pointsEarned: 10,
        maxPoints: 10,
      },
      {
        id: 'q9',
        questionNumber: 9,
        questionType: 'multiple-choice',
        questionText: 'If a parabola opens downward, what must be true about the coefficient "a"?',
        studentAnswer: 'a < 0',
        correctAnswer: 'a < 0',
        isCorrect: false,
        pointsEarned: 0,
        maxPoints: 5,
        feedback: 'You selected the wrong option. Remember: negative "a" means the parabola opens downward.',
        options: [
          { id: 'a', text: 'a > 0', isCorrect: false },
          { id: 'b', text: 'a < 0', isCorrect: true },
          { id: 'c', text: 'a = 0', isCorrect: false },
          { id: 'd', text: 'a = 1', isCorrect: false },
        ],
      },
      {
        id: 'q10',
        questionNumber: 10,
        questionType: 'short-answer',
        questionText: 'Find the axis of symmetry for the parabola y = x^2 - 6x + 8.',
        studentAnswer: 'x = 3',
        correctAnswer: 'x = 3',
        isCorrect: false,
        pointsEarned: 2,
        maxPoints: 10,
        feedback: 'Correct answer but you did not show your work. Partial credit awarded.',
      },
    ],
  },
};

// Helper function to get score color class
function getScoreColorClass(score: number): string {
  if (score >= 80) return 'text-green-600';
  if (score >= 60) return 'text-yellow-600';
  return 'text-red-600';
}

// Helper function to get score background class
function getScoreBgClass(score: number): string {
  if (score >= 80) return 'bg-green-50 border-green-200';
  if (score >= 60) return 'bg-yellow-50 border-yellow-200';
  return 'bg-red-50 border-red-200';
}

// Helper function to get badge variant
function getResultBadgeVariant(isCorrect: boolean | null): 'success' | 'warning' | 'danger' {
  if (isCorrect === true) return 'success';
  if (isCorrect === null) return 'warning';
  return 'danger';
}

// Helper function to format question type
function formatQuestionType(type: QuestionType): string {
  switch (type) {
    case 'multiple-choice':
      return 'Multiple Choice';
    case 'true-false':
      return 'True/False';
    case 'short-answer':
      return 'Short Answer';
    case 'essay':
      return 'Essay';
    default:
      return type;
  }
}

// Helper function to format answer display
function formatAnswer(answer: string | boolean | string[]): string {
  if (typeof answer === 'boolean') {
    return answer ? 'True' : 'False';
  }
  if (Array.isArray(answer)) {
    return answer.join(', ');
  }
  return String(answer);
}

// Question result card component
function QuestionCard({ question }: { question: QuestionResult }) {
  const pointsPercentage = (question.pointsEarned / question.maxPoints) * 100;

  return (
    <Card className={`border ${question.isCorrect === true ? 'border-green-200' : question.isCorrect === false ? 'border-red-200' : 'border-yellow-200'}`}>
      <CardContent>
        {/* Question header */}
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-3">
            <span className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-100 text-sm font-medium text-gray-700">
              {question.questionNumber}
            </span>
            <Badge variant="default" size="sm">
              {formatQuestionType(question.questionType)}
            </Badge>
          </div>
          <div className="text-right">
            <Badge variant={getResultBadgeVariant(question.isCorrect)} size="md">
              {question.pointsEarned}/{question.maxPoints} pts
            </Badge>
          </div>
        </div>

        {/* Question text */}
        <div className="mb-4">
          <p className="text-gray-900 font-medium">{question.questionText}</p>
        </div>

        {/* Multiple choice options */}
        {question.options && (
          <div className="mb-4 space-y-2">
            {question.options.map((option) => {
              const isStudentAnswer = formatAnswer(question.studentAnswer) === option.text;
              const showAsCorrect = option.isCorrect;
              const showAsIncorrect = isStudentAnswer && !option.isCorrect;

              return (
                <div
                  key={option.id}
                  className={`p-2 rounded border ${
                    showAsCorrect
                      ? 'bg-green-50 border-green-300'
                      : showAsIncorrect
                      ? 'bg-red-50 border-red-300'
                      : 'bg-gray-50 border-gray-200'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {showAsCorrect && (
                      <span className="text-green-600 text-sm font-medium">[Correct]</span>
                    )}
                    {isStudentAnswer && (
                      <span className={`text-sm font-medium ${showAsIncorrect ? 'text-red-600' : 'text-green-600'}`}>
                        [Your Answer]
                      </span>
                    )}
                    <span className="text-gray-700">{option.text}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* True/False answer display */}
        {question.questionType === 'true-false' && (
          <div className="mb-4 grid grid-cols-2 gap-4">
            <div className={`p-3 rounded border ${
              question.correctAnswer === true
                ? 'bg-green-50 border-green-300'
                : question.studentAnswer === true
                ? 'bg-red-50 border-red-300'
                : 'bg-gray-50 border-gray-200'
            }`}>
              <div className="flex items-center justify-between">
                <span>True</span>
                <div className="flex gap-1">
                  {question.correctAnswer === true && <span className="text-xs text-green-600">[Correct]</span>}
                  {question.studentAnswer === true && (
                    <span className={`text-xs ${question.isCorrect ? 'text-green-600' : 'text-red-600'}`}>[Your Answer]</span>
                  )}
                </div>
              </div>
            </div>
            <div className={`p-3 rounded border ${
              question.correctAnswer === false
                ? 'bg-green-50 border-green-300'
                : question.studentAnswer === false
                ? 'bg-red-50 border-red-300'
                : 'bg-gray-50 border-gray-200'
            }`}>
              <div className="flex items-center justify-between">
                <span>False</span>
                <div className="flex gap-1">
                  {question.correctAnswer === false && <span className="text-xs text-green-600">[Correct]</span>}
                  {question.studentAnswer === false && (
                    <span className={`text-xs ${question.isCorrect ? 'text-green-600' : 'text-red-600'}`}>[Your Answer]</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Short answer / Essay display */}
        {(question.questionType === 'short-answer' || question.questionType === 'essay') && (
          <div className="mb-4 space-y-3">
            <div>
              <p className="text-sm font-medium text-gray-500 mb-1">Your Answer:</p>
              <div className={`p-3 rounded border ${question.isCorrect === true ? 'bg-green-50 border-green-300' : question.isCorrect === false ? 'bg-red-50 border-red-300' : 'bg-yellow-50 border-yellow-300'}`}>
                <p className="text-gray-700 whitespace-pre-wrap">{formatAnswer(question.studentAnswer)}</p>
              </div>
            </div>
            {question.questionType === 'short-answer' && question.isCorrect === false && (
              <div>
                <p className="text-sm font-medium text-gray-500 mb-1">Correct Answer:</p>
                <div className="p-3 rounded border bg-green-50 border-green-300">
                  <p className="text-gray-700">{formatAnswer(question.correctAnswer)}</p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Feedback */}
        {question.feedback && (
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded">
            <p className="text-sm font-medium text-blue-800 mb-1">Feedback:</p>
            <p className="text-sm text-blue-700">{question.feedback}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function StudentReport() {
  const { id } = useParams<{ id: string }>();
  const [isLoading, setIsLoading] = useState(true);
  const [submission, setSubmission] = useState<SubmissionDetails | null>(null);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      await new Promise((resolve) => setTimeout(resolve, 500));

      const submissionId = id || 's1';
      setSubmission(mockSubmissionDetails[submissionId] || mockSubmissionDetails['s1']);
      setIsLoading(false);
    };
    loadData();
  }, [id]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!submission) {
    return (
      <div className="p-6 text-center">
        <p className="text-gray-500">Submission not found</p>
        <Link to="/reporting/my-grades" className="text-blue-600 hover:underline mt-2 inline-block">
          Return to My Grades
        </Link>
      </div>
    );
  }

  const correctCount = submission.questions.filter((q) => q.isCorrect === true).length;
  const incorrectCount = submission.questions.filter((q) => q.isCorrect === false).length;
  const manuallyGraded = submission.questions.filter((q) => q.isCorrect === null).length;

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <Link to="/reporting/my-grades" className="text-blue-600 hover:underline text-sm mb-2 inline-block">
          Back to My Grades
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">{submission.assignmentTitle}</h1>
        <p className="text-gray-600">{submission.className}</p>
      </div>

      {/* Summary Card */}
      <Card className={`mb-8 ${getScoreBgClass(submission.percentage)}`}>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center md:text-left">
              <p className="text-sm text-gray-500 mb-1">Final Score</p>
              <p className={`text-4xl font-bold ${getScoreColorClass(submission.percentage)}`}>
                {submission.percentage}%
              </p>
              <p className="text-sm text-gray-500">{submission.score}/{submission.maxScore} points</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">Correct Answers</p>
              <p className="text-2xl font-bold text-green-600">{correctCount}</p>
              <p className="text-xs text-gray-400">out of {submission.questions.length} questions</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">Incorrect Answers</p>
              <p className="text-2xl font-bold text-red-600">{incorrectCount}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">Time Spent</p>
              <p className="text-2xl font-bold text-gray-700">{submission.timeSpent} min</p>
            </div>
          </div>

          {/* Overall feedback */}
          {submission.feedback && (
            <div className="mt-6 p-4 bg-white rounded-lg border border-gray-200">
              <p className="text-sm font-medium text-gray-500 mb-2">Overall Feedback from Teacher:</p>
              <p className="text-gray-700">{submission.feedback}</p>
            </div>
          )}

          {/* Timestamps */}
          <div className="mt-4 flex gap-6 text-sm text-gray-500">
            <span>Submitted: {new Date(submission.submittedAt).toLocaleString()}</span>
            <span>Graded: {new Date(submission.gradedAt).toLocaleString()}</span>
          </div>
        </CardContent>
      </Card>

      {/* Questions */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Question Results</h2>
        <div className="space-y-4">
          {submission.questions.map((question) => (
            <QuestionCard key={question.id} question={question} />
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-4">
        <Link to="/reporting/my-grades">
          <Button variant="secondary">Back to My Grades</Button>
        </Link>
      </div>
    </div>
  );
}

export default StudentReport;
