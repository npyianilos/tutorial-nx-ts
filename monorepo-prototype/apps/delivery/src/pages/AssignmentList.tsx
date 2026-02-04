import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Button,
  Table,
  Badge,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from '@monorepo-prototype/design-system';
import type { Column } from '@monorepo-prototype/design-system';
import type { Assignment, AssignmentStatus } from '@monorepo-prototype/types';

// Extended assignment type with display data
interface AssignmentWithDetails extends Assignment {
  assessmentName: string;
  rosterName: string;
}

// Mock data for assignments
const mockAssignments: AssignmentWithDetails[] = [
  {
    id: '1',
    assessmentId: 'assess-1',
    rosterId: 'roster-1',
    title: 'Math Quiz - Chapter 5',
    instructions: 'Complete all questions. Show your work.',
    startDate: '2024-01-15T08:00:00Z',
    endDate: '2024-01-20T23:59:59Z',
    status: 'active',
    createdBy: 'teacher-1',
    createdAt: '2024-01-10T10:00:00Z',
    updatedAt: '2024-01-10T10:00:00Z',
    assessmentName: 'Basic Algebra Quiz',
    rosterName: '8th Grade - Period 1',
  },
  {
    id: '2',
    assessmentId: 'assess-2',
    rosterId: 'roster-2',
    title: 'Science Test - Cell Biology',
    instructions: 'Read each question carefully.',
    startDate: '2024-01-22T08:00:00Z',
    endDate: '2024-01-25T23:59:59Z',
    status: 'scheduled',
    createdBy: 'teacher-1',
    createdAt: '2024-01-12T14:30:00Z',
    updatedAt: '2024-01-12T14:30:00Z',
    assessmentName: 'Cell Biology Unit Test',
    rosterName: '9th Grade - Period 3',
  },
  {
    id: '3',
    assessmentId: 'assess-3',
    rosterId: 'roster-1',
    title: 'English Essay - Shakespeare',
    instructions: 'Write a 500-word essay on the themes of Hamlet.',
    startDate: '2024-01-05T08:00:00Z',
    endDate: '2024-01-12T23:59:59Z',
    status: 'closed',
    createdBy: 'teacher-1',
    createdAt: '2024-01-01T09:00:00Z',
    updatedAt: '2024-01-13T00:00:00Z',
    assessmentName: 'Shakespeare Analysis Essay',
    rosterName: '8th Grade - Period 1',
  },
  {
    id: '4',
    assessmentId: 'assess-4',
    rosterId: 'roster-3',
    title: 'History Quiz - American Revolution',
    startDate: '2024-01-18T08:00:00Z',
    endDate: '2024-01-19T23:59:59Z',
    status: 'active',
    createdBy: 'teacher-1',
    createdAt: '2024-01-15T11:00:00Z',
    updatedAt: '2024-01-15T11:00:00Z',
    assessmentName: 'American Revolution Quiz',
    rosterName: '10th Grade - Period 2',
  },
];

const getStatusBadgeVariant = (
  status: AssignmentStatus
): 'success' | 'warning' | 'default' => {
  switch (status) {
    case 'active':
      return 'success';
    case 'scheduled':
      return 'warning';
    case 'closed':
      return 'default';
    default:
      return 'default';
  }
};

const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const formatDateRange = (startDate: string, endDate: string): string => {
  return `${formatDate(startDate)} - ${formatDate(endDate)}`;
};

export function AssignmentList() {
  const navigate = useNavigate();

  const columns: Column<AssignmentWithDetails>[] = [
    {
      key: 'title',
      header: 'Title',
      render: (item) => (
        <div className="font-medium text-gray-900">{item.title}</div>
      ),
    },
    {
      key: 'assessmentName',
      header: 'Assessment',
      render: (item) => (
        <span className="text-gray-600">{item.assessmentName}</span>
      ),
    },
    {
      key: 'rosterName',
      header: 'Roster',
      render: (item) => (
        <span className="text-gray-600">{item.rosterName}</span>
      ),
    },
    {
      key: 'dates',
      header: 'Dates',
      render: (item) => (
        <span className="text-gray-600">
          {formatDateRange(item.startDate, item.endDate)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (item) => (
        <Badge variant={getStatusBadgeVariant(item.status)}>
          {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (item) => (
        <div className="flex space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/delivery/assignments/${item.id}`);
            }}
          >
            Edit
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              // View results action
            }}
          >
            Results
          </Button>
        </div>
      ),
    },
  ];

  const handleCreateAssignment = () => {
    navigate('/delivery/assignments/new');
  };

  const handleRowClick = (item: AssignmentWithDetails) => {
    navigate(`/delivery/assignments/${item.id}`);
  };

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Assignments</CardTitle>
            <Button onClick={handleCreateAssignment}>Create Assignment</Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table<AssignmentWithDetails>
            columns={columns}
            data={mockAssignments}
            keyField="id"
            onRowClick={handleRowClick}
            emptyMessage="No assignments found. Create your first assignment to get started."
          />
        </CardContent>
      </Card>
    </div>
  );
}

export default AssignmentList;
