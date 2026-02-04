import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Button,
  Input,
  Select,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from '@monorepo-prototype/design-system';
import type { Roster, School, Teacher } from '@monorepo-prototype/types';
import type { SelectOption } from '@monorepo-prototype/design-system';

const mockSchools: School[] = [
  {
    id: '1',
    name: 'Lincoln Elementary School',
    address: '123 Main Street',
    city: 'Springfield',
    state: 'IL',
    zipCode: '62701',
    phone: '(217) 555-0101',
    email: 'info@lincolnelem.edu',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
  },
  {
    id: '2',
    name: 'Washington Middle School',
    address: '456 Oak Avenue',
    city: 'Chicago',
    state: 'IL',
    zipCode: '60601',
    phone: '(312) 555-0202',
    email: 'contact@washingtonms.edu',
    createdAt: '2024-02-10T09:30:00Z',
    updatedAt: '2024-02-10T09:30:00Z',
  },
  {
    id: '3',
    name: 'Jefferson High School',
    address: '789 Elm Boulevard',
    city: 'Peoria',
    state: 'IL',
    zipCode: '61602',
    phone: '(309) 555-0303',
    email: 'admin@jeffersonhs.edu',
    createdAt: '2024-03-05T14:15:00Z',
    updatedAt: '2024-03-05T14:15:00Z',
  },
  {
    id: '4',
    name: 'Roosevelt Academy',
    address: '321 Pine Road',
    city: 'Naperville',
    state: 'IL',
    zipCode: '60540',
    phone: '(630) 555-0404',
    email: 'office@rooseveltacademy.edu',
    createdAt: '2024-03-20T11:45:00Z',
    updatedAt: '2024-03-20T11:45:00Z',
  },
];

