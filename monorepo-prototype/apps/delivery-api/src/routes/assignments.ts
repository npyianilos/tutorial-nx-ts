import { Router } from 'express';
import { assignments } from '../data/mockData';

export const assignmentsRouter = Router();

assignmentsRouter.get('/', (_req, res) => {
  res.json({ data: assignments });
});

assignmentsRouter.get('/:id', (req, res) => {
  const assignment = assignments.find((a) => a.id === req.params.id);
  if (!assignment) {
    res.status(404).json({ error: 'Assignment not found' });
    return;
  }
  res.json({ data: assignment });
});

assignmentsRouter.post('/', (req, res) => {
  const newAssignment = { id: `assign-${Date.now()}`, ...req.body, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
  assignments.push(newAssignment);
  res.status(201).json({ data: newAssignment });
});

assignmentsRouter.put('/:id', (req, res) => {
  const index = assignments.findIndex((a) => a.id === req.params.id);
  if (index === -1) {
    res.status(404).json({ error: 'Assignment not found' });
    return;
  }
  assignments[index] = { ...assignments[index], ...req.body, updatedAt: new Date().toISOString() };
  res.json({ data: assignments[index] });
});

assignmentsRouter.delete('/:id', (req, res) => {
  const index = assignments.findIndex((a) => a.id === req.params.id);
  if (index === -1) {
    res.status(404).json({ error: 'Assignment not found' });
    return;
  }
  assignments.splice(index, 1);
  res.status(204).send();
});
