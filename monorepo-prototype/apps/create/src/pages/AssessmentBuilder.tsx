import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Button,
  Input,
  Textarea,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
  Checkbox,
  Modal,
  ModalFooter,
  Table,
  Badge,
} from '@monorepo-prototype/design-system';
import type {
  Assessment,
  AssessmentSettings,
  AssessmentQuestion,
  Question,
  QuestionType,
} from '@monorepo-prototype/types';

// Mock question bank for adding questions
const mockQuestionBank: Question[] = [
  {
    id: '1',
    type: 'multiple-choice',
    text: 'What is the capital of France?',
    points: 10,
    options: [
      { id: 'a', text: 'London', isCorrect: false },
      { id: 'b', text: 'Paris', isCorrect: true },
      { id: 'c', text: 'Berlin', isCorrect: false },
      { id: 'd', text: 'Madrid', isCorrect: false },
    ],
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
  },
  {
    id: '2',
    type: 'true-false',
    text: 'The Earth is flat.',
    points: 5,
    correctAnswer: false,
    createdAt: '2024-01-16T09:30:00Z',
    updatedAt: '2024-01-16T09:30:00Z',
  },
  {
    id: '3',
    type: 'short-answer',
    text: 'What is 2 + 2?',
    points: 5,
    correctAnswers: ['4', 'four', 'Four'],
    caseSensitive: false,
    createdAt: '2024-01-17T14:00:00Z',
    updatedAt: '2024-01-17T14:00:00Z',
  },
  {
    id: '4',
    type: 'essay',
    text: 'Describe the water cycle in your own words.',
    points: 20,
    rubric: 'Must include evaporation, condensation, and precipitation.',
    minWords: 100,
    maxWords: 500,
    createdAt: '2024-01-18T11:00:00Z',
    updatedAt: '2024-01-18T11:00:00Z',
  },
  {
    id: '5',
    type: 'multiple-choice',
    text: 'Which planet is known as the Red Planet?',
    points: 10,
    options: [
      { id: 'a', text: 'Venus', isCorrect: false },
      { id: 'b', text: 'Mars', isCorrect: true },
      { id: 'c', text: 'Jupiter', isCorrect: false },
      { id: 'd', text: 'Saturn', isCorrect: false },
    ],
    createdAt: '2024-01-19T08:00:00Z',
    updatedAt: '2024-01-19T08:00:00Z',
  },
];

// Mock assessments for editing
const mockAssessments: Record<string, Assessment> = {
  '1': {
    id: '1',
    title: 'Geography Quiz - Chapter 5',
    description: 'Test your knowledge of world capitals and landmarks.',
    status: 'published',
    questions: [
      { questionId: '1', order: 1, points: 10 },
      { questionId: '5', order: 2, points: 10 },
    ],
    settings: {
      timeLimit: 30,
      shuffleQuestions: true,
      shuffleOptions: true,
      showResults: true,
      allowRetake: false,
      maxAttempts: 1,
      passingScore: 70,
    },
    totalPoints: 20,
    createdBy: 'teacher-1',
    createdAt: '2024-01-20T10:00:00Z',
    updatedAt: '2024-01-22T14:30:00Z',
  },
  '2': {
    id: '2',
    title: 'Science Fundamentals',
    description: 'Comprehensive test covering basic science concepts.',
    status: 'draft',
    questions: [
      { questionId: '2', order: 1, points: 5 },
      { questionId: '4', order: 2, points: 20 },
    ],
    settings: {
      timeLimit: 45,
      shuffleQuestions: false,
      shuffleOptions: false,
      showResults: true,
      allowRetake: true,
      maxAttempts: 3,
      passingScore: 60,
    },
    totalPoints: 25,
    createdBy: 'teacher-1',
    createdAt: '2024-01-21T09:00:00Z',
    updatedAt: '2024-01-21T09:00:00Z',
  },
};

const typeLabels: Record<QuestionType, string> = {
  'multiple-choice': 'MC',
  'true-false': 'T/F',
  'short-answer': 'SA',
  essay: 'Essay',
};

const typeBadgeVariants: Record<QuestionType, 'primary' | 'success' | 'warning' | 'info'> = {
  'multiple-choice': 'primary',
  'true-false': 'success',
  'short-answer': 'warning',
  essay: 'info',
};

interface FormState {
  title: string;
  description: string;
  questions: AssessmentQuestion[];
  settings: AssessmentSettings;
}

const initialSettings: AssessmentSettings = {
  timeLimit: undefined,
  shuffleQuestions: false,
  shuffleOptions: false,
  showResults: true,
  allowRetake: false,
  maxAttempts: 1,
  passingScore: 70,
};

const initialFormState: FormState = {
  title: '',
  description: '',
  questions: [],
  settings: initialSettings,
};

