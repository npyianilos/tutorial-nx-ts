import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, Question, QuestionType } from '../api/client';

const QUESTION_TYPES: { value: QuestionType | ''; label: string }[] = [
  { value: '', label: 'All Types' },
  { value: 'multiple-choice', label: 'Multiple Choice' },
  { value: 'true-false', label: 'True/False' },
  { value: 'short-answer', label: 'Short Answer' },
  { value: 'essay', label: 'Essay' },
];

const TYPE_BADGES: Record<QuestionType, { bg: string; text: string }> = {
  'multiple-choice': { bg: 'bg-blue-100', text: 'text-blue-800' },
  'true-false': { bg: 'bg-green-100', text: 'text-green-800' },
  'short-answer': { bg: 'bg-yellow-100', text: 'text-yellow-800' },
  'essay': { bg: 'bg-purple-100', text: 'text-purple-800' },
};

export function QuestionList() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedType, setSelectedType] = useState<QuestionType | ''>('');

  useEffect(() => {
    loadQuestions();
  }, [selectedType]);

  const loadQuestions = async () => {
    try {
      setLoading(true);
      const data = await api.getQuestions(selectedType || undefined);
      setQuestions(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load questions');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this question?')) return;

    try {
      await api.deleteQuestion(id);
      setQuestions(questions.filter((q) => q.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete question');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Question Bank</h1>
          <p className="text-gray-600 mt-1">Create and manage assessment questions</p>
        </div>
        <Link
          to="/create/questions/new"
          className="inline-flex items-center px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New Question
        </Link>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Type</label>
        <select
          value={selectedType}
          onChange={(e) => setSelectedType(e.target.value as QuestionType | '')}
          className="w-full max-w-xs px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {QUESTION_TYPES.map((type) => (
            <option key={type.value} value={type.value}>
              {type.label}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      ) : (
        <div className="space-y-4">
          {questions.length === 0 ? (
            <div className="bg-white rounded-lg border border-gray-200 p-8 text-center text-gray-500">
              No questions found. Create your first question to get started.
            </div>
          ) : (
            questions.map((question) => (
              <div
                key={question.id}
                className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${TYPE_BADGES[question.type].bg} ${TYPE_BADGES[question.type].text}`}
                      >
                        {question.type.replace('-', ' ')}
                      </span>
                      <span className="text-sm text-gray-500">{question.points} points</span>
                    </div>
                    <p className="text-gray-900">{question.text}</p>
                  </div>
                  <div className="flex items-center space-x-2 ml-4">
                    <Link
                      to={`/create/questions/${question.id}/edit`}
                      className="text-blue-600 hover:text-blue-900 text-sm font-medium"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(question.id)}
                      className="text-red-600 hover:text-red-900 text-sm font-medium"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
