import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
  RadioGroup,
  Textarea,
  Input,
  Modal,
  ModalFooter,
} from '@monorepo-prototype/design-system';
import type { RadioOption } from '@monorepo-prototype/design-system';
import type {
  Question,
  MultipleChoiceQuestion,
  TrueFalseQuestion,
  ShortAnswerQuestion,
  EssayQuestion,
  QuestionResponse,
} from '@monorepo-prototype/types';

// Mock assessment data
interface AssessmentData {
  id: string;
  title: string;
  instructions?: string;
  questions: Question[];
  timeLimit?: number; // minutes
}

const mockAssessmentData: AssessmentData = {
  id: 'assess-1',
  title: 'Basic Algebra Quiz',
  instructions:
    'Answer all questions to the best of your ability. You can navigate between questions using the Previous and Next buttons.',
  timeLimit: 30,
  questions: [
    {
      id: 'q1',
      type: 'multiple-choice',
      text: 'What is the value of x in the equation 2x + 5 = 15?',
      points: 10,
      options: [
        { id: 'a', text: 'x = 3', isCorrect: false },
        { id: 'b', text: 'x = 5', isCorrect: true },
        { id: 'c', text: 'x = 7', isCorrect: false },
        { id: 'd', text: 'x = 10', isCorrect: false },
      ],
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
    } as MultipleChoiceQuestion,
    {
      id: 'q2',
      type: 'true-false',
      text: 'The square root of 144 is 12.',
      points: 5,
      correctAnswer: true,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
    } as TrueFalseQuestion,
    {
      id: 'q3',
      type: 'short-answer',
      text: 'What is 7 multiplied by 8?',
      points: 5,
      correctAnswers: ['56'],
      caseSensitive: false,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
    } as ShortAnswerQuestion,
    {
      id: 'q4',
      type: 'multiple-choice',
      text: 'Which of the following is a prime number?',
      points: 10,
      options: [
        { id: 'a', text: '4', isCorrect: false },
        { id: 'b', text: '9', isCorrect: false },
        { id: 'c', text: '11', isCorrect: true },
        { id: 'd', text: '15', isCorrect: false },
      ],
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
    } as MultipleChoiceQuestion,
    {
      id: 'q5',
      type: 'essay',
      text: 'Explain in your own words what a variable represents in algebra and provide an example of how variables are used in real-world scenarios.',
      points: 20,
      rubric:
        'Clear explanation of variables, relevant real-world example, proper grammar.',
      minWords: 50,
      maxWords: 200,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
    } as EssayQuestion,
  ],
};

type Answer = string | boolean | string[];

