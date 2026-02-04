import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api, Assessment, Question, AssessmentQuestion, AssessmentSettings } from '../api/client';

const defaultSettings: AssessmentSettings = {
  shuffleQuestions: false,
  shuffleOptions: true,
  showResults: true,
  allowRetake: true,
  maxAttempts: 1,
};

export function AssessmentBuilder() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [settings, setSettings] = useState<AssessmentSettings>(defaultSettings);
  const [selectedQuestions, setSelectedQuestions] = useState<AssessmentQuestion[]>([]);

  const [allQuestions, setAllQuestions] = useState<Question[]>([]);
  const [showQuestionPicker, setShowQuestionPicker] = useState(false);

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    try {
      const questions = await api.getQuestions();
      setAllQuestions(questions);

      if (isEditing && id) {
        const assessment = await api.getAssessment(id);
        setTitle(assessment.title);
        setDescription(assessment.description);
        setSettings(assessment.settings);
        setSelectedQuestions(assessment.questions);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const data = {
        title,
        description,
        settings,
        questions: selectedQuestions,
        createdBy: 'user-2',
        status: 'draft' as const,
      };

      if (isEditing && id) {
        await api.updateAssessment(id, data);
      } else {
        await api.createAssessment(data);
      }
      navigate('/create/assessments');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save assessment');
      setSaving(false);
    }
  };

  const addQuestion = (question: Question) => {
    const newQuestion: AssessmentQuestion = {
      questionId: question.id,
      order: selectedQuestions.length + 1,
      points: question.points,
    };
    setSelectedQuestions([...selectedQuestions, newQuestion]);
    setShowQuestionPicker(false);
  };

  const removeQuestion = (questionId: string) => {
    setSelectedQuestions(
      selectedQuestions
        .filter((q) => q.questionId !== questionId)
        .map((q, i) => ({ ...q, order: i + 1 }))
    );
  };

  const moveQuestion = (index: number, direction: 'up' | 'down') => {
    const newQuestions = [...selectedQuestions];
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= newQuestions.length) return;

    [newQuestions[index], newQuestions[newIndex]] = [newQuestions[newIndex], newQuestions[index]];
    setSelectedQuestions(newQuestions.map((q, i) => ({ ...q, order: i + 1 })));
  };

  const updatePoints = (questionId: string, points: number) => {
    setSelectedQuestions(
      selectedQuestions.map((q) => (q.questionId === questionId ? { ...q, points } : q))
    );
  };

  const getQuestionById = (questionId: string) => allQuestions.find((q) => q.id === questionId);

  const totalPoints = selectedQuestions.reduce((sum, q) => sum + q.points, 0);
  const availableQuestions = allQuestions.filter(
    (q) => !selectedQuestions.some((sq) => sq.questionId === q.id)
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          {isEditing ? 'Edit Assessment' : 'Build Assessment'}
        </h1>
        <p className="text-gray-600 mt-1">
          {isEditing ? 'Update assessment details and questions' : 'Create a new assessment'}
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
          <h2 className="text-lg font-medium text-gray-900">Assessment Details</h2>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="e.g., Chapter 5 Quiz"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              placeholder="Brief description of the assessment..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Settings */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
          <h2 className="text-lg font-medium text-gray-900">Settings</h2>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Time Limit (minutes)
              </label>
              <input
                type="number"
                min="0"
                value={settings.timeLimit || ''}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    timeLimit: e.target.value ? parseInt(e.target.value) : undefined,
                  })
                }
                placeholder="No limit"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Passing Score (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                value={settings.passingScore || ''}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    passingScore: e.target.value ? parseInt(e.target.value) : undefined,
                  })
                }
                placeholder="Optional"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={settings.shuffleQuestions}
                onChange={(e) => setSettings({ ...settings, shuffleQuestions: e.target.checked })}
                className="w-4 h-4 text-blue-600 rounded"
              />
              <span className="ml-2 text-sm text-gray-700">Shuffle questions</span>
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={settings.shuffleOptions}
                onChange={(e) => setSettings({ ...settings, shuffleOptions: e.target.checked })}
                className="w-4 h-4 text-blue-600 rounded"
              />
              <span className="ml-2 text-sm text-gray-700">Shuffle multiple choice options</span>
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={settings.showResults}
                onChange={(e) => setSettings({ ...settings, showResults: e.target.checked })}
                className="w-4 h-4 text-blue-600 rounded"
              />
              <span className="ml-2 text-sm text-gray-700">Show results after submission</span>
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={settings.allowRetake}
                onChange={(e) => setSettings({ ...settings, allowRetake: e.target.checked })}
                className="w-4 h-4 text-blue-600 rounded"
              />
              <span className="ml-2 text-sm text-gray-700">Allow retakes</span>
            </label>
          </div>

          {settings.allowRetake && (
            <div className="max-w-xs">
              <label className="block text-sm font-medium text-gray-700 mb-1">Max Attempts</label>
              <input
                type="number"
                min="1"
                value={settings.maxAttempts || ''}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    maxAttempts: e.target.value ? parseInt(e.target.value) : undefined,
                  })
                }
                placeholder="Unlimited"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          )}
        </div>

        {/* Questions */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-medium text-gray-900">Questions</h2>
              <p className="text-sm text-gray-500">
                {selectedQuestions.length} questions, {totalPoints} total points
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowQuestionPicker(true)}
              className="inline-flex items-center px-3 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700"
            >
              Add Question
            </button>
          </div>

          {selectedQuestions.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No questions added yet. Click "Add Question" to select from the question bank.
            </div>
          ) : (
            <div className="space-y-3">
              {selectedQuestions.map((sq, index) => {
                const question = getQuestionById(sq.questionId);
                if (!question) return null;

                return (
                  <div
                    key={sq.questionId}
                    className="flex items-start p-3 bg-gray-50 rounded-lg"
                  >
                    <span className="flex-shrink-0 w-8 h-8 flex items-center justify-center bg-blue-100 text-blue-800 font-medium rounded-full text-sm">
                      {index + 1}
                    </span>
                    <div className="flex-1 ml-3">
                      <p className="text-gray-900">{question.text}</p>
                      <div className="flex items-center mt-2 space-x-4">
                        <span className="text-xs text-gray-500 capitalize">
                          {question.type.replace('-', ' ')}
                        </span>
                        <div className="flex items-center">
                          <label className="text-xs text-gray-500 mr-1">Points:</label>
                          <input
                            type="number"
                            min="1"
                            value={sq.points}
                            onChange={(e) => updatePoints(sq.questionId, parseInt(e.target.value) || 1)}
                            className="w-16 px-2 py-1 text-sm border border-gray-300 rounded"
                          />
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-1 ml-2">
                      <button
                        type="button"
                        onClick={() => moveQuestion(index, 'up')}
                        disabled={index === 0}
                        className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-30"
                      >
                        ▲
                      </button>
                      <button
                        type="button"
                        onClick={() => moveQuestion(index, 'down')}
                        disabled={index === selectedQuestions.length - 1}
                        className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-30"
                      >
                        ▼
                      </button>
                      <button
                        type="button"
                        onClick={() => removeQuestion(sq.questionId)}
                        className="p-1 text-red-400 hover:text-red-600"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-end space-x-3">
          <button
            type="button"
            onClick={() => navigate('/create/assessments')}
            className="px-4 py-2 text-gray-700 font-medium rounded-lg hover:bg-gray-100 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {saving ? 'Saving...' : isEditing ? 'Update Assessment' : 'Create Assessment'}
          </button>
        </div>
      </form>

      {/* Question Picker Modal */}
      {showQuestionPicker && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex min-h-screen items-center justify-center p-4">
            <div className="fixed inset-0 bg-black bg-opacity-50" onClick={() => setShowQuestionPicker(false)} />
            <div className="relative w-full max-w-2xl bg-white rounded-lg shadow-xl">
              <div className="flex items-center justify-between p-4 border-b">
                <h3 className="text-lg font-semibold text-gray-900">Select Question</h3>
                <button onClick={() => setShowQuestionPicker(false)} className="text-gray-400 hover:text-gray-600">
                  ✕
                </button>
              </div>
              <div className="p-4 max-h-96 overflow-y-auto">
                {availableQuestions.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">No available questions to add.</p>
                ) : (
                  <div className="space-y-2">
                    {availableQuestions.map((question) => (
                      <div
                        key={question.id}
                        onClick={() => addQuestion(question)}
                        className="p-3 border border-gray-200 rounded-lg hover:bg-blue-50 cursor-pointer"
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs text-gray-500 capitalize">
                            {question.type.replace('-', ' ')} • {question.points} pts
                          </span>
                        </div>
                        <p className="text-gray-900">{question.text}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
