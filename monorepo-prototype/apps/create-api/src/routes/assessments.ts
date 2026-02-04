import { Router } from 'express';
import { assessments } from '../data/mockData';

export const assessmentsRouter = Router();

// Get all assessments
assessmentsRouter.get('/', (_req, res) => {
  res.json({ data: assessments });
});

// Get assessment by ID
assessmentsRouter.get('/:id', (req, res) => {
  const assessment = assessments.find((a) => a.id === req.params.id);
  if (!assessment) {
    res.status(404).json({ error: 'Assessment not found' });
    return;
  }
  res.json({ data: assessment });
});

// Create assessment
assessmentsRouter.post('/', (req, res) => {
  const newAssessment = {
    id: `assess-${Date.now()}`,
    ...req.body,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  assessments.push(newAssessment);
  res.status(201).json({ data: newAssessment });
});

// Update assessment
assessmentsRouter.put('/:id', (req, res) => {
  const index = assessments.findIndex((a) => a.id === req.params.id);
  if (index === -1) {
    res.status(404).json({ error: 'Assessment not found' });
    return;
  }
  assessments[index] = {
    ...assessments[index],
    ...req.body,
    updatedAt: new Date().toISOString(),
  };
  res.json({ data: assessments[index] });
});

// Delete assessment
assessmentsRouter.delete('/:id', (req, res) => {
  const index = assessments.findIndex((a) => a.id === req.params.id);
  if (index === -1) {
    res.status(404).json({ error: 'Assessment not found' });
    return;
  }
  assessments.splice(index, 1);
  res.status(204).send();
});
