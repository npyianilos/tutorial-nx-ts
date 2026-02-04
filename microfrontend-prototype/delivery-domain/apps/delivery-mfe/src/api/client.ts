const DELIVERY_API = 'http://localhost:4003/v1';
const ONBOARD_API = 'http://localhost:4001/v1';
const CREATE_API = 'http://localhost:4002/v1';

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(error.message || 'Request failed');
  }
  const result = await response.json();
  return result.data;
}

export const api = {
  // Assignments
  getAssignments: async (params?: { status?: string; studentId?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.status) searchParams.set('status', params.status);
    if (params?.studentId) searchParams.set('studentId', params.studentId);
    const url = `${DELIVERY_API}/assignments${searchParams.toString() ? '?' + searchParams.toString() : ''}`;
    const res = await fetch(url);
    return handleResponse<Assignment[]>(res);
  },

  getAssignment: async (id: string) => {
    const res = await fetch(`${DELIVERY_API}/assignments/${id}`);
    return handleResponse<AssignmentFull>(res);
  },

  getAssignmentSubmissions: async (id: string) => {
    const res = await fetch(`${DELIVERY_API}/assignments/${id}/submissions`);
    return handleResponse<SubmissionWithStudent[]>(res);
  },

  createAssignment: async (data: CreateAssignmentData) => {
    const res = await fetch(`${DELIVERY_API}/assignments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse<Assignment>(res);
  },

  closeAssignment: async (id: string) => {
    const res = await fetch(`${DELIVERY_API}/assignments/${id}/close`, {
      method: 'POST',
    });
    return handleResponse<Assignment>(res);
  },

  deleteAssignment: async (id: string) => {
    const res = await fetch(`${DELIVERY_API}/assignments/${id}`, {
      method: 'DELETE',
    });
    return handleResponse<Assignment>(res);
  },

  // Submissions
  getSubmission: async (assignmentId: string, studentId: string) => {
    const res = await fetch(`${DELIVERY_API}/submissions?assignmentId=${assignmentId}&studentId=${studentId}`);
    const data = await handleResponse<Submission[]>(res);
    return data[0] || null;
  },

  startSubmission: async (assignmentId: string, studentId: string) => {
    const res = await fetch(`${DELIVERY_API}/submissions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ assignmentId, studentId }),
    });
    return handleResponse<Submission>(res);
  },

  saveProgress: async (submissionId: string, responses: QuestionResponse[]) => {
    const res = await fetch(`${DELIVERY_API}/submissions/${submissionId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ responses }),
    });
    return handleResponse<Submission>(res);
  },

  submitForGrading: async (submissionId: string) => {
    const res = await fetch(`${DELIVERY_API}/submissions/${submissionId}/submit`, {
      method: 'POST',
    });
    return handleResponse<Submission>(res);
  },

  // Cross-domain data
  getRosters: async () => {
    const res = await fetch(`${ONBOARD_API}/rosters`);
    return handleResponse<Roster[]>(res);
  },

  getAssessments: async () => {
    const res = await fetch(`${CREATE_API}/assessments?status=published`);
    return handleResponse<Assessment[]>(res);
  },
};

// Types
export interface Assignment {
  id: string;
  assessmentId: string;
  rosterId: string;
  title: string;
  instructions?: string;
  startDate: string;
  endDate: string;
  status: 'scheduled' | 'active' | 'closed';
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  assessment?: Assessment;
  roster?: Roster;
}

export interface AssignmentFull extends Assignment {
  assessment: AssessmentFull | null;
  roster: Roster | null;
  students: Student[];
}

export interface Assessment {
  id: string;
  title: string;
  description: string;
  status: 'draft' | 'published' | 'archived';
  totalPoints: number;
  settings: {
    timeLimit?: number;
    shuffleQuestions: boolean;
    shuffleOptions: boolean;
    showResults: boolean;
    allowRetake: boolean;
    maxAttempts?: number;
    passingScore?: number;
  };
}

export interface AssessmentFull extends Assessment {
  questions: AssessmentQuestionFull[];
}

export interface AssessmentQuestionFull {
  questionId: string;
  order: number;
  points: number;
  question: Question;
}

export interface Question {
  id: string;
  type: 'multiple-choice' | 'true-false' | 'short-answer' | 'essay';
  text: string;
  points: number;
  options?: { id: string; text: string; isCorrect: boolean }[];
  correctAnswer?: boolean;
  correctAnswers?: string[];
  rubric?: string;
  minWords?: number;
  maxWords?: number;
}

export interface Roster {
  id: string;
  name: string;
  schoolId: string;
  gradeLevel: string;
  subject: string;
  studentIds: string[];
}

export interface Student {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  studentId: string;
}

export interface QuestionResponse {
  questionId: string;
  answer: string | boolean | string[];
  answeredAt: string;
}

export interface QuestionResult {
  questionId: string;
  answer: string | boolean | string[];
  isCorrect: boolean | null;
  pointsEarned: number;
  feedback?: string;
}

export interface Submission {
  id: string;
  assignmentId: string;
  studentId: string;
  status: 'not-started' | 'in-progress' | 'submitted' | 'graded';
  responses: QuestionResponse[];
  results?: QuestionResult[];
  score?: number;
  maxScore?: number;
  percentage?: number;
  startedAt?: string;
  submittedAt?: string;
}

export interface SubmissionWithStudent extends Submission {
  student: Student | null;
}

export interface CreateAssignmentData {
  assessmentId: string;
  rosterId: string;
  title: string;
  instructions?: string;
  startDate: string;
  endDate: string;
  createdBy: string;
}
