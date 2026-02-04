import { Router } from 'express';
import { submissions } from '../data/mockData';

export const submissionsRouter = Router();

submissionsRouter.get('/', (_req, res) => {
  res.json({ data: submissions });
});

submissionsRouter.get('/:id', (req, res) => {
  const submission = submissions.find((s) => s.id === req.params.id);
  if (!submission) {
    res.status(404).json({ error: 'Submission not found' });
    return;
  }
  res.json({ data: submission });
});

submissionsRouter.post('/', (req, res) => {
  const newSubmission = { id: `sub-${Date.now()}`, ...req.body, status: 'in-progress', responses: [], startedAt: new Date().toISOString() };
  submissions.push(newSubmission);
  res.status(201).json({ data: newSubmission });
});

submissionsRouter.put('/:id', (req, res) => {
  const index = submissions.findIndex((s) => s.id === req.params.id);
  if (index === -1) {
    res.status(404).json({ error: 'Submission not found' });
    return;
  }
  submissions[index] = { ...submissions[index], ...req.body };
  res.json({ data: submissions[index] });
});
