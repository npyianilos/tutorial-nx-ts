import { Router, Request, Response } from 'express';
import { questions, Question } from '../data/mockData';

const router = Router();

// GET all questions
router.get('/', (req: Request, res: Response) => {
  const { type } = req.query;
  let result = questions;

  if (type && typeof type === 'string') {
    result = questions.filter((q) => q.type === type);
  }

  res.json({ data: result });
});

// GET question by ID
router.get('/:id', (req: Request, res: Response) => {
  const question = questions.find((q) => q.id === req.params.id);
  if (!question) {
    return res.status(404).json({ error: 'Not found', message: 'Question not found' });
  }
  res.json({ data: question });
});

// POST create question
router.post('/', (req: Request, res: Response) => {
  const newQuestion: Question = {
    id: `q-${Date.now()}`,
    ...req.body,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  questions.push(newQuestion);
  res.status(201).json({ data: newQuestion });
});

// PUT update question
router.put('/:id', (req: Request, res: Response) => {
  const index = questions.findIndex((q) => q.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Not found', message: 'Question not found' });
  }
  questions[index] = {
    ...questions[index],
    ...req.body,
    id: questions[index].id,
    createdAt: questions[index].createdAt,
    updatedAt: new Date().toISOString(),
  };
  res.json({ data: questions[index] });
});

// DELETE question
router.delete('/:id', (req: Request, res: Response) => {
  const index = questions.findIndex((q) => q.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Not found', message: 'Question not found' });
  }
  const deleted = questions.splice(index, 1)[0];
  res.json({ data: deleted, message: 'Question deleted successfully' });
});

export { router as questionsRouter };
