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

// Mock Schools
export const schools: School[] = [
  {
    id: 'school-1',
    name: 'Lincoln Elementary School',
    address: '123 Main Street',
    city: 'Springfield',
    state: 'IL',
    zipCode: '62701',
    phone: '(555) 123-4567',
    email: 'admin@lincolnelem.edu',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'school-2',
    name: 'Washington Middle School',
    address: '456 Oak Avenue',
    city: 'Springfield',
    state: 'IL',
    zipCode: '62702',
    phone: '(555) 234-5678',
    email: 'admin@washingtonms.edu',
    createdAt: '2024-01-02T00:00:00Z',
    updatedAt: '2024-01-02T00:00:00Z',
  },
  {
    id: 'school-3',
    name: 'Jefferson High School',
    address: '789 Pine Road',
    city: 'Springfield',
    state: 'IL',
    zipCode: '62703',
    phone: '(555) 345-6789',
    email: 'admin@jeffersonhs.edu',
    createdAt: '2024-01-03T00:00:00Z',
    updatedAt: '2024-01-03T00:00:00Z',
  },
  {
    id: 'school-4',
    name: 'Roosevelt Academy',
    address: '321 Elm Street',
    city: 'Chicago',
    state: 'IL',
    zipCode: '60601',
    phone: '(555) 456-7890',
    email: 'admin@rooseveltacademy.edu',
    createdAt: '2024-01-04T00:00:00Z',
    updatedAt: '2024-01-04T00:00:00Z',
  },
  {
    id: 'school-5',
    name: 'Kennedy Charter School',
    address: '654 Maple Drive',
    city: 'Chicago',
    state: 'IL',
    zipCode: '60602',
    phone: '(555) 567-8901',
    email: 'admin@kennedycharter.edu',
    createdAt: '2024-01-05T00:00:00Z',
    updatedAt: '2024-01-05T00:00:00Z',
  },
];

