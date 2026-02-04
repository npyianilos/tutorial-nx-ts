import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Table, Card, Badge } from '@monorepo-prototype/design-system';
import type { Roster } from '@monorepo-prototype/types';
import type { Column } from '@monorepo-prototype/design-system';

interface RosterWithCount extends Roster {
  studentCount: number;
}

const mockRosters: RosterWithCount[] = [
  {
    id: '1',
    name: 'Math 101 - Period 1',
    schoolId: '1',
    gradeLevel: '6th Grade',
    subject: 'Mathematics',
    teacherId: 'teacher-1',
    studentIds: ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9', 's10', 's11', 's12', 's13', 's14', 's15', 's16', 's17', 's18', 's19', 's20', 's21', 's22', 's23', 's24', 's25'],
    studentCount: 25,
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
    studentIds: ['s26', 's27', 's28', 's29', 's30', 's31', 's32', 's33', 's34', 's35', 's36', 's37', 's38', 's39', 's40', 's41', 's42', 's43', 's44', 's45', 's46', 's47'],
    studentCount: 22,
    createdAt: '2024-02-01T09:15:00Z',
    updatedAt: '2024-02-01T09:15:00Z',
  },
  {
    id: '3',
    name: 'Science Lab A',
    schoolId: '2',
    gradeLevel: '8th Grade',
    subject: 'Science',
    teacherId: 'teacher-3',
    studentIds: ['s48', 's49', 's50', 's51', 's52', 's53', 's54', 's55', 's56', 's57', 's58', 's59', 's60', 's61', 's62', 's63', 's64', 's65', 's66', 's67'],
    studentCount: 20,
    createdAt: '2024-02-15T10:30:00Z',
    updatedAt: '2024-02-15T10:30:00Z',
  },
  {
    id: '4',
    name: 'History - Period 4',
    schoolId: '3',
    gradeLevel: '9th Grade',
    subject: 'Social Studies',
    teacherId: 'teacher-4',
    studentIds: ['s68', 's69', 's70', 's71', 's72', 's73', 's74', 's75', 's76', 's77', 's78', 's79', 's80', 's81', 's82', 's83', 's84', 's85', 's86', 's87', 's88', 's89', 's90', 's91', 's92', 's93', 's94', 's95'],
    studentCount: 28,
    createdAt: '2024-03-01T11:00:00Z',
    updatedAt: '2024-03-01T11:00:00Z',
  },
  {
    id: '5',
    name: 'AP Chemistry',
    schoolId: '4',
    gradeLevel: '11th Grade',
    subject: 'Science',
    teacherId: 'teacher-5',
    studentIds: ['s96', 's97', 's98', 's99', 's100', 's101', 's102', 's103', 's104', 's105', 's106', 's107', 's108', 's109', 's110'],
    studentCount: 15,
    createdAt: '2024-03-10T13:45:00Z',
    updatedAt: '2024-03-10T13:45:00Z',
  },
];

const getSubjectBadgeVariant = (subject: string): 'primary' | 'success' | 'warning' | 'info' => {
  const subjectMap: Record<string, 'primary' | 'success' | 'warning' | 'info'> = {
    Mathematics: 'primary',
    English: 'success',
    Science: 'warning',
    'Social Studies': 'info',
  };
  return subjectMap[subject] || 'primary';
};

export function RosterList() {
  const navigate = useNavigate();
  const [rosters] = useState<RosterWithCount[]>(mockRosters);

  const columns: Column<RosterWithCount>[] = [
    {
      key: 'name',
      header: 'Name',
      render: (roster) => (
        <span className="font-medium text-blue-600">{roster.name}</span>
      ),
    },
    {
      key: 'gradeLevel',
      header: 'Grade Level',
    },
    {
      key: 'subject',
      header: 'Subject',
      render: (roster) => (
        <Badge variant={getSubjectBadgeVariant(roster.subject)}>
          {roster.subject}
        </Badge>
      ),
    },
    {
      key: 'studentCount',
      header: 'Students',
      render: (roster) => (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
          {roster.studentCount} students
        </span>
      ),
    },
  ];

  const handleRowClick = (roster: RosterWithCount) => {
    navigate(`/onboard/rosters/${roster.id}`);
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Rosters</h1>
          <p className="text-gray-600 mt-1">Manage class rosters and student assignments</p>
        </div>
        <Button onClick={() => navigate('/onboard/rosters/new')}>
          Create Roster
        </Button>
      </div>

      <Card>
        <Table<RosterWithCount>
          columns={columns}
          data={rosters}
          keyField="id"
          onRowClick={handleRowClick}
          emptyMessage="No rosters found. Click 'Create Roster' to add one."
        />
      </Card>
    </div>
  );
}

export default RosterList;
