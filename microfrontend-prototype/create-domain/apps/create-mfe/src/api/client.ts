const API_BASE = 'http://localhost:4002/v1';

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(error.message || 'Request failed');
  }
  const result = await response.json();
  return result.data;
}

export const api = {
  // Questions
  getQuestions: async (type?: string) => {
    const url = type ? `${API_BASE}/questions?type=${type}` : `${API_BASE}/questions`;
    const res = await fetch(url);
    return handleResponse<Question[]>(res);
  },

  getQuestion: async (id: string) => {
    const res = await fetch(`${API_BASE}/questions/${id}`);
    return handleResponse<Question>(res);
  },

  createQuestion: async (data: Omit<Question, 'id' | 'createdAt' | 'updatedAt'>) => {
    const res = await fetch(`${API_BASE}/questions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse<Question>(res);
  },

  updateQuestion: async (id: string, data: Partial<Question>) => {
    const res = await fetch(`${API_BASE}/questions/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse<Question>(res);
  },

  deleteQuestion: async (id: string) => {
    const res = await fetch(`${API_BASE}/questions/${id}`, {
      method: 'DELETE',
    });
    return handleResponse<Question>(res);
  },

  // Assessments
  getAssessments: async (status?: string) => {
    const url = status ? `${API_BASE}/assessments?status=${status}` : `${API_BASE}/assessments`;
    const res = await fetch(url);
    return handleResponse<Assessment[]>(res);
  },

  getAssessment: async (id: string) => {
    const res = await fetch(`${API_BASE}/assessments/${id}`);
    return handleResponse<Assessment>(res);
  },

  getAssessmentFull: async (id: string) => {
    const res = await fetch(`${API_BASE}/assessments/${id}/full`);
    return handleResponse<AssessmentFull>(res);
  },

  createAssessment: async (data: Omit<Assessment, 'id' | 'createdAt' | 'updatedAt' | 'totalPoints'>) => {
    const res = await fetch(`${API_BASE}/assessments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse<Assessment>(res);
  },

  updateAssessment: async (id: string, data: Partial<Assessment>) => {
    const res = await fetch(`${API_BASE}/assessments/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse<Assessment>(res);
  },

  publishAssessment: async (id: string) => {
    const res = await fetch(`${API_BASE}/assessments/${id}/publish`, {
      method: 'POST',
    });
    return handleResponse<Assessment>(res);
  },

  archiveAssessment: async (id: string) => {
    const res = await fetch(`${API_BASE}/assessments/${id}/archive`, {
      method: 'POST',
    });
    return handleResponse<Assessment>(res);
  },

  deleteAssessment: async (id: string) => {
    const res = await fetch(`${API_BASE}/assessments/${id}`, {
      method: 'DELETE',
    });
    return handleResponse<Assessment>(res);
  },
};

// Types
export type QuestionType = 'multiple-choice' | 'true-false' | 'short-answer' | 'essay';

export interface MultipleChoiceOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface Question {
  id: string;
  type: QuestionType;
  text: string;
  points: number;
  options?: MultipleChoiceOption[];
  correctAnswer?: boolean;
  correctAnswers?: string[];
  caseSensitive?: boolean;
  rubric?: string;
  minWords?: number;
  maxWords?: number;
  createdAt: string;
  updatedAt: string;
}

export interface AssessmentSettings {
  timeLimit?: number;
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
  showResults: boolean;
  allowRetake: boolean;
  maxAttempts?: number;
  passingScore?: number;
}

export interface AssessmentQuestion {
  questionId: string;
  order: number;
  points: number;
}

export interface Assessment {
  id: string;
  title: string;
  description: string;
  status: 'draft' | 'published' | 'archived';
  questions: AssessmentQuestion[];
  settings: AssessmentSettings;
  totalPoints: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface AssessmentFull extends Omit<Assessment, 'questions'> {
  questions: (AssessmentQuestion & { question?: Question })[];
}