// Mock Students
export const students: Student[] = [
  { id: 'student-1', firstName: 'John', lastName: 'Smith', email: 'john.smith@student.edu', studentId: 'STU001', schoolId: 'school-1', gradeLevel: '5th', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'student-2', firstName: 'Emma', lastName: 'Johnson', email: 'emma.johnson@student.edu', studentId: 'STU002', schoolId: 'school-1', gradeLevel: '5th', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'student-3', firstName: 'Michael', lastName: 'Williams', email: 'michael.williams@student.edu', studentId: 'STU003', schoolId: 'school-1', gradeLevel: '5th', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'student-4', firstName: 'Sophia', lastName: 'Brown', email: 'sophia.brown@student.edu', studentId: 'STU004', schoolId: 'school-1', gradeLevel: '5th', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'student-5', firstName: 'James', lastName: 'Jones', email: 'james.jones@student.edu', studentId: 'STU005', schoolId: 'school-1', gradeLevel: '4th', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'student-6', firstName: 'Olivia', lastName: 'Garcia', email: 'olivia.garcia@student.edu', studentId: 'STU006', schoolId: 'school-1', gradeLevel: '4th', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'student-7', firstName: 'William', lastName: 'Miller', email: 'william.miller@student.edu', studentId: 'STU007', schoolId: 'school-2', gradeLevel: '7th', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'student-8', firstName: 'Ava', lastName: 'Davis', email: 'ava.davis@student.edu', studentId: 'STU008', schoolId: 'school-2', gradeLevel: '7th', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'student-9', firstName: 'Alexander', lastName: 'Martinez', email: 'alex.martinez@student.edu', studentId: 'STU009', schoolId: 'school-2', gradeLevel: '7th', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'student-10', firstName: 'Isabella', lastName: 'Rodriguez', email: 'isabella.rodriguez@student.edu', studentId: 'STU010', schoolId: 'school-2', gradeLevel: '8th', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'student-11', firstName: 'Ethan', lastName: 'Wilson', email: 'ethan.wilson@student.edu', studentId: 'STU011', schoolId: 'school-3', gradeLevel: '10th', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'student-12', firstName: 'Mia', lastName: 'Anderson', email: 'mia.anderson@student.edu', studentId: 'STU012', schoolId: 'school-3', gradeLevel: '10th', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'student-13', firstName: 'Daniel', lastName: 'Taylor', email: 'daniel.taylor@student.edu', studentId: 'STU013', schoolId: 'school-3', gradeLevel: '11th', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'student-14', firstName: 'Charlotte', lastName: 'Thomas', email: 'charlotte.thomas@student.edu', studentId: 'STU014', schoolId: 'school-3', gradeLevel: '11th', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'student-15', firstName: 'Matthew', lastName: 'Hernandez', email: 'matthew.hernandez@student.edu', studentId: 'STU015', schoolId: 'school-4', gradeLevel: '6th', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'student-16', firstName: 'Amelia', lastName: 'Moore', email: 'amelia.moore@student.edu', studentId: 'STU016', schoolId: 'school-4', gradeLevel: '6th', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'student-17', firstName: 'Joshua', lastName: 'Martin', email: 'joshua.martin@student.edu', studentId: 'STU017', schoolId: 'school-5', gradeLevel: '9th', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'student-18', firstName: 'Harper', lastName: 'Jackson', email: 'harper.jackson@student.edu', studentId: 'STU018', schoolId: 'school-5', gradeLevel: '9th', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'student-19', firstName: 'Andrew', lastName: 'Thompson', email: 'andrew.thompson@student.edu', studentId: 'STU019', schoolId: 'school-5', gradeLevel: '9th', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'student-20', firstName: 'Evelyn', lastName: 'White', email: 'evelyn.white@student.edu', studentId: 'STU020', schoolId: 'school-5', gradeLevel: '10th', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
];

// Mock Rosters
export const rosters: Roster[] = [
  { id: 'roster-1', name: '5th Grade Math - Period 1', schoolId: 'school-1', gradeLevel: '5th', subject: 'Mathematics', teacherId: 'user-2', studentIds: ['student-1', 'student-2', 'student-3', 'student-4'], createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'roster-2', name: '4th Grade Science', schoolId: 'school-1', gradeLevel: '4th', subject: 'Science', teacherId: 'user-2', studentIds: ['student-5', 'student-6'], createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'roster-3', name: '7th Grade English', schoolId: 'school-2', gradeLevel: '7th', subject: 'English', teacherId: 'user-2', studentIds: ['student-7', 'student-8', 'student-9'], createdAt: '2024-01-02T00:00:00Z', updatedAt: '2024-01-02T00:00:00Z' },
  { id: 'roster-4', name: '8th Grade History', schoolId: 'school-2', gradeLevel: '8th', subject: 'History', teacherId: 'user-2', studentIds: ['student-10'], createdAt: '2024-01-02T00:00:00Z', updatedAt: '2024-01-02T00:00:00Z' },
  { id: 'roster-5', name: '10th Grade Biology', schoolId: 'school-3', gradeLevel: '10th', subject: 'Biology', teacherId: 'user-2', studentIds: ['student-11', 'student-12'], createdAt: '2024-01-03T00:00:00Z', updatedAt: '2024-01-03T00:00:00Z' },
  { id: 'roster-6', name: '11th Grade Chemistry', schoolId: 'school-3', gradeLevel: '11th', subject: 'Chemistry', teacherId: 'user-2', studentIds: ['student-13', 'student-14'], createdAt: '2024-01-03T00:00:00Z', updatedAt: '2024-01-03T00:00:00Z' },
  { id: 'roster-7', name: '6th Grade Math', schoolId: 'school-4', gradeLevel: '6th', subject: 'Mathematics', teacherId: 'user-2', studentIds: ['student-15', 'student-16'], createdAt: '2024-01-04T00:00:00Z', updatedAt: '2024-01-04T00:00:00Z' },
  { id: 'roster-8', name: '9th Grade English', schoolId: 'school-5', gradeLevel: '9th', subject: 'English', teacherId: 'user-2', studentIds: ['student-17', 'student-18', 'student-19'], createdAt: '2024-01-05T00:00:00Z', updatedAt: '2024-01-05T00:00:00Z' },
  { id: 'roster-9', name: '10th Grade Physics', schoolId: 'school-5', gradeLevel: '10th', subject: 'Physics', teacherId: 'user-2', studentIds: ['student-20'], createdAt: '2024-01-05T00:00:00Z', updatedAt: '2024-01-05T00:00:00Z' },
  { id: 'roster-10', name: '5th Grade Reading', schoolId: 'school-1', gradeLevel: '5th', subject: 'Reading', teacherId: 'user-2', studentIds: ['student-1', 'student-2', 'student-3', 'student-4', 'student-5', 'student-6'], createdAt: '2024-01-06T00:00:00Z', updatedAt: '2024-01-06T00:00:00Z' },
];