export function AssessmentBuilder() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);

  const [form, setForm] = useState<FormState>(initialFormState);
  const [isSaving, setIsSaving] = useState(false);
  const [isQuestionModalOpen, setIsQuestionModalOpen] = useState(false);
  const [selectedQuestionIds, setSelectedQuestionIds] = useState<Set<string>>(
    new Set()
  );

  useEffect(() => {
    if (id && mockAssessments[id]) {
      const assessment = mockAssessments[id];
      setForm({
        title: assessment.title,
        description: assessment.description,
        questions: assessment.questions,
        settings: assessment.settings,
      });
    }
  }, [id]);

  const totalPoints = form.questions.reduce((sum, q) => sum + q.points, 0);

  const getQuestionById = (questionId: string): Question | undefined => {
    return mockQuestionBank.find((q) => q.id === questionId);
  };

  const handleAddQuestions = () => {
    const existingIds = new Set(form.questions.map((q) => q.questionId));
    setSelectedQuestionIds(existingIds);
    setIsQuestionModalOpen(true);
  };

  const handleQuestionToggle = (questionId: string) => {
    setSelectedQuestionIds((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(questionId)) {
        newSet.delete(questionId);
      } else {
        newSet.add(questionId);
      }
      return newSet;
    });
  };

  const handleConfirmQuestions = () => {
    const existingIds = new Set(form.questions.map((q) => q.questionId));
    const newQuestions: AssessmentQuestion[] = [...form.questions];

    selectedQuestionIds.forEach((questionId) => {
      if (!existingIds.has(questionId)) {
        const question = getQuestionById(questionId);
        if (question) {
          newQuestions.push({
            questionId,
            order: newQuestions.length + 1,
            points: question.points,
          });
        }
      }
    });

    // Remove questions that were deselected
    const filteredQuestions = newQuestions.filter((q) =>
      selectedQuestionIds.has(q.questionId)
    );

    // Update order
    const reorderedQuestions = filteredQuestions.map((q, index) => ({
      ...q,
      order: index + 1,
    }));

    setForm((prev) => ({ ...prev, questions: reorderedQuestions }));
    setIsQuestionModalOpen(false);
  };

  const handleRemoveQuestion = (questionId: string) => {
    setForm((prev) => ({
      ...prev,
      questions: prev.questions
        .filter((q) => q.questionId !== questionId)
        .map((q, index) => ({ ...q, order: index + 1 })),
    }));
  };

  const handlePointsChange = (questionId: string, points: number) => {
    setForm((prev) => ({
      ...prev,
      questions: prev.questions.map((q) =>
        q.questionId === questionId ? { ...q, points } : q
      ),
    }));
  };

  const moveQuestion = (index: number, direction: 'up' | 'down') => {
    const newQuestions = [...form.questions];
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= newQuestions.length) return;

    [newQuestions[index], newQuestions[newIndex]] = [
      newQuestions[newIndex],
      newQuestions[index],
    ];

    // Update order numbers
    const reorderedQuestions = newQuestions.map((q, i) => ({
      ...q,
      order: i + 1,
    }));

    setForm((prev) => ({ ...prev, questions: reorderedQuestions }));
  };

  const handleSave = async (publish = false) => {
    setIsSaving(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 500));
    console.log('Saving assessment:', { ...form, status: publish ? 'published' : 'draft' });
    setIsSaving(false);
    navigate('/create/assessments');
  };

  const handleCancel = () => {
    navigate('/create/assessments');
  };

  const questionBankColumns = [
    {
      key: 'select',
      header: '',
      render: (question: Question) => (
        <Checkbox
          checked={selectedQuestionIds.has(question.id)}
          onChange={() => handleQuestionToggle(question.id)}
        />
      ),
      className: 'w-12',
    },
    {
      key: 'text',
      header: 'Question',
      render: (question: Question) => (
        <div className="max-w-md truncate" title={question.text}>
          {question.text}
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      render: (question: Question) => (
        <Badge variant={typeBadgeVariants[question.type]} size="sm">
          {typeLabels[question.type]}
        </Badge>
      ),
    },
    {
      key: 'points',
      header: 'Points',
      render: (question: Question) => question.points,
    },
  ];

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          {isEditing ? 'Edit Assessment' : 'Create Assessment'}
        </h1>
        <p className="text-gray-500 mt-1">
          {isEditing
            ? 'Update the assessment details and questions'
            : 'Build a new assessment by adding questions and configuring settings'}
        </p>
      </div>

      <div className="space-y-6">
        {/* Basic Info */}
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Input
                label="Assessment Title"
                value={form.title}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, title: e.target.value }))
                }
                placeholder="Enter assessment title"
              />
              <Textarea
                label="Description"
                value={form.description}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, description: e.target.value }))
                }
                placeholder="Enter a brief description of this assessment"
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        {/* Questions */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle>Questions</CardTitle>
                <p className="text-sm text-gray-500 mt-1">
                  {form.questions.length} question
                  {form.questions.length !== 1 ? 's' : ''} | {totalPoints} total
                  points
                </p>
              </div>
              <Button variant="outline" onClick={handleAddQuestions}>
                Add Questions
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {form.questions.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <p>No questions added yet.</p>
                <p className="text-sm mt-1">
                  Click "Add Questions" to select from your question bank.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {form.questions.map((aq, index) => {
                  const question = getQuestionById(aq.questionId);
                  if (!question) return null;

                  return (
                    <div
                      key={aq.questionId}
                      className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg"
                    >
                      <div className="flex flex-col gap-1">
                        <button
                          onClick={() => moveQuestion(index, 'up')}
                          disabled={index === 0}
                          className="p-1 hover:bg-gray-200 rounded disabled:opacity-30"
                        >
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M5 15l7-7 7 7"
                            />
                          </svg>
                        </button>
                        <button
                          onClick={() => moveQuestion(index, 'down')}
                          disabled={index === form.questions.length - 1}
                          className="p-1 hover:bg-gray-200 rounded disabled:opacity-30"
                        >
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M19 9l-7 7-7-7"
                            />
                          </svg>
                        </button>
                      </div>
                      <div className="w-8 h-8 flex items-center justify-center bg-blue-100 text-blue-600 rounded-full font-medium">
                        {aq.order}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <Badge
                            variant={typeBadgeVariants[question.type]}
                            size="sm"
                          >
                            {typeLabels[question.type]}
                          </Badge>
                          <span className="text-gray-900 truncate max-w-md">
                            {question.text}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          min={1}
                          value={aq.points}
                          onChange={(e) =>
                            handlePointsChange(
                              aq.questionId,
                              parseInt(e.target.value) || 0
                            )
                          }
                          className="w-20"
                        />
                        <span className="text-sm text-gray-500">pts</span>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveQuestion(aq.questionId)}
                      >
                        Remove
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Settings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-6">
              <Input
                label="Time Limit (minutes)"
                type="number"
                min={0}
                value={form.settings.timeLimit || ''}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    settings: {
                      ...prev.settings,
                      timeLimit: e.target.value
                        ? parseInt(e.target.value)
                        : undefined,
                    },
                  }))
                }
                placeholder="No limit"
                helperText="Leave empty for no time limit"
              />
              <Input
                label="Passing Score (%)"
                type="number"
                min={0}
                max={100}
                value={form.settings.passingScore || ''}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    settings: {
                      ...prev.settings,
                      passingScore: e.target.value
                        ? parseInt(e.target.value)
                        : undefined,
                    },
                  }))
                }
                placeholder="70"
              />
              <div className="col-span-2 space-y-4">
                <Checkbox
                  label="Shuffle questions"
                  checked={form.settings.shuffleQuestions}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      settings: {
                        ...prev.settings,
                        shuffleQuestions: e.target.checked,
                      },
                    }))
                  }
                />
                <Checkbox
                  label="Shuffle answer options (for multiple choice)"
                  checked={form.settings.shuffleOptions}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      settings: {
                        ...prev.settings,
                        shuffleOptions: e.target.checked,
                      },
                    }))
                  }
                />
                <Checkbox
                  label="Show results to students after submission"
                  checked={form.settings.showResults}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      settings: {
                        ...prev.settings,
                        showResults: e.target.checked,
                      },
                    }))
                  }
                />
                <Checkbox
                  label="Allow retakes"
                  checked={form.settings.allowRetake}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      settings: {
                        ...prev.settings,
                        allowRetake: e.target.checked,
                      },
                    }))
                  }
                />
                {form.settings.allowRetake && (
                  <div className="ml-6">
                    <Input
                      label="Maximum Attempts"
                      type="number"
                      min={1}
                      value={form.settings.maxAttempts || 1}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          settings: {
                            ...prev.settings,
                            maxAttempts: parseInt(e.target.value) || 1,
                          },
                        }))
                      }
                      className="w-32"
                    />
                  </div>
                )}
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex justify-between">
            <Button variant="outline" onClick={handleCancel}>
              Cancel
            </Button>
            <div className="flex gap-3">
              <Button
                variant="secondary"
                onClick={() => handleSave(false)}
                isLoading={isSaving}
              >
                Save as Draft
              </Button>
              <Button
                onClick={() => handleSave(true)}
                isLoading={isSaving}
                disabled={form.questions.length === 0 || !form.title}
              >
                {isEditing ? 'Update & Publish' : 'Save & Publish'}
              </Button>
            </div>
          </CardFooter>
        </Card>
      </div>

      {/* Question Bank Modal */}
      <Modal
        isOpen={isQuestionModalOpen}
        onClose={() => setIsQuestionModalOpen(false)}
        title="Add Questions from Bank"
        size="xl"
      >
        <div className="mb-4 text-sm text-gray-500">
          Select questions to add to your assessment. You can adjust points
          after adding.
        </div>
        <div className="max-h-96 overflow-y-auto">
          <Table
            columns={questionBankColumns}
            data={mockQuestionBank}
            keyField="id"
            onRowClick={(q) => handleQuestionToggle(q.id)}
          />
        </div>
        <ModalFooter>
          <Button variant="outline" onClick={() => setIsQuestionModalOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleConfirmQuestions}>
            Add {selectedQuestionIds.size} Question
            {selectedQuestionIds.size !== 1 ? 's' : ''}
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  );
}

export default AssessmentBuilder;
