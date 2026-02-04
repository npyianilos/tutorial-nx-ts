import { Router, Request, Response } from 'express';
import { schools, School } from '../data/mockData';

const router = Router();

// GET all schools
router.get('/', (req: Request, res: Response) => {
  res.json({ data: schools });
});

// GET school by ID
router.get('/:id', (req: Request, res: Response) => {
  const school = schools.find((s) => s.id === req.params.id);
  if (!school) {
    return res.status(404).json({ error: 'Not found', message: 'School not found' });
  }
  res.json({ data: school });
});

// POST create school
router.post('/', (req: Request, res: Response) => {
  const newSchool: School = {
    id: `school-${Date.now()}`,
    ...req.body,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  schools.push(newSchool);
  res.status(201).json({ data: newSchool });
});

// PUT update school
router.put('/:id', (req: Request, res: Response) => {
  const index = schools.findIndex((s) => s.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Not found', message: 'School not found' });
  }
  schools[index] = {
    ...schools[index],
    ...req.body,
    id: schools[index].id,
    createdAt: schools[index].createdAt,
    updatedAt: new Date().toISOString(),
  };
  res.json({ data: schools[index] });
});

// DELETE school
router.delete('/:id', (req: Request, res: Response) => {
  const index = schools.findIndex((s) => s.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Not found', message: 'School not found' });
  }
  const deleted = schools.splice(index, 1)[0];
  res.json({ data: deleted, message: 'School deleted successfully' });
});

export { router as schoolsRouter };
