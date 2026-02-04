import { Router, Request, Response } from 'express';

const router = Router();

const DELIVERY_API = 'http://localhost:4003/v1';
const ONBOARD_API = 'http://localhost:4001/v1';

// Helper to fetch from other APIs
async function fetchApi(url: string) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Failed to fetch ${url}`);
  const result = await response.json();
  return result.data;
}

// GET /v1/reports/summary - Get overall reports summary
router.get('/summary', async (req: Request, res: Response) => {
  try {
    const assignments = await fetchApi(`${DELIVERY_API}/assignments`);

    const stats = await Promise.all(
      assignments.map(async (assignment: any) => {
        try {
          const submissions = await fetchApi(
            `${DELIVERY_API}/assignments/${assignment.id}/submissions`
          );
          const graded = submissions.filter((s: any) => s.status === 'graded');
          const avgScore =
            graded.length > 0
              ? graded.reduce((sum: number, s: any) => sum + (s.percentage || 0), 0) / graded.length
              : 0;

          return {
            assignmentId: assignment.id,
            title: assignment.title,
            status: assignment.status,
            submissionCount: submissions.length,
            gradedCount: graded.length,
            averageScore: avgScore,
          };
        } catch {
          return {
            assignmentId: assignment.id,
            title: assignment.title,
            status: assignment.status,
            submissionCount: 0,
            gradedCount: 0,
            averageScore: 0,
          };
        }
      })
    );

    const totalSubmissions = stats.reduce((sum: number, s: any) => sum + s.submissionCount, 0);
    const totalGraded = stats.reduce((sum: number, s: any) => sum + s.gradedCount, 0);
    const withScores = stats.filter((s: any) => s.averageScore > 0);
    const avgScore =
      withScores.length > 0
        ? withScores.reduce((sum: number, s: any) => sum + s.averageScore, 0) / withScores.length
        : 0;

    res.json({
      data: {
        totalAssignments: assignments.length,
        activeAssignments: assignments.filter((a: any) => a.status === 'active').length,
        totalSubmissions,
        gradedSubmissions: totalGraded,
        averageScore: avgScore,
        assignmentStats: stats,
      },
    });
  } catch (error) {
    console.error('Error fetching summary:', error);
    res.status(500).json({ message: 'Failed to fetch summary' });
  }
});

// GET /v1/reports/assignments/:id - Get detailed assignment report
router.get('/assignments/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const [assignments, submissions] = await Promise.all([
      fetchApi(`${DELIVERY_API}/assignments`),
      fetchApi(`${DELIVERY_API}/assignments/${id}/submissions`),
    ]);

    const assignment = assignments.find((a: any) => a.id === id);
    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    const graded = submissions.filter((s: any) => s.status === 'graded');
    const scores = graded.map((s: any) => s.percentage || 0).filter((s: number) => s > 0);

    // Score distribution
    const distribution: Record<string, number> = { A: 0, B: 0, C: 0, D: 0, F: 0 };
    scores.forEach((score: number) => {
      if (score >= 90) distribution.A++;
      else if (score >= 80) distribution.B++;
      else if (score >= 70) distribution.C++;
      else if (score >= 60) distribution.D++;
      else distribution.F++;
    });

    res.json({
      data: {
        assignment,
        submissions,
        stats: {
          totalStudents: submissions.length,
          submitted: submissions.filter((s: any) => s.status !== 'not-started').length,
          graded: graded.length,
          averageScore: scores.length > 0 ? scores.reduce((a: number, b: number) => a + b, 0) / scores.length : 0,
          highestScore: scores.length > 0 ? Math.max(...scores) : 0,
          lowestScore: scores.length > 0 ? Math.min(...scores) : 0,
          scoreDistribution: distribution,
        },
      },
    });
  } catch (error) {
    console.error('Error fetching assignment report:', error);
    res.status(500).json({ message: 'Failed to fetch assignment report' });
  }
});

// GET /v1/reports/students/:id - Get student report
router.get('/students/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const [students, assignments] = await Promise.all([
      fetchApi(`${ONBOARD_API}/students`),
      fetchApi(`${DELIVERY_API}/assignments`),
    ]);

    const student = students.find((s: any) => s.id === id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const grades = await Promise.all(
      assignments.map(async (assignment: any) => {
        try {
          const submissions = await fetchApi(
            `${DELIVERY_API}/assignments/${assignment.id}/submissions`
          );
          const submission = submissions.find((s: any) => s.studentId === id);

          return {
            assignmentId: assignment.id,
            assignmentTitle: assignment.title,
            status: submission?.status || 'not-started',
            score: submission?.score,
            maxScore: submission?.maxScore,
            percentage: submission?.percentage,
            submittedAt: submission?.submittedAt,
          };
        } catch {
          return {
            assignmentId: assignment.id,
            assignmentTitle: assignment.title,
            status: 'not-started',
          };
        }
      })
    );

    const completed = grades.filter((g: any) => g.status === 'graded' && g.percentage !== undefined);
    const scores = completed.map((g: any) => g.percentage);

    res.json({
      data: {
        student,
        grades,
        stats: {
          totalAssignments: grades.length,
          completed: completed.length,
          averageGrade: scores.length > 0 ? scores.reduce((a: number, b: number) => a + b, 0) / scores.length : 0,
          highestGrade: scores.length > 0 ? Math.max(...scores) : 0,
          lowestGrade: scores.length > 0 ? Math.min(...scores) : 0,
        },
      },
    });
  } catch (error) {
    console.error('Error fetching student report:', error);
    res.status(500).json({ message: 'Failed to fetch student report' });
  }
});

// GET /v1/reports/students/:id/grades - Get student grades
router.get('/students/:id/grades', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const assignments = await fetchApi(`${DELIVERY_API}/assignments`);

    const grades = await Promise.all(
      assignments.map(async (assignment: any) => {
        try {
          const submissions = await fetchApi(
            `${DELIVERY_API}/assignments/${assignment.id}/submissions`
          );
          const submission = submissions.find((s: any) => s.studentId === id);

          return {
            assignmentId: assignment.id,
            assignmentTitle: assignment.title,
            status: submission?.status || 'not-started',
            score: submission?.score,
            maxScore: submission?.maxScore,
            percentage: submission?.percentage,
            submittedAt: submission?.submittedAt,
          };
        } catch {
          return {
            assignmentId: assignment.id,
            assignmentTitle: assignment.title,
            status: 'not-started',
          };
        }
      })
    );

    res.json({ data: grades });
  } catch (error) {
    console.error('Error fetching student grades:', error);
    res.status(500).json({ message: 'Failed to fetch student grades' });
  }
});

export { router as reportsRouter };
