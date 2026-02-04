import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { User, AppContextType, Permission } from '@monorepo-prototype/types';

const AppContext = createContext<AppContextType | undefined>(undefined);

// Mock users for authentication
const MOCK_USERS: Record<string, { password: string; user: User }> = {
  'admin@school.edu': {
    password: 'admin123',
    user: {
      id: 'user-1',
      email: 'admin@school.edu',
      name: 'Admin User',
      role: 'admin',
      permissions: [
        { resource: 'schools', actions: ['create', 'read', 'update', 'delete'] },
        { resource: 'rosters', actions: ['create', 'read', 'update', 'delete'] },
        { resource: 'questions', actions: ['create', 'read', 'update', 'delete'] },
        { resource: 'assessments', actions: ['create', 'read', 'update', 'delete'] },
        { resource: 'assignments', actions: ['create', 'read', 'update', 'delete'] },
        { resource: 'submissions', actions: ['create', 'read', 'update', 'delete'] },
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  },
  'teacher@school.edu': {
    password: 'teacher123',
    user: {
      id: 'user-2',
      email: 'teacher@school.edu',
      name: 'Jane Teacher',
      role: 'teacher',
      schoolId: 'school-1',
      permissions: [
        { resource: 'rosters', actions: ['create', 'read', 'update'] },
        { resource: 'questions', actions: ['create', 'read', 'update', 'delete'] },
        { resource: 'assessments', actions: ['create', 'read', 'update', 'delete'] },
        { resource: 'assignments', actions: ['create', 'read', 'update', 'delete'] },
        { resource: 'submissions', actions: ['read', 'update'] },
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  },
  'student@school.edu': {
    password: 'student123',
    user: {
      id: 'user-3',
      email: 'student@school.edu',
      name: 'John Student',
      role: 'student',
      schoolId: 'school-1',
      permissions: [
        { resource: 'assignments', actions: ['read'] },
        { resource: 'submissions', actions: ['create', 'read'] },
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  },
};

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Check for existing session on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('edtech_user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        localStorage.removeItem('edtech_user');
      }
    }
    setIsLoading(false);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    setIsLoading(true);

    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 500));

    const mockUser = MOCK_USERS[email];
    if (!mockUser || mockUser.password !== password) {
      setIsLoading(false);
      throw new Error('Invalid email or password');
    }

    setUser(mockUser.user);
    localStorage.setItem('edtech_user', JSON.stringify(mockUser.user));
    setIsLoading(false);
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('edtech_user');
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const toggleSidebar = useCallback(() => {
    setSidebarCollapsed((prev) => !prev);
  }, []);

  const value: AppContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    theme,
    sidebarCollapsed,
    login,
    logout,
    toggleTheme,
    toggleSidebar,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextType {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}

export function usePermission(resource: string, action: Permission['actions'][number]): boolean {
  const { user } = useApp();
  if (!user) return false;

  return user.permissions.some(
    (p) => p.resource === resource && p.actions.includes(action)
  );
}
