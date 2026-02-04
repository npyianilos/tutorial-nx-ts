import type { School, Roster, Student } from '@monorepo-prototype/types';

export const schools: School[] = [
  { id: 'school-1', name: 'Lincoln Elementary', address: '123 Main St', city: 'Springfield', state: 'IL', zipCode: '62701', phone: '555-0101', email: 'info@lincoln.edu', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'school-2', name: 'Washington Middle School', address: '456 Oak Ave', city: 'Springfield', state: 'IL', zipCode: '62702', phone: '555-0102', email: 'info@washington.edu', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'school-3', name: 'Jefferson High School', address: '789 Pine Rd', city: 'Springfield', state: 'IL', zipCode: '62703', phone: '555-0103', email: 'info@jefferson.edu', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
];

export const rosters: Roster[] = [
  { id: 'roster-1', name: 'Math 101 - Period 1', schoolId: 'school-1', gradeLevel: '5th', subject: 'Mathematics', teacherId: 'user-2', studentIds: ['student-1', 'student-2', 'student-3'], createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'roster-2', name: 'Science 101 - Period 2', schoolId: 'school-1', gradeLevel: '5th', subject: 'Science', teacherId: 'user-2', studentIds: ['student-1', 'student-4'], createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'roster-3', name: 'English 201 - Period 3', schoolId: 'school-2', gradeLevel: '7th', subject: 'English', teacherId: 'user-2', studentIds: ['student-5', 'student-6'], createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
];

export const students: Student[] = [
  { id: 'student-1', firstName: 'John', lastName: 'Student', email: 'student@school.edu', studentId: 'STU001', schoolId: 'school-1', gradeLevel: '5th', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'student-2', firstName: 'Jane', lastName: 'Doe', email: 'jane@school.edu', studentId: 'STU002', schoolId: 'school-1', gradeLevel: '5th', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'student-3', firstName: 'Bob', lastName: 'Smith', email: 'bob@school.edu', studentId: 'STU003', schoolId: 'school-1', gradeLevel: '5th', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
];
