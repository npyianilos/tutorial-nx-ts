import { Router, Request, Response } from 'express';
import { rosters, students, Roster } from '../data/mockData';

const router = Router();

// GET all rosters
router.get('/', (req: Request, res: Response) => {
  const { schoolId } = req.query;
  let result = rosters;

  if (schoolId) {
    result = rosters.filter((r) => r.schoolId === schoolId);
  }

  res.json({ data: result });
});

// GET roster by ID
router.get('/:id', (req: Request, res: Response) => {
  const roster = rosters.find((r) => r.id === req.params.id);
  if (!roster) {
    return res.status(404).json({ error: 'Not found', message: 'Roster not found' });
  }
  res.json({ data: roster });
});

// GET students in a roster
router.get('/:id/students', (req: Request, res: Response) => {
  const roster = rosters.find((r) => r.id === req.params.id);
  if (!roster) {
    return res.status(404).json({ error: 'Not found', message: 'Roster not found' });
  }

  const rosterStudents = students.filter((s) => roster.studentIds.includes(s.id));
  res.json({ data: rosterStudents });
});

// POST create roster
router.post('/', (req: Request, res: Response) => {
  const newRoster: Roster = {
    id: `roster-${Date.now()}`,
    studentIds: [],
    ...req.body,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  rosters.push(newRoster);
  res.status(201).json({ data: newRoster });
});

// PUT update roster
router.put('/:id', (req: Request, res: Response) => {
  const index = rosters.findIndex((r) => r.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Not found', message: 'Roster not found' });
  }
  rosters[index] = {
    ...rosters[index],
    ...req.body,
    id: rosters[index].id,
    createdAt: rosters[index].createdAt,
    updatedAt: new Date().toISOString(),
  };
  res.json({ data: rosters[index] });
});

// POST add students to roster
router.post('/:id/students', (req: Request, res: Response) => {
  const roster = rosters.find((r) => r.id === req.params.id);
  if (!roster) {
    return res.status(404).json({ error: 'Not found', message: 'Roster not found' });
  }

  const { studentIds } = req.body;
  if (!Array.isArray(studentIds)) {
    return res.status(400).json({ error: 'Bad request', message: 'studentIds must be an array' });
  }

  const newStudentIds = studentIds.filter((id: string) => !roster.studentIds.includes(id));
  roster.studentIds.push(...newStudentIds);
  roster.updatedAt = new Date().toISOString();

  res.json({ data: roster });
});

// DELETE remove student from roster
router.delete('/:id/students/:studentId', (req: Request, res: Response) => {
  const roster = rosters.find((r) => r.id === req.params.id);
  if (!roster) {
    return res.status(404).json({ error: 'Not found', message: 'Roster not found' });
  }

  roster.studentIds = roster.studentIds.filter((id) => id !== req.params.studentId);
  roster.updatedAt = new Date().toISOString();

  res.json({ data: roster });
});

// DELETE roster
router.delete('/:id', (req: Request, res: Response) => {
  const index = rosters.findIndex((r) => r.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Not found', message: 'Roster not found' });
  }
  const deleted = rosters.splice(index, 1)[0];
  res.json({ data: deleted, message: 'Roster deleted successfully' });
});

export { router as rostersRouter };
