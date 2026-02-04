import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Button,
  Input,
  Select,
  Textarea,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
  Checkbox,
} from '@monorepo-prototype/design-system';
import type {
  Question,
  QuestionType,
  MultipleChoiceOption,
  MultipleChoiceQuestion,
  TrueFalseQuestion,
  ShortAnswerQuestion,
  EssayQuestion,
} from '@monorepo-prototype/types';

// Mock data for editing existing questions
const mockQuestions: Record<string, Question> = {
  '1': {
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
  '2': {
    id: '2',
    type: 'true-false',
    text: 'The Earth is flat.',
    points: 5,
    correctAnswer: false,
    createdAt: '2024-01-16T09:30:00Z',
    updatedAt: '2024-01-16T09:30:00Z',
  },
  '3': {
    id: '3',
    type: 'short-answer',
    text: 'What is 2 + 2?',
    points: 5,
    correctAnswers: ['4', 'four', 'Four'],
    caseSensitive: false,
    createdAt: '2024-01-17T14:00:00Z',
    updatedAt: '2024-01-17T14:00:00Z',
  },
  '4': {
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
};

const questionTypeOptions = [
  { value: 'multiple-choice', label: 'Multiple Choice' },
  { value: 'true-false', label: 'True/False' },
  { value: 'short-answer', label: 'Short Answer' },
  { value: 'essay', label: 'Essay' },
];

interface FormState {
  text: string;
  type: QuestionType;
  points: number;
  // Multiple Choice
  options: MultipleChoiceOption[];
  // True/False
  correctAnswer: boolean;
  // Short Answer
  correctAnswers: string[];
  caseSensitive: boolean;
  // Essay
  rubric: string;
  minWords: number;
  maxWords: number;
}

const initialFormState: FormState = {
  text: '',
  type: 'multiple-choice',
  points: 10,
  options: [
    { id: '1', text: '', isCorrect: false },
    { id: '2', text: '', isCorrect: false },
    { id: '3', text: '', isCorrect: false },
    { id: '4', text: '', isCorrect: false },
  ],
  correctAnswer: true,
  correctAnswers: [''],
  caseSensitive: false,
  rubric: '',
  minWords: 0,
  maxWords: 500,
};

export function QuestionEditor() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);

  const [form, setForm] = useState<FormState>(initialFormState);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (id && mockQuestions[id]) {
      const question = mockQuestions[id];
      setForm({
        text: question.text,
        type: question.type,
        points: question.points,
        options:
          question.type === 'multiple-choice'
            ? (question as MultipleChoiceQuestion).options
            : initialFormState.options,
        correctAnswer:
          question.type === 'true-false'
            ? (question as TrueFalseQuestion).correctAnswer
            : true,
        correctAnswers:
          question.type === 'short-answer'
            ? (question as ShortAnswerQuestion).correctAnswers
            : [''],
        caseSensitive:
          question.type === 'short-answer'
            ? (question as ShortAnswerQuestion).caseSensitive
            : false,
        rubric:
          question.type === 'essay'
            ? (question as EssayQuestion).rubric || ''
            : '',
        minWords:
          question.type === 'essay'
            ? (question as EssayQuestion).minWords || 0
            : 0,
        maxWords:
          question.type === 'essay'
            ? (question as EssayQuestion).maxWords || 500
            : 500,
      });
    }
  }, [id]);

  const handleTypeChange = (newType: QuestionType) => {
    setForm((prev) => ({
      ...prev,
      type: newType,
    }));
  };

  const handleOptionChange = (optionId: string, text: string) => {
    setForm((prev) => ({
      ...prev,
      options: prev.options.map((opt) =>
        opt.id === optionId ? { ...opt, text } : opt
      ),
    }));
  };

  const handleCorrectOptionChange = (optionId: string) => {
    setForm((prev) => ({
      ...prev,
      options: prev.options.map((opt) => ({
        ...opt,
        isCorrect: opt.id === optionId,
      })),
    }));
  };

  const addOption = () => {
    const newId = String(form.options.length + 1);
    setForm((prev) => ({
      ...prev,
      options: [...prev.options, { id: newId, text: '', isCorrect: false }],
    }));
  };

  const removeOption = (optionId: string) => {
    if (form.options.length <= 2) return;
    setForm((prev) => ({
      ...prev,
      options: prev.options.filter((opt) => opt.id !== optionId),
    }));
  };

  const handleCorrectAnswerChange = (index: number, value: string) => {
    setForm((prev) => ({
      ...prev,
      correctAnswers: prev.correctAnswers.map((ans, i) =>
        i === index ? value : ans
      ),
    }));
  };

  const addCorrectAnswer = () => {
    setForm((prev) => ({
      ...prev,
      correctAnswers: [...prev.correctAnswers, ''],
    }));
  };

  const removeCorrectAnswer = (index: number) => {
    if (form.correctAnswers.length <= 1) return;
    setForm((prev) => ({
      ...prev,
      correctAnswers: prev.correctAnswers.filter((_, i) => i !== index),
    }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 500));
    console.log('Saving question:', form);
    setIsSaving(false);
    navigate('/create/questions');
  };

  const handleCancel = () => {
    navigate('/create/questions');
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          {isEditing ? 'Edit Question' : 'Create Question'}
        </h1>
        <p className="text-gray-500 mt-1">
          {isEditing
            ? 'Update the question details below'
            : 'Fill in the details to create a new question'}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Question Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* Question Text */}
            <Textarea
              label="Question Text"
              value={form.text}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, text: e.target.value }))
              }
              placeholder="Enter your question here..."
              rows={3}
            />

            {/* Question Type and Points */}
            <div className="grid grid-cols-2 gap-4">
              <Select
                label="Question Type"
                options={questionTypeOptions}
                value={form.type}
                onChange={(e) =>
                  handleTypeChange(e.target.value as QuestionType)
                }
              />
              <Input
                label="Points"
                type="number"
                min={1}
                value={form.points}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    points: parseInt(e.target.value) || 0,
                  }))
                }
              />
            </div>

            {/* Multiple Choice Options */}
            {form.type === 'multiple-choice' && (
              <div className="space-y-4">
                <label className="block text-sm font-medium text-gray-700">
                  Answer Options
                </label>
                <p className="text-sm text-gray-500">
                  Select the radio button next to the correct answer
                </p>
                {form.options.map((option, index) => (
                  <div key={option.id} className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="correctOption"
                      checked={option.isCorrect}
                      onChange={() => handleCorrectOptionChange(option.id)}
                      className="w-4 h-4 text-blue-600"
                    />
                    <Input
                      value={option.text}
                      onChange={(e) =>
                        handleOptionChange(option.id, e.target.value)
                      }
                      placeholder={`Option ${index + 1}`}
                      className="flex-1"
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeOption(option.id)}
                      disabled={form.options.length <= 2}
                    >
                      Remove
                    </Button>
                  </div>
                ))}
                <Button variant="outline" size="sm" onClick={addOption}>
                  Add Option
                </Button>
              </div>
            )}

            {/* True/False Answer */}
            {form.type === 'true-false' && (
              <div className="space-y-4">
                <label className="block text-sm font-medium text-gray-700">
                  Correct Answer
                </label>
                <div className="flex gap-6">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="trueFalse"
                      checked={form.correctAnswer === true}
                      onChange={() =>
                        setForm((prev) => ({ ...prev, correctAnswer: true }))
                      }
                      className="w-4 h-4 text-blue-600"
                    />
                    <span className="text-sm font-medium text-green-600">
                      True
                    </span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="trueFalse"
                      checked={form.correctAnswer === false}
                      onChange={() =>
                        setForm((prev) => ({ ...prev, correctAnswer: false }))
                      }
                      className="w-4 h-4 text-blue-600"
                    />
                    <span className="text-sm font-medium text-red-600">
                      False
                    </span>
                  </label>
                </div>
              </div>
            )}

            {/* Short Answer Options */}
            {form.type === 'short-answer' && (
              <div className="space-y-4">
                <label className="block text-sm font-medium text-gray-700">
                  Accepted Answers
                </label>
                <p className="text-sm text-gray-500">
                  Add all variations of correct answers
                </p>
                {form.correctAnswers.map((answer, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <Input
                      value={answer}
                      onChange={(e) =>
                        handleCorrectAnswerChange(index, e.target.value)
                      }
                      placeholder={`Correct answer ${index + 1}`}
                      className="flex-1"
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeCorrectAnswer(index)}
                      disabled={form.correctAnswers.length <= 1}
                    >
                      Remove
                    </Button>
                  </div>
                ))}
                <Button variant="outline" size="sm" onClick={addCorrectAnswer}>
                  Add Answer Variation
                </Button>
                <div className="mt-4">
                  <Checkbox
                    label="Case sensitive matching"
                    checked={form.caseSensitive}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        caseSensitive: e.target.checked,
                      }))
                    }
                  />
                </div>
              </div>
            )}

            {/* Essay Options */}
            {form.type === 'essay' && (
              <div className="space-y-4">
                <Textarea
                  label="Grading Rubric (Optional)"
                  value={form.rubric}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, rubric: e.target.value }))
                  }
                  placeholder="Enter grading criteria or rubric..."
                  rows={3}
                />
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Minimum Words"
                    type="number"
                    min={0}
                    value={form.minWords}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        minWords: parseInt(e.target.value) || 0,
                      }))
                    }
                  />
                  <Input
                    label="Maximum Words"
                    type="number"
                    min={0}
                    value={form.maxWords}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        maxWords: parseInt(e.target.value) || 0,
                      }))
                    }
                  />
                </div>
              </div>
            )}
          </div>
        </CardContent>
        <CardFooter className="flex justify-end gap-3">
          <Button variant="outline" onClick={handleCancel}>
            Cancel
          </Button>
          <Button onClick={handleSave} isLoading={isSaving}>
            {isEditing ? 'Update Question' : 'Create Question'}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

export default QuestionEditor;
