import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Button,
  Input,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from '@monorepo-prototype/design-system';
import type { School } from '@monorepo-prototype/types';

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

interface SchoolFormData {
  name: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  phone: string;
  email: string;
}

const initialFormData: SchoolFormData = {
  name: '',
  address: '',
  city: '',
  state: '',
  zipCode: '',
  phone: '',
  email: '',
};

export function SchoolForm() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);

  const [formData, setFormData] = useState<SchoolFormData>(initialFormData);
  const [errors, setErrors] = useState<Partial<SchoolFormData>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (id) {
      const school = mockSchools.find((s) => s.id === id);
      if (school) {
        setFormData({
          name: school.name,
          address: school.address,
          city: school.city,
          state: school.state,
          zipCode: school.zipCode,
          phone: school.phone,
          email: school.email,
        });
      }
    }
  }, [id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof SchoolFormData]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const validate = (): boolean => {
    const newErrors: Partial<SchoolFormData> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'School name is required';
    }
    if (!formData.address.trim()) {
      newErrors.address = 'Address is required';
    }
    if (!formData.city.trim()) {
      newErrors.city = 'City is required';
    }
    if (!formData.state.trim()) {
      newErrors.state = 'State is required';
    }
    if (!formData.zipCode.trim()) {
      newErrors.zipCode = 'ZIP code is required';
    }
    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    }
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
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
    navigate('/onboard/schools');
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          {isEditing ? 'Edit School' : 'Add New School'}
        </h1>
        <p className="text-gray-600 mt-1">
          {isEditing
            ? 'Update the school information below'
            : 'Fill in the details to add a new school'}
        </p>
      </div>

      <Card>
        <form onSubmit={handleSubmit}>
          <CardHeader>
            <CardTitle>School Information</CardTitle>
          </CardHeader>

          <CardContent>
            <div className="space-y-4">
              <Input
                label="School Name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                error={errors.name}
                placeholder="Enter school name"
              />

              <Input
                label="Address"
                name="address"
                value={formData.address}
                onChange={handleChange}
                error={errors.address}
                placeholder="Enter street address"
              />

              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="City"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  error={errors.city}
                  placeholder="Enter city"
                />

                <Input
                  label="State"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  error={errors.state}
                  placeholder="Enter state"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="ZIP Code"
                  name="zipCode"
                  value={formData.zipCode}
                  onChange={handleChange}
                  error={errors.zipCode}
                  placeholder="Enter ZIP code"
                />

                <Input
                  label="Phone"
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleChange}
                  error={errors.phone}
                  placeholder="(555) 555-5555"
                />
              </div>

              <Input
                label="Email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                error={errors.email}
                placeholder="school@example.edu"
              />
            </div>
          </CardContent>

          <CardFooter className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/onboard/schools')}
            >
              Cancel
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              {isEditing ? 'Update School' : 'Create School'}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}

export default SchoolForm;
