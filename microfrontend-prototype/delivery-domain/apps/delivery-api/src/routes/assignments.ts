import { Router, Request, Response } from 'express';
import { assignments, submissions, Assignment } from '../data/mockData';

const router = Router();

// Cross-domain API calls
const ONBOARD_API = 'http://localhost:4001/v1';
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

// GET all assignments
router.get('/', async (req: Request, res: Response) => {
  const { status, rosterId, studentId } = req.query;
  let result = assignments;

  if (status && typeof status === 'string') {
    result = result.filter((a) => a.status === status);
  }
  if (rosterId && typeof rosterId === 'string') {
    result = result.filter((a) => a.rosterId === rosterId);
  }

  // If studentId is provided, filter by rosters containing that student
  if (studentId && typeof studentId === 'string') {
    const rostersData = await fetchFromApi(`${ONBOARD_API}/rosters`);
    if (rostersData) {
      const studentRosterIds = rostersData
        .filter((r: any) => r.studentIds.includes(studentId))
        .map((r: any) => r.id);
      result = result.filter((a) => studentRosterIds.includes(a.rosterId));
    }
  }

  // Enrich with assessment and roster info
  const enrichedAssignments = await Promise.all(
    result.map(async (assignment) => {
      const assessment = await fetchFromApi(`${CREATE_API}/assessments/${assignment.assessmentId}`);
      const roster = await fetchFromApi(`${ONBOARD_API}/rosters/${assignment.rosterId}`);
      return {
        ...assignment,
        assessment: assessment || null,
        roster: roster || null,
      };
    })
  );

  res.json({ data: enrichedAssignments });
});

// GET assignment by ID
router.get('/:id', async (req: Request, res: Response) => {
  const assignment = assignments.find((a) => a.id === req.params.id);
  if (!assignment) {
    return res.status(404).json({ error: 'Not found', message: 'Assignment not found' });
  }

  // Enrich with assessment and roster info
  const assessment = await fetchFromApi(`${CREATE_API}/assessments/${assignment.assessmentId}/full`);
  const roster = await fetchFromApi(`${ONBOARD_API}/rosters/${assignment.rosterId}`);
  const rosterStudents = await fetchFromApi(`${ONBOARD_API}/rosters/${assignment.rosterId}/students`);

  res.json({
    data: {
      ...assignment,
      assessment: assessment || null,
      roster: roster || null,
      students: rosterStudents || [],
    },
  });
});

// GET assignment submissions (for teacher view)
router.get('/:id/submissions', async (req: Request, res: Response) => {
  const assignment = assignments.find((a) => a.id === req.params.id);
  if (!assignment) {
    return res.status(404).json({ error: 'Not found', message: 'Assignment not found' });
  }

  const assignmentSubmissions = submissions.filter((s) => s.assignmentId === assignment.id);
  const rosterStudents = await fetchFromApi(`${ONBOARD_API}/rosters/${assignment.rosterId}/students`);

  // Map submissions with student info
  const enrichedSubmissions = assignmentSubmissions.map((submission) => {
    const student = rosterStudents?.find((s: any) => s.id === submission.studentId);
    return {
      ...submission,
      student: student || null,
    };
  });

  res.json({ data: enrichedSubmissions });
});

// POST create assignment
router.post('/', async (req: Request, res: Response) => {
  const { assessmentId, rosterId } = req.body;

  // Validate assessment exists and is published
  const assessment = await fetchFromApi(`${CREATE_API}/assessments/${assessmentId}`);
  if (!assessment) {
    return res.status(400).json({ error: 'Bad request', message: 'Assessment not found' });
  }
  if (assessment.status !== 'published') {
    return res.status(400).json({ error: 'Bad request', message: 'Assessment must be published' });
  }

  // Validate roster exists
  const roster = await fetchFromApi(`${ONBOARD_API}/rosters/${rosterId}`);
  if (!roster) {
    return res.status(400).json({ error: 'Bad request', message: 'Roster not found' });
  }

  const newAssignment: Assignment = {
    id: `assign-${Date.now()}`,
    ...req.body,
    status: 'active',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  assignments.push(newAssignment);
  res.status(201).json({ data: newAssignment });
});

// PUT update assignment
router.put('/:id', (req: Request, res: Response) => {
  const index = assignments.findIndex((a) => a.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Not found', message: 'Assignment not found' });
  }
  assignments[index] = {
    ...assignments[index],
    ...req.body,
    id: assignments[index].id,
    createdAt: assignments[index].createdAt,
    updatedAt: new Date().toISOString(),
  };
  res.json({ data: assignments[index] });
});

// POST close assignment
router.post('/:id/close', (req: Request, res: Response) => {
  const assignment = assignments.find((a) => a.id === req.params.id);
  if (!assignment) {
    return res.status(404).json({ error: 'Not found', message: 'Assignment not found' });
  }
  assignment.status = 'closed';
  assignment.updatedAt = new Date().toISOString();
  res.json({ data: assignment, message: 'Assignment closed successfully' });
});

// DELETE assignment
router.delete('/:id', (req: Request, res: Response) => {
  const index = assignments.findIndex((a) => a.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Not found', message: 'Assignment not found' });
  }
  const deleted = assignments.splice(index, 1)[0];
  res.json({ data: deleted, message: 'Assignment deleted successfully' });
});

export { router as assignmentsRouter };
