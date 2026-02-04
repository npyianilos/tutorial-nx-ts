import { Router } from 'express';
import { schools } from '../data/mockData';

export const schoolsRouter = Router();

schoolsRouter.get('/', (_req, res) => {
  res.json({ data: schools });
});

schoolsRouter.get('/:id', (req, res) => {
  const school = schools.find((s) => s.id === req.params.id);
  if (!school) {
    res.status(404).json({ error: 'School not found' });
    return;
  }
  res.json({ data: school });
});

schoolsRouter.post('/', (req, res) => {
  const newSchool = { id: `school-${Date.now()}`, ...req.body, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
  schools.push(newSchool);
  res.status(201).json({ data: newSchool });
});

schoolsRouter.put('/:id', (req, res) => {
  const index = schools.findIndex((s) => s.id === req.params.id);
  if (index === -1) {
    res.status(404).json({ error: 'School not found' });
    return;
  }
  schools[index] = { ...schools[index], ...req.body, updatedAt: new Date().toISOString() };
  res.json({ data: schools[index] });
});

schoolsRouter.delete('/:id', (req, res) => {
  const index = schools.findIndex((s) => s.id === req.params.id);
  if (index === -1) {
    res.status(404).json({ error: 'School not found' });
    return;
  }
  schools.splice(index, 1);
  res.status(204).send();
});
