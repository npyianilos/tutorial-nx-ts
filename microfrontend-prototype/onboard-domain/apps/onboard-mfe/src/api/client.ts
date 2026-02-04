const API_BASE = 'http://localhost:4001/v1';

export interface ApiResponse<T> {
  data: T;
  message?: string;
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(error.message || 'Request failed');
  }
  const result = await response.json();
  return result.data;
}

export const api = {
  // Schools
  getSchools: async () => {
    const res = await fetch(`${API_BASE}/schools`);
    return handleResponse<School[]>(res);
  },

  getSchool: async (id: string) => {
    const res = await fetch(`${API_BASE}/schools/${id}`);
    return handleResponse<School>(res);
  },

  createSchool: async (data: Omit<School, 'id' | 'createdAt' | 'updatedAt'>) => {
    const res = await fetch(`${API_BASE}/schools`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse<School>(res);
  },

  updateSchool: async (id: string, data: Partial<School>) => {
    const res = await fetch(`${API_BASE}/schools/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse<School>(res);
  },

  deleteSchool: async (id: string) => {
    const res = await fetch(`${API_BASE}/schools/${id}`, {
      method: 'DELETE',
    });
    return handleResponse<School>(res);
  },

  // Rosters
  getRosters: async (schoolId?: string) => {
    const url = schoolId ? `${API_BASE}/rosters?schoolId=${schoolId}` : `${API_BASE}/rosters`;
    const res = await fetch(url);
    return handleResponse<Roster[]>(res);
  },

  getRoster: async (id: string) => {
    const res = await fetch(`${API_BASE}/rosters/${id}`);
    return handleResponse<Roster>(res);
  },

  getRosterStudents: async (id: string) => {
    const res = await fetch(`${API_BASE}/rosters/${id}/students`);
    return handleResponse<Student[]>(res);
  },

  createRoster: async (data: Omit<Roster, 'id' | 'createdAt' | 'updatedAt'>) => {
    const res = await fetch(`${API_BASE}/rosters`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse<Roster>(res);
  },

  updateRoster: async (id: string, data: Partial<Roster>) => {
    const res = await fetch(`${API_BASE}/rosters/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse<Roster>(res);
  },

  deleteRoster: async (id: string) => {
    const res = await fetch(`${API_BASE}/rosters/${id}`, {
      method: 'DELETE',
    });
    return handleResponse<Roster>(res);
  },

  // Students
  getStudents: async (schoolId?: string) => {
    const url = schoolId ? `${API_BASE}/students?schoolId=${schoolId}` : `${API_BASE}/students`;
    const res = await fetch(url);
    return handleResponse<Student[]>(res);
  },
};

// Types (local since we can't access shared packages)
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
