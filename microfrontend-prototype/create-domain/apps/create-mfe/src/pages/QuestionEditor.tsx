import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api, Question, QuestionType, MultipleChoiceOption } from '../api/client';

const QUESTION_TYPES: { value: QuestionType; label: string }[] = [
  { value: 'multiple-choice', label: 'Multiple Choice' },
  { value: 'true-false', label: 'True/False' },
  { value: 'short-answer', label: 'Short Answer' },
  { value: 'essay', label: 'Essay' },
];

export function QuestionEditor() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);

  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [questionType, setQuestionType] = useState<QuestionType>('multiple-choice');
  const [text, setText] = useState('');
  const [points, setPoints] = useState(5);

  // Multiple choice
  const [options, setOptions] = useState<MultipleChoiceOption[]>([
    { id: 'a', text: '', isCorrect: false },
    { id: 'b', text: '', isCorrect: false },
    { id: 'c', text: '', isCorrect: false },
    { id: 'd', text: '', isCorrect: false },
  ]);

  // True/False
  const [correctAnswer, setCorrectAnswer] = useState<boolean>(true);

  // Short Answer
  const [correctAnswers, setCorrectAnswers] = useState<string[]>(['']);
  const [caseSensitive, setCaseSensitive] = useState(false);

  // Essay
  const [rubric, setRubric] = useState('');
  const [minWords, setMinWords] = useState<number | undefined>(undefined);
  const [maxWords, setMaxWords] = useState<number | undefined>(undefined);

  useEffect(() => {
    if (isEditing && id) {
      loadQuestion(id);
    }
  }, [id, isEditing]);

  const loadQuestion = async (questionId: string) => {
    try {
      const question = await api.getQuestion(questionId);
      setQuestionType(question.type);
      setText(question.text);
      setPoints(question.points);

      if (question.type === 'multiple-choice' && question.options) {
        setOptions(question.options);
      } else if (question.type === 'true-false' && question.correctAnswer !== undefined) {
        setCorrectAnswer(question.correctAnswer);
      } else if (question.type === 'short-answer') {
        setCorrectAnswers(question.correctAnswers || ['']);
        setCaseSensitive(question.caseSensitive || false);
      } else if (question.type === 'essay') {
        setRubric(question.rubric || '');
        setMinWords(question.minWords);
        setMaxWords(question.maxWords);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load question');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const baseData = { type: questionType, text, points };
      let questionData: Omit<Question, 'id' | 'createdAt' | 'updatedAt'>;

      switch (questionType) {
        case 'multiple-choice':
          if (!options.some((o) => o.isCorrect)) {
            throw new Error('Please select a correct answer');
          }
          questionData = { ...baseData, options };
          break;
        case 'true-false':
          questionData = { ...baseData, correctAnswer };
          break;
        case 'short-answer':
          questionData = {
            ...baseData,
            correctAnswers: correctAnswers.filter((a) => a.trim()),
            caseSensitive,
          };
          break;
        case 'essay':
          questionData = { ...baseData, rubric, minWords, maxWords };
          break;
        default:
          questionData = baseData;
      }

      if (isEditing && id) {
        await api.updateQuestion(id, questionData);
      } else {
        await api.createQuestion(questionData);
      }
      navigate('/create/questions');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save question');
      setSaving(false);
    }
  };

  const handleOptionChange = (index: number, field: 'text' | 'isCorrect', value: string | boolean) => {
    setOptions((prev) =>
      prev.map((opt, i) => {
        if (i === index) {
          return { ...opt, [field]: value };
        }
        if (field === 'isCorrect' && value === true) {
          return { ...opt, isCorrect: false };
        }
        return opt;
      })
    );
  };

  const addCorrectAnswer = () => {
    setCorrectAnswers([...correctAnswers, '']);
  };

  const removeCorrectAnswer = (index: number) => {
    setCorrectAnswers(correctAnswers.filter((_, i) => i !== index));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          {isEditing ? 'Edit Question' : 'Create Question'}
        </h1>
        <p className="text-gray-600 mt-1">
          {isEditing ? 'Update question details' : 'Add a new question to the bank'}
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Question Type</label>
              <select
                value={questionType}
                onChange={(e) => setQuestionType(e.target.value as QuestionType)}
                disabled={isEditing}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
              >
                {QUESTION_TYPES.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Points</label>
              <input
                type="number"
                min="1"
                value={points}
                onChange={(e) => setPoints(parseInt(e.target.value) || 1)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Question Text</label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              required
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Multiple Choice Options */}
        {questionType === 'multiple-choice' && (
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Answer Options</h2>
            <div className="space-y-3">
              {options.map((option, index) => (
                <div key={option.id} className="flex items-center space-x-3">
                  <input
                    type="radio"
                    name="correctOption"
                    checked={option.isCorrect}
                    onChange={() => handleOptionChange(index, 'isCorrect', true)}
                    className="w-4 h-4 text-blue-600"
                  />
                  <input
                    type="text"
                    value={option.text}
                    onChange={(e) => handleOptionChange(index, 'text', e.target.value)}
                    placeholder={`Option ${option.id.toUpperCase()}`}
                    required
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              ))}
            </div>
            <p className="text-sm text-gray-500 mt-2">Select the radio button for the correct answer</p>
          </div>
        )}

        {/* True/False */}
        {questionType === 'true-false' && (
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Correct Answer</h2>
            <div className="flex space-x-4">
              <label className="flex items-center">
                <input
                  type="radio"
                  checked={correctAnswer === true}
                  onChange={() => setCorrectAnswer(true)}
                  className="w-4 h-4 text-blue-600"
                />
                <span className="ml-2">True</span>
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  checked={correctAnswer === false}
                  onChange={() => setCorrectAnswer(false)}
                  className="w-4 h-4 text-blue-600"
                />
                <span className="ml-2">False</span>
              </label>
            </div>
          </div>
        )}

        {/* Short Answer */}
        {questionType === 'short-answer' && (
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Accepted Answers</h2>
            <div className="space-y-3">
              {correctAnswers.map((answer, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={answer}
                    onChange={(e) => {
                      const newAnswers = [...correctAnswers];
                      newAnswers[index] = e.target.value;
                      setCorrectAnswers(newAnswers);
                    }}
                    placeholder="Accepted answer"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  {correctAnswers.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeCorrectAnswer(index)}
                      className="text-red-600 hover:text-red-800"
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={addCorrectAnswer}
                className="text-blue-600 hover:text-blue-800 text-sm font-medium"
              >
                + Add another accepted answer
              </button>
            </div>
            <div className="mt-4">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={caseSensitive}
                  onChange={(e) => setCaseSensitive(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded"
                />
                <span className="ml-2 text-sm text-gray-700">Case sensitive matching</span>
              </label>
            </div>
          </div>
        )}

        {/* Essay */}
        {questionType === 'essay' && (
          <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
            <h2 className="text-lg font-medium text-gray-900 mb-2">Essay Settings</h2>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Grading Rubric</label>
              <textarea
                value={rubric}
                onChange={(e) => setRubric(e.target.value)}
                rows={3}
                placeholder="Describe how this essay should be graded..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Minimum Words</label>
                <input
                  type="number"
                  min="0"
                  value={minWords || ''}
                  onChange={(e) => setMinWords(e.target.value ? parseInt(e.target.value) : undefined)}
                  placeholder="Optional"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Maximum Words</label>
                <input
                  type="number"
                  min="0"
                  value={maxWords || ''}
                  onChange={(e) => setMaxWords(e.target.value ? parseInt(e.target.value) : undefined)}
                  placeholder="Optional"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center justify-end space-x-3">
          <button
            type="button"
            onClick={() => navigate('/create/questions')}
            className="px-4 py-2 text-gray-700 font-medium rounded-lg hover:bg-gray-100 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {saving ? 'Saving...' : isEditing ? 'Update Question' : 'Create Question'}
          </button>
        </div>
      </form>
    </div>
  );
}
