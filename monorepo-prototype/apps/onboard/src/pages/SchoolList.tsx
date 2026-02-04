import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Table, Card } from '@monorepo-prototype/design-system';
import type { School } from '@monorepo-prototype/types';
import type { Column } from '@monorepo-prototype/design-system';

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

export function SchoolList() {
  const navigate = useNavigate();
  const [schools] = useState<School[]>(mockSchools);

  const columns: Column<School>[] = [
    {
      key: 'name',
      header: 'Name',
      render: (school) => (
        <span className="font-medium text-blue-600">{school.name}</span>
      ),
    },
    {
      key: 'address',
      header: 'Address',
    },
    {
      key: 'city',
      header: 'City',
    },
    {
      key: 'phone',
      header: 'Phone',
    },
  ];

  const handleRowClick = (school: School) => {
    navigate(`/onboard/schools/${school.id}`);
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Schools</h1>
          <p className="text-gray-600 mt-1">Manage your schools and districts</p>
        </div>
        <Button onClick={() => navigate('/onboard/schools/new')}>
          Add School
        </Button>
      </div>

      <Card>
        <Table<School>
          columns={columns}
          data={schools}
          keyField="id"
          onRowClick={handleRowClick}
          emptyMessage="No schools found. Click 'Add School' to create one."
        />
      </Card>
    </div>
  );
}

export default SchoolList;
