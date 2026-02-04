import { Router, Request, Response } from 'express';
import { students, Student } from '../data/mockData';

const router = Router();

// GET all students
router.get('/', (req: Request, res: Response) => {
  const { schoolId, gradeLevel } = req.query;
  let result = students;

  if (schoolId) {
    result = result.filter((s) => s.schoolId === schoolId);
  }
  if (gradeLevel) {
    result = result.filter((s) => s.gradeLevel === gradeLevel);
  }

  res.json({ data: result });
});

// GET student by ID
router.get('/:id', (req: Request, res: Response) => {
  const student = students.find((s) => s.id === req.params.id);
  if (!student) {
    return res.status(404).json({ error: 'Not found', message: 'Student not found' });
  }
  res.json({ data: student });
});

// POST create student
router.post('/', (req: Request, res: Response) => {
  const newStudent: Student = {
    id: `student-${Date.now()}`,
    ...req.body,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  students.push(newStudent);
  res.status(201).json({ data: newStudent });
});

// PUT update student
router.put('/:id', (req: Request, res: Response) => {
  const index = students.findIndex((s) => s.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Not found', message: 'Student not found' });
  }
  students[index] = {
    ...students[index],
    ...req.body,
    id: students[index].id,
    createdAt: students[index].createdAt,
    updatedAt: new Date().toISOString(),
  };
  res.json({ data: students[index] });
});

// DELETE student
router.delete('/:id', (req: Request, res: Response) => {
  const index = students.findIndex((s) => s.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Not found', message: 'Student not found' });
  }
  const deleted = students.splice(index, 1)[0];
  res.json({ data: deleted, message: 'Student deleted successfully' });
});

export { router as studentsRouter };
