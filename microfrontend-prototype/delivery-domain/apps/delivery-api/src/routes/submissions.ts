import { Router, Request, Response } from 'express';
import { submissions, assignments, Submission, QuestionResult } from '../data/mockData';

const router = Router();

const CREATE_API = 'http://localhost:4002/v1';

async function fetchFromApi(url: string) {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error('API call failed');
    const data = await res.json();
    return data.data;
  } catch (error) {
    console.error(`Failed to fetch ${url}:`, error);
    return null;
  }
}

// Auto-grade a submission
async function gradeSubmission(submission: Submission, assessmentId: string): Promise<{
  results: QuestionResult[];
  score: number;
  maxScore: number;
  percentage: number;
}> {
  const assessment = await fetchFromApi(`${CREATE_API}/assessments/${assessmentId}/full`);
  if (!assessment) {
    return { results: [], score: 0, maxScore: 0, percentage: 0 };
  }

  const results: QuestionResult[] = [];
  let score = 0;
  let maxScore = 0;

  for (const response of submission.responses) {
    const assessmentQuestion = assessment.questions.find(
      (aq: any) => aq.questionId === response.questionId
    );
    if (!assessmentQuestion || !assessmentQuestion.question) continue;

    const question = assessmentQuestion.question;
    maxScore += assessmentQuestion.points;

    let isCorrect: boolean | null = null;
    let pointsEarned = 0;
    let feedback = '';

    switch (question.type) {
      case 'multiple-choice': {
        const correctOption = question.options?.find((o: any) => o.isCorrect);
        isCorrect = correctOption?.id === response.answer;
        pointsEarned = isCorrect ? assessmentQuestion.points : 0;
        break;
      }
      case 'true-false': {
        isCorrect = question.correctAnswer === response.answer;
        pointsEarned = isCorrect ? assessmentQuestion.points : 0;
        break;
      }
      case 'short-answer': {
        const studentAnswer = String(response.answer).trim();
        isCorrect = question.correctAnswers?.some((correct: string) =>
          question.caseSensitive
            ? correct.trim() === studentAnswer
            : correct.trim().toLowerCase() === studentAnswer.toLowerCase()
        );
        pointsEarned = isCorrect ? assessmentQuestion.points : 0;
        break;
      }
      case 'essay': {
        // Essays require manual grading
        isCorrect = null;
        pointsEarned = 0;
        feedback = 'Pending manual review';
        break;
      }
    }

    score += pointsEarned;
    results.push({
      questionId: response.questionId,
      answer: response.answer,
      isCorrect,
      pointsEarned,
      feedback,
    });
  }

  return {
    results,
    score,
    maxScore,
    percentage: maxScore > 0 ? Math.round((score / maxScore) * 100) : 0,
  };
}

// GET all submissions for a student
router.get('/', (req: Request, res: Response) => {
  const { studentId, assignmentId } = req.query;
  let result = submissions;

  if (studentId && typeof studentId === 'string') {
    result = result.filter((s) => s.studentId === studentId);
  }
  if (assignmentId && typeof assignmentId === 'string') {
    result = result.filter((s) => s.assignmentId === assignmentId);
  }

  res.json({ data: result });
});

// GET submission by ID
router.get('/:id', async (req: Request, res: Response) => {
  const submission = submissions.find((s) => s.id === req.params.id);
  if (!submission) {
    return res.status(404).json({ error: 'Not found', message: 'Submission not found' });
  }
  res.json({ data: submission });
});

// POST start a new submission
router.post('/', (req: Request, res: Response) => {
  const { assignmentId, studentId } = req.body;

  // Check if assignment exists and is active
  const assignment = assignments.find((a) => a.id === assignmentId);
  if (!assignment) {
    return res.status(404).json({ error: 'Not found', message: 'Assignment not found' });
  }
  if (assignment.status !== 'active') {
    return res.status(400).json({ error: 'Bad request', message: 'Assignment is not active' });
  }

  // Check if student already has a submission
  const existingSubmission = submissions.find(
    (s) => s.assignmentId === assignmentId && s.studentId === studentId
  );
  if (existingSubmission) {
    return res.json({ data: existingSubmission });
  }

  const newSubmission: Submission = {
    id: `sub-${Date.now()}`,
    assignmentId,
    studentId,
    status: 'in-progress',
    responses: [],
    startedAt: new Date().toISOString(),
  };
  submissions.push(newSubmission);
  res.status(201).json({ data: newSubmission });
});

// PUT save progress (update responses)
router.put('/:id', (req: Request, res: Response) => {
  const submission = submissions.find((s) => s.id === req.params.id);
  if (!submission) {
    return res.status(404).json({ error: 'Not found', message: 'Submission not found' });
  }

  if (submission.status === 'submitted' || submission.status === 'graded') {
    return res.status(400).json({ error: 'Bad request', message: 'Cannot modify submitted submission' });
  }

  const { responses } = req.body;
  if (responses) {
    submission.responses = responses;
  }

  res.json({ data: submission });
});

// POST submit for grading
router.post('/:id/submit', async (req: Request, res: Response) => {
  const submission = submissions.find((s) => s.id === req.params.id);
  if (!submission) {
    return res.status(404).json({ error: 'Not found', message: 'Submission not found' });
  }

  if (submission.status === 'submitted' || submission.status === 'graded') {
    return res.status(400).json({ error: 'Bad request', message: 'Already submitted' });
  }

  const assignment = assignments.find((a) => a.id === submission.assignmentId);
  if (!assignment) {
    return res.status(404).json({ error: 'Not found', message: 'Assignment not found' });
  }

  // Auto-grade the submission
  const gradingResult = await gradeSubmission(submission, assignment.assessmentId);

  submission.status = 'graded';
  submission.submittedAt = new Date().toISOString();
  submission.gradedAt = new Date().toISOString();
  submission.results = gradingResult.results;
  submission.score = gradingResult.score;
  submission.maxScore = gradingResult.maxScore;
  submission.percentage = gradingResult.percentage;

  // Check if any essay questions need manual grading
  const hasEssays = gradingResult.results.some((r) => r.isCorrect === null);
  if (hasEssays) {
    submission.status = 'submitted'; // Still needs manual grading
  }

  res.json({
    data: submission,
    message: hasEssays ? 'Submitted for grading' : 'Graded automatically',
  });
});

export { router as submissionsRouter };
