import { Router } from 'express';
import { questions } from '../data/mockData';

export const questionsRouter = Router();

// Get all questions
questionsRouter.get('/', (_req, res) => {
  res.json({ data: questions });
});

// Get question by ID
questionsRouter.get('/:id', (req, res) => {
  const question = questions.find((q) => q.id === req.params.id);
  if (!question) {
    res.status(404).json({ error: 'Question not found' });
    return;
  }
  res.json({ data: question });
});

// Create question
questionsRouter.post('/', (req, res) => {
  const newQuestion = {
    id: `q-${Date.now()}`,
    ...req.body,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  questions.push(newQuestion);
  res.status(201).json({ data: newQuestion });
});

// Update question
questionsRouter.put('/:id', (req, res) => {
  const index = questions.findIndex((q) => q.id === req.params.id);
  if (index === -1) {
    res.status(404).json({ error: 'Question not found' });
    return;
  }
  questions[index] = {
    ...questions[index],
    ...req.body,
    updatedAt: new Date().toISOString(),
  };
  res.json({ data: questions[index] });
});

// Delete question
questionsRouter.delete('/:id', (req, res) => {
  const index = questions.findIndex((q) => q.id === req.params.id);
  if (index === -1) {
    res.status(404).json({ error: 'Question not found' });
    return;
  }
  questions.splice(index, 1);
  res.status(204).send();
});
