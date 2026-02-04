import { Router, Request, Response } from 'express';
import { assessments, questions, Assessment } from '../data/mockData';

const router = Router();

// GET all assessments
router.get('/', (req: Request, res: Response) => {
  const { status } = req.query;
  let result = assessments;

  if (status && typeof status === 'string') {
    result = assessments.filter((a) => a.status === status);
  }

  res.json({ data: result });
});

// GET assessment by ID
router.get('/:id', (req: Request, res: Response) => {
  const assessment = assessments.find((a) => a.id === req.params.id);
  if (!assessment) {
    return res.status(404).json({ error: 'Not found', message: 'Assessment not found' });
  }
  res.json({ data: assessment });
});

// GET assessment with full questions
router.get('/:id/full', (req: Request, res: Response) => {
  const assessment = assessments.find((a) => a.id === req.params.id);
  if (!assessment) {
    return res.status(404).json({ error: 'Not found', message: 'Assessment not found' });
  }

  const fullQuestions = assessment.questions.map((aq) => {
    const question = questions.find((q) => q.id === aq.questionId);
    return {
      ...aq,
      question,
    };
  });

  res.json({
    data: {
      ...assessment,
      questions: fullQuestions,
    },
  });
});

// POST create assessment
router.post('/', (req: Request, res: Response) => {
  const { questions: assessmentQuestions = [], ...rest } = req.body;

  // Calculate total points
  const totalPoints = assessmentQuestions.reduce(
    (sum: number, q: { points: number }) => sum + (q.points || 0),
    0
  );

  const newAssessment: Assessment = {
    id: `assess-${Date.now()}`,
    questions: assessmentQuestions,
    totalPoints,
    status: 'draft',
    ...rest,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  assessments.push(newAssessment);
  res.status(201).json({ data: newAssessment });
});

// PUT update assessment
router.put('/:id', (req: Request, res: Response) => {
  const index = assessments.findIndex((a) => a.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Not found', message: 'Assessment not found' });
  }

  const { questions: assessmentQuestions, ...rest } = req.body;
  let totalPoints = assessments[index].totalPoints;

  if (assessmentQuestions) {
    totalPoints = assessmentQuestions.reduce(
      (sum: number, q: { points: number }) => sum + (q.points || 0),
      0
    );
  }

  assessments[index] = {
    ...assessments[index],
    ...rest,
    questions: assessmentQuestions || assessments[index].questions,
    totalPoints,
    id: assessments[index].id,
    createdAt: assessments[index].createdAt,
    updatedAt: new Date().toISOString(),
  };
  res.json({ data: assessments[index] });
});

// POST publish assessment
router.post('/:id/publish', (req: Request, res: Response) => {
  const assessment = assessments.find((a) => a.id === req.params.id);
  if (!assessment) {
    return res.status(404).json({ error: 'Not found', message: 'Assessment not found' });
  }

  if (assessment.questions.length === 0) {
    return res.status(400).json({
      error: 'Bad request',
      message: 'Cannot publish an assessment with no questions',
    });
  }

  assessment.status = 'published';
  assessment.updatedAt = new Date().toISOString();

  res.json({ data: assessment, message: 'Assessment published successfully' });
});

// POST archive assessment
router.post('/:id/archive', (req: Request, res: Response) => {
  const assessment = assessments.find((a) => a.id === req.params.id);
  if (!assessment) {
    return res.status(404).json({ error: 'Not found', message: 'Assessment not found' });
  }

  assessment.status = 'archived';
  assessment.updatedAt = new Date().toISOString();

  res.json({ data: assessment, message: 'Assessment archived successfully' });
});

// DELETE assessment
router.delete('/:id', (req: Request, res: Response) => {
  const index = assessments.findIndex((a) => a.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Not found', message: 'Assessment not found' });
  }
  const deleted = assessments.splice(index, 1)[0];
  res.json({ data: deleted, message: 'Assessment deleted successfully' });
});

export { router as assessmentsRouter };