const mockTeachers: Teacher[] = [
  {
    id: 'teacher-1',
    firstName: 'Sarah',
    lastName: 'Johnson',
    email: 'sjohnson@school.edu',
    schoolId: '1',
    subjects: ['Mathematics'],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'teacher-2',
    firstName: 'Michael',
    lastName: 'Williams',
    email: 'mwilliams@school.edu',
    schoolId: '1',
    subjects: ['English'],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'teacher-3',
    firstName: 'Emily',
    lastName: 'Davis',
    email: 'edavis@school.edu',
    schoolId: '2',
    subjects: ['Science'],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'teacher-4',
    firstName: 'Robert',
    lastName: 'Brown',
    email: 'rbrown@school.edu',
    schoolId: '3',
    subjects: ['Social Studies', 'History'],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'teacher-5',
    firstName: 'Jennifer',
    lastName: 'Miller',
    email: 'jmiller@school.edu',
    schoolId: '4',
    subjects: ['Science', 'Chemistry'],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
];

const mockRosters: Roster[] = [
  {
    id: '1',
    name: 'Math 101 - Period 1',
    schoolId: '1',
    gradeLevel: '6th Grade',
    subject: 'Mathematics',
    teacherId: 'teacher-1',
    studentIds: [],
    createdAt: '2024-01-20T08:00:00Z',
    updatedAt: '2024-01-20T08:00:00Z',
  },
  {
    id: '2',
    name: 'English Literature - Period 2',
    schoolId: '1',
    gradeLevel: '7th Grade',
    subject: 'English',
    teacherId: 'teacher-2',
    studentIds: [],
    createdAt: '2024-02-01T09:15:00Z',
    updatedAt: '2024-02-01T09:15:00Z',
  },
];

interface RosterFormData {
  name: string;
  schoolId: string;
  gradeLevel: string;
  subject: string;
  teacherId: string;
}

const initialFormData: RosterFormData = {
  name: '',
  schoolId: '',
  gradeLevel: '',
  subject: '',
  teacherId: '',
};

const gradeLevelOptions: SelectOption[] = [
  { value: 'Kindergarten', label: 'Kindergarten' },
  { value: '1st Grade', label: '1st Grade' },
  { value: '2nd Grade', label: '2nd Grade' },
  { value: '3rd Grade', label: '3rd Grade' },
  { value: '4th Grade', label: '4th Grade' },
  { value: '5th Grade', label: '5th Grade' },
  { value: '6th Grade', label: '6th Grade' },
  { value: '7th Grade', label: '7th Grade' },
  { value: '8th Grade', label: '8th Grade' },
  { value: '9th Grade', label: '9th Grade' },
  { value: '10th Grade', label: '10th Grade' },
  { value: '11th Grade', label: '11th Grade' },
  { value: '12th Grade', label: '12th Grade' },
];

const subjectOptions: SelectOption[] = [
  { value: 'Mathematics', label: 'Mathematics' },
  { value: 'English', label: 'English' },
  { value: 'Science', label: 'Science' },
  { value: 'Social Studies', label: 'Social Studies' },
  { value: 'History', label: 'History' },
  { value: 'Art', label: 'Art' },
  { value: 'Music', label: 'Music' },
  { value: 'Physical Education', label: 'Physical Education' },
  { value: 'Foreign Language', label: 'Foreign Language' },
];

export function RosterForm() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);

  const [formData, setFormData] = useState<RosterFormData>(initialFormData);
  const [errors, setErrors] = useState<Partial<RosterFormData>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const schoolOptions: SelectOption[] = mockSchools.map((school) => ({
    value: school.id,
    label: school.name,
  }));

  const teacherOptions: SelectOption[] = mockTeachers.map((teacher) => ({
    value: teacher.id,
    label: `${teacher.firstName} ${teacher.lastName}`,
  }));

  useEffect(() => {
    if (id) {
      const roster = mockRosters.find((r) => r.id === id);
      if (roster) {
        setFormData({
          name: roster.name,
          schoolId: roster.schoolId,
          gradeLevel: roster.gradeLevel,
          subject: roster.subject,
          teacherId: roster.teacherId,
        });
      }
    }
  }, [id]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof RosterFormData]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const validate = (): boolean => {
    const newErrors: Partial<RosterFormData> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Roster name is required';
    }
    if (!formData.schoolId) {
      newErrors.schoolId = 'Please select a school';
    }
    if (!formData.gradeLevel) {
      newErrors.gradeLevel = 'Please select a grade level';
    }
    if (!formData.subject) {
      newErrors.subject = 'Please select a subject';
    }
    if (!formData.teacherId) {
      newErrors.teacherId = 'Please select a teacher';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) {
      return;
    }

    setIsSubmitting(true);

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));

    setIsSubmitting(false);
    navigate('/onboard/rosters');
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          {isEditing ? 'Edit Roster' : 'Create New Roster'}
        </h1>
        <p className="text-gray-600 mt-1">
          {isEditing
            ? 'Update the roster information below'
            : 'Fill in the details to create a new roster'}
        </p>
      </div>

      <Card>
        <form onSubmit={handleSubmit}>
          <CardHeader>
            <CardTitle>Roster Information</CardTitle>
          </CardHeader>

          <CardContent>
            <div className="space-y-4">
              <Input
                label="Roster Name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                error={errors.name}
                placeholder="e.g., Math 101 - Period 1"
              />

              <Select
                label="School"
                name="schoolId"
                value={formData.schoolId}
                onChange={handleChange}
                options={schoolOptions}
                error={errors.schoolId}
                placeholder="Select a school"
              />

              <div className="grid grid-cols-2 gap-4">
                <Select
                  label="Grade Level"
                  name="gradeLevel"
                  value={formData.gradeLevel}
                  onChange={handleChange}
                  options={gradeLevelOptions}
                  error={errors.gradeLevel}
                  placeholder="Select grade level"
                />

                <Select
                  label="Subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  options={subjectOptions}
                  error={errors.subject}
                  placeholder="Select subject"
                />
              </div>

              <Select
                label="Teacher"
                name="teacherId"
                value={formData.teacherId}
                onChange={handleChange}
                options={teacherOptions}
                error={errors.teacherId}
                placeholder="Select a teacher"
              />
            </div>
          </CardContent>

          <CardFooter className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/onboard/rosters')}
            >
              Cancel
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              {isEditing ? 'Update Roster' : 'Create Roster'}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}

export default RosterForm;
