// User & Auth Types
export type UserRole = 'admin' | 'teacher' | 'student';

export interface Permission {
  resource: string;
  actions: ('create' | 'read' | 'update' | 'delete')[];
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  permissions: Permission[];
  schoolId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// School & Roster Types
export interface School {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  phone: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

export interface Roster {
  id: string;
  name: string;
  schoolId: string;
  gradeLevel: string;
  subject: string;
  teacherId: string;
  studentIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Student {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  studentId: string;
  schoolId: string;
  gradeLevel: string;
  createdAt: string;
  updatedAt: string;
}

export interface Teacher {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  schoolId: string;
  subjects: string[];
  createdAt: string;
  updatedAt: string;
}

// Question Types
export type QuestionType = 'multiple-choice' | 'true-false' | 'short-answer' | 'essay';

export interface BaseQuestion {
  id: string;
  type: QuestionType;
  text: string;
  points: number;
  createdAt: string;
  updatedAt: string;
}

export interface MultipleChoiceOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface MultipleChoiceQuestion extends BaseQuestion {
  type: 'multiple-choice';
  options: MultipleChoiceOption[];
}

export interface TrueFalseQuestion extends BaseQuestion {
  type: 'true-false';
  correctAnswer: boolean;
}

export interface ShortAnswerQuestion extends BaseQuestion {
  type: 'short-answer';
  correctAnswers: string[];
  caseSensitive: boolean;
}

export interface EssayQuestion extends BaseQuestion {
  type: 'essay';
  rubric?: string;
  minWords?: number;
  maxWords?: number;
}

export type Question =
  | MultipleChoiceQuestion
  | TrueFalseQuestion
  | ShortAnswerQuestion
  | EssayQuestion;

// Assessment Types
export type AssessmentStatus = 'draft' | 'published' | 'archived';

export interface AssessmentSettings {
  timeLimit?: number; // minutes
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
  status: AssessmentStatus;
  questions: AssessmentQuestion[];
  settings: AssessmentSettings;
  totalPoints: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

// Assignment & Submission Types
export type AssignmentStatus = 'scheduled' | 'active' | 'closed';

export interface Assignment {
  id: string;
  assessmentId: string;
  rosterId: string;
  title: string;
  instructions?: string;
  startDate: string;
  endDate: string;
  status: AssignmentStatus;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export type SubmissionStatus = 'not-started' | 'in-progress' | 'submitted' | 'graded';

export interface QuestionResponse {
  questionId: string;
  answer: string | boolean | string[];
  answeredAt: string;
}

export interface QuestionResult {
  questionId: string;
  answer: string | boolean | string[];
  isCorrect: boolean | null; // null for essay questions
  pointsEarned: number;
  feedback?: string;
}

export interface Submission {
  id: string;
  assignmentId: string;
  studentId: string;
  status: SubmissionStatus;
  responses: QuestionResponse[];
  results?: QuestionResult[];
  score?: number;
  maxScore?: number;
  percentage?: number;
  startedAt?: string;
  submittedAt?: string;
  gradedAt?: string;
  gradedBy?: string;
}

// API Response Types
export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface ApiError {
  error: string;
  message: string;
  statusCode: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// App Context Types
export interface AppContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  theme: 'light' | 'dark';
  sidebarCollapsed: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  toggleTheme: () => void;
  toggleSidebar: () => void;
}