export function TakeAssessment() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [assessment] = useState<AssessmentData>(mockAssessmentData);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Map<string, Answer>>(new Map());
  const [timeRemaining, setTimeRemaining] = useState<number | null>(
    assessment.timeLimit ? assessment.timeLimit * 60 : null
  );
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const currentQuestion = assessment.questions[currentQuestionIndex];
  const totalQuestions = assessment.questions.length;
  const isFirstQuestion = currentQuestionIndex === 0;
  const isLastQuestion = currentQuestionIndex === totalQuestions - 1;

  // Timer effect
  useEffect(() => {
    if (timeRemaining === null || timeRemaining <= 0) return;

    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev === null || prev <= 0) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeRemaining]);

  // Auto-submit when time runs out
  useEffect(() => {
    if (timeRemaining === 0) {
      handleSubmit();
    }
  }, [timeRemaining]);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleAnswerChange = (questionId: string, answer: Answer) => {
    setAnswers((prev) => new Map(prev).set(questionId, answer));
  };

  const handlePrevious = () => {
    if (!isFirstQuestion) {
      setCurrentQuestionIndex((prev) => prev - 1);
    }
  };

  const handleNext = () => {
    if (!isLastQuestion) {
      setCurrentQuestionIndex((prev) => prev + 1);
    }
  };

  const handleJumpToQuestion = (index: number) => {
    setCurrentQuestionIndex(index);
  };

  const handleSubmitClick = () => {
    setShowSubmitModal(true);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);

    try {
      // Build submission data
      const responses: QuestionResponse[] = assessment.questions.map((q) => ({
        questionId: q.id,
        answer: answers.get(q.id) || '',
        answeredAt: new Date().toISOString(),
      }));

      console.log('Submitting assessment:', {
        assignmentId: id,
        responses,
      });

      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // Navigate to success page or assignment list
      navigate('/delivery/my-assignments');
    } catch (error) {
      console.error('Error submitting assessment:', error);
    } finally {
      setIsSubmitting(false);
      setShowSubmitModal(false);
    }
  };

  const getAnsweredCount = (): number => {
    return assessment.questions.filter((q) => {
      const answer = answers.get(q.id);
      if (answer === undefined || answer === null) return false;
      if (typeof answer === 'string' && answer.trim() === '') return false;
      return true;
    }).length;
  };

  const renderQuestionContent = () => {
    const answer = answers.get(currentQuestion.id);

    switch (currentQuestion.type) {
      case 'multiple-choice': {
        const mcQuestion = currentQuestion as MultipleChoiceQuestion;
        const options: RadioOption[] = mcQuestion.options.map((opt) => ({
          value: opt.id,
          label: opt.text,
        }));

        return (
          <RadioGroup
            name={`question-${currentQuestion.id}`}
            options={options}
            value={answer as string | undefined}
            onChange={(value) =>
              handleAnswerChange(currentQuestion.id, value)
            }
            direction="vertical"
          />
        );
      }

      case 'true-false': {
        const tfOptions: RadioOption[] = [
          { value: 'true', label: 'True' },
          { value: 'false', label: 'False' },
        ];

        return (
          <RadioGroup
            name={`question-${currentQuestion.id}`}
            options={tfOptions}
            value={
              answer !== undefined ? String(answer) : undefined
            }
            onChange={(value) =>
              handleAnswerChange(currentQuestion.id, value === 'true')
            }
            direction="horizontal"
          />
        );
      }

      case 'short-answer': {
        return (
          <Input
            placeholder="Enter your answer"
            value={(answer as string) || ''}
            onChange={(e) =>
              handleAnswerChange(currentQuestion.id, e.target.value)
            }
          />
        );
      }

      case 'essay': {
        const essayQuestion = currentQuestion as EssayQuestion;
        const wordCount = ((answer as string) || '')
          .trim()
          .split(/\s+/)
          .filter(Boolean).length;

        return (
          <div>
            <Textarea
              placeholder="Write your answer here..."
              value={(answer as string) || ''}
              onChange={(e) =>
                handleAnswerChange(currentQuestion.id, e.target.value)
              }
              rows={8}
            />
            <div className="mt-2 text-sm text-gray-500 flex justify-between">
              <span>Word count: {wordCount}</span>
              {essayQuestion.minWords && essayQuestion.maxWords && (
                <span>
                  Required: {essayQuestion.minWords} - {essayQuestion.maxWords}{' '}
                  words
                </span>
              )}
            </div>
          </div>
        );
      }

      default:
        return <p>Unknown question type</p>;
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Header with timer */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {assessment.title}
          </h1>
          {assessment.instructions && (
            <p className="text-gray-600 mt-1">{assessment.instructions}</p>
          )}
        </div>
        {timeRemaining !== null && (
          <div
            className={`text-lg font-mono font-bold px-4 py-2 rounded-lg ${
              timeRemaining < 300
                ? 'bg-red-100 text-red-700'
                : 'bg-blue-100 text-blue-700'
            }`}
          >
            Time: {formatTime(timeRemaining)}
          </div>
        )}
      </div>

      {/* Question navigation dots */}
      <div className="mb-6 flex items-center gap-2 flex-wrap">
        {assessment.questions.map((q, index) => {
          const isAnswered = answers.has(q.id) && answers.get(q.id) !== '';
          const isCurrent = index === currentQuestionIndex;

          return (
            <button
              key={q.id}
              onClick={() => handleJumpToQuestion(index)}
              className={`w-8 h-8 rounded-full text-sm font-medium transition-colors
                ${
                  isCurrent
                    ? 'bg-blue-600 text-white'
                    : isAnswered
                      ? 'bg-green-100 text-green-700 hover:bg-green-200'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }
              `}
              title={`Question ${index + 1}${isAnswered ? ' (answered)' : ''}`}
            >
              {index + 1}
            </button>
          );
        })}
      </div>

      {/* Question card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>
              Question {currentQuestionIndex + 1} of {totalQuestions}
            </CardTitle>
            <span className="text-sm text-gray-500">
              {currentQuestion.points} point
              {currentQuestion.points !== 1 ? 's' : ''}
            </span>
          </div>
        </CardHeader>
        <CardContent>
          <div className="mb-6">
            <p className="text-lg text-gray-900">{currentQuestion.text}</p>
          </div>
          {renderQuestionContent()}
        </CardContent>
        <CardFooter>
          <div className="flex items-center justify-between w-full">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={isFirstQuestion}
            >
              Previous
            </Button>

            <div className="flex gap-3">
              {isLastQuestion ? (
                <Button onClick={handleSubmitClick}>Submit Assessment</Button>
              ) : (
                <Button onClick={handleNext}>Next</Button>
              )}
            </div>
          </div>
        </CardFooter>
      </Card>

      {/* Progress indicator */}
      <div className="mt-4 text-center text-sm text-gray-500">
        {getAnsweredCount()} of {totalQuestions} questions answered
      </div>

      {/* Submit confirmation modal */}
      <Modal
        isOpen={showSubmitModal}
        onClose={() => setShowSubmitModal(false)}
        title="Submit Assessment"
      >
        <div className="py-4">
          <p className="text-gray-700 mb-4">
            Are you sure you want to submit your assessment?
          </p>
          <p className="text-gray-600">
            You have answered{' '}
            <span className="font-semibold">{getAnsweredCount()}</span> out of{' '}
            <span className="font-semibold">{totalQuestions}</span> questions.
          </p>
          {getAnsweredCount() < totalQuestions && (
            <p className="text-yellow-600 mt-2">
              Warning: You have{' '}
              {totalQuestions - getAnsweredCount()} unanswered question
              {totalQuestions - getAnsweredCount() !== 1 ? 's' : ''}.
            </p>
          )}
        </div>
        <ModalFooter>
          <Button
            variant="outline"
            onClick={() => setShowSubmitModal(false)}
            disabled={isSubmitting}
          >
            Continue Assessment
          </Button>
          <Button onClick={handleSubmit} isLoading={isSubmitting}>
            Submit
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  );
}

export default TakeAssessment;
