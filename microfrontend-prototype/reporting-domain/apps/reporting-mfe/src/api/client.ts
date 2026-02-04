const REPORTING_API = 'http://localhost:4004/v1';
const DELIVERY_API = 'http://localhost:4003/v1';
const ONBOARD_API = 'http://localhost:4001/v1';

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(error.message || 'Request failed');
  }
  const result = await response.json();
  return result.data;
}

export const api = {
  // Reports
  getReportsSummary: async () => {
    const res = await fetch(`${REPORTING_API}/reports/summary`);
    return handleResponse<ReportsSummary>(res);
  },

  getAssignmentReport: async (assignmentId: string) => {
    const res = await fetch(`${REPORTING_API}/reports/assignments/${assignmentId}`);
    return handleResponse<AssignmentReport>(res);
  },

  getStudentReport: async (studentId: string) => {
    const res = await fetch(`${REPORTING_API}/reports/students/${studentId}`);
    return handleResponse<StudentReport>(res);
  },

  getStudentGrades: async (studentId: string) => {
    const res = await fetch(`${REPORTING_API}/reports/students/${studentId}/grades`);
    return handleResponse<GradeEntry[]>(res);
  },

  // Cross-domain data
  getAssignments: async () => {
    const res = await fetch(`${DELIVERY_API}/assignments`);
    return handleResponse<Assignment[]>(res);
  },

  getAssignmentSubmissions: async (assignmentId: string) => {
    const res = await fetch(`${DELIVERY_API}/assignments/${assignmentId}/submissions`);
    return handleResponse<Submission[]>(res);
  },

  getStudents: async () => {
    const res = await fetch(`${ONBOARD_API}/students`);
    return handleResponse<Student[]>(res);
  },
};

// Types
export interface ReportsSummary {
  totalAssignments: number;
  activeAssignments: number;
  totalSubmissions: number;
  gradedSubmissions: number;
  averageScore: number;
  assignmentStats: AssignmentStat[];
}

export interface AssignmentStat {
  assignmentId: string;
  title: string;
  status: string;
  submissionCount: number;
  gradedCount: number;
  averageScore: number;
}

export interface AssignmentReport {
  assignment: Assignment;
  submissions: SubmissionWithStudent[];
  stats: {
    totalStudents: number;
    submitted: number;
    graded: number;
    averageScore: number;
    highestScore: number;
    lowestScore: number;
    scoreDistribution: Record<string, number>;
  };
  questionStats: QuestionStat[];
}

export interface QuestionStat {
  questionId: string;
  questionText: string;
  type: string;
  correctCount: number;
  incorrectCount: number;
  averageScore: number;
}

export interface StudentReport {
  student: Student;
  grades: GradeEntry[];
  stats: {
    totalAssignments: number;
    completed: number;
    averageGrade: number;
    highestGrade: number;
    lowestGrade: number;
  };
}

export interface GradeEntry {
  assignmentId: string;
  assignmentTitle: string;
  status: string;
  score?: number;
  maxScore?: number;
  percentage?: number;
  submittedAt?: string;
  gradedAt?: string;
}

export interface Assignment {
  id: string;
  title: string;
  assessmentId: string;
  rosterId: string;
  status: string;
  startDate: string;
  endDate: string;
}

export interface Submission {
  id: string;
  assignmentId: string;
  studentId: string;
  status: string;
  score?: number;
  maxScore?: number;
  percentage?: number;
  submittedAt?: string;
}

export interface SubmissionWithStudent extends Submission {
  student?: Student;
}

export interface Student {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  studentId: string;
}
