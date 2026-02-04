import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Button,
  Input,
  Select,
  Textarea,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from '@monorepo-prototype/design-system';
import type { SelectOption } from '@monorepo-prototype/design-system';
import type { Assignment } from '@monorepo-prototype/types';

// Mock data for assessments
const mockAssessments: SelectOption[] = [
  { value: 'assess-1', label: 'Basic Algebra Quiz' },
  { value: 'assess-2', label: 'Cell Biology Unit Test' },
  { value: 'assess-3', label: 'Shakespeare Analysis Essay' },
  { value: 'assess-4', label: 'American Revolution Quiz' },
  { value: 'assess-5', label: 'Chemistry Lab Report' },
];

// Mock data for rosters
const mockRosters: SelectOption[] = [
  { value: 'roster-1', label: '8th Grade - Period 1' },
  { value: 'roster-2', label: '9th Grade - Period 3' },
  { value: 'roster-3', label: '10th Grade - Period 2' },
  { value: 'roster-4', label: '7th Grade - Period 4' },
];

// Mock existing assignment for editing
const mockExistingAssignment: Partial<Assignment> = {
  id: '1',
  assessmentId: 'assess-1',
  rosterId: 'roster-1',
  title: 'Math Quiz - Chapter 5',
  instructions: 'Complete all questions. Show your work.',
  startDate: '2024-01-15T08:00:00',
  endDate: '2024-01-20T23:59:00',
};

interface FormData {
  title: string;
  assessmentId: string;
  rosterId: string;
  startDate: string;
  endDate: string;
  instructions: string;
}

interface FormErrors {
  title?: string;
  assessmentId?: string;
  rosterId?: string;
  startDate?: string;
  endDate?: string;
}

const formatDateForInput = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toISOString().slice(0, 16);
};

export function AssignmentForm() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);

  const [formData, setFormData] = useState<FormData>({
    title: '',
    assessmentId: '',
    rosterId: '',
    startDate: '',
    endDate: '',
    instructions: '',
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load existing assignment data for editing
  useEffect(() => {
    if (isEditing && id) {
      // In a real app, fetch assignment by id
      // For now, use mock data
      if (id === '1') {
        setFormData({
          title: mockExistingAssignment.title || '',
          assessmentId: mockExistingAssignment.assessmentId || '',
          rosterId: mockExistingAssignment.rosterId || '',
          startDate: mockExistingAssignment.startDate
            ? formatDateForInput(mockExistingAssignment.startDate)
            : '',
          endDate: mockExistingAssignment.endDate
            ? formatDateForInput(mockExistingAssignment.endDate)
            : '',
          instructions: mockExistingAssignment.instructions || '',
        });
      }
    }
  }, [isEditing, id]);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }

    if (!formData.assessmentId) {
      newErrors.assessmentId = 'Please select an assessment';
    }

    if (!formData.rosterId) {
      newErrors.rosterId = 'Please select a roster';
    }

    if (!formData.startDate) {
      newErrors.startDate = 'Start date is required';
    }

    if (!formData.endDate) {
      newErrors.endDate = 'End date is required';
    }

    if (formData.startDate && formData.endDate) {
      const start = new Date(formData.startDate);
      const end = new Date(formData.endDate);
      if (end <= start) {
        newErrors.endDate = 'End date must be after start date';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Clear error when field is modified
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      // In a real app, make API call to create/update assignment
      console.log('Submitting assignment:', formData);

      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Navigate back to assignment list
      navigate('/delivery/assignments');
    } catch (error) {
      console.error('Error saving assignment:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate('/delivery/assignments');
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>
            {isEditing ? 'Edit Assignment' : 'Create Assignment'}
          </CardTitle>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent>
            <div className="space-y-6">
              <Input
                label="Assignment Title"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="Enter assignment title"
                error={errors.title}
              />

              <Select
                label="Assessment"
                name="assessmentId"
                value={formData.assessmentId}
                onChange={handleInputChange}
                options={mockAssessments}
                placeholder="Select an assessment"
                error={errors.assessmentId}
              />

              <Select
                label="Roster"
                name="rosterId"
                value={formData.rosterId}
                onChange={handleInputChange}
                options={mockRosters}
                placeholder="Select a roster"
                error={errors.rosterId}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Start Date & Time"
                  name="startDate"
                  type="datetime-local"
                  value={formData.startDate}
                  onChange={handleInputChange}
                  error={errors.startDate}
                />

                <Input
                  label="End Date & Time"
                  name="endDate"
                  type="datetime-local"
                  value={formData.endDate}
                  onChange={handleInputChange}
                  error={errors.endDate}
                />
              </div>

              <Textarea
                label="Instructions (Optional)"
                name="instructions"
                value={formData.instructions}
                onChange={handleInputChange}
                placeholder="Enter any special instructions for students..."
                rows={4}
                helperText="These instructions will be shown to students before they begin the assessment."
              />
            </div>
          </CardContent>
          <CardFooter>
            <div className="flex justify-end space-x-3">
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" isLoading={isSubmitting}>
                {isEditing ? 'Update Assignment' : 'Create Assignment'}
              </Button>
            </div>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}

export default AssignmentForm;
