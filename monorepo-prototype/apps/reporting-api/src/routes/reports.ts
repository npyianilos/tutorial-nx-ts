import { Router } from 'express';

export const reportsRouter = Router();

// Get assignment report
reportsRouter.get('/assignments/:id', (req, res) => {
  res.json({
    data: {
      assignmentId: req.params.id,
      title: 'Math Quiz Week 1',
      totalStudents: 25,
      submitted: 23,
      averageScore: 85.5,
      highScore: 100,
      lowScore: 60,
      students: [
        { studentId: 'user-3', name: 'John Student', score: 100, percentage: 100, status: 'graded' },
      ],
    },
  });
});

// Get student grades
reportsRouter.get('/students/:id/grades', (req, res) => {
  res.json({
    data: {
      studentId: req.params.id,
      submissions: [
        { assignmentId: 'assign-1', title: 'Math Quiz Week 1', score: 15, maxScore: 15, percentage: 100, gradedAt: '2024-01-17T09:00:00Z' },
      ],
      averageGrade: 100,
      totalAssignments: 1,
      completedAssignments: 1,
    },
  });
});

// Get class overview
reportsRouter.get('/class/:rosterId', (req, res) => {
  res.json({
    data: {
      rosterId: req.params.rosterId,
      averageGrade: 85.5,
      assignmentCompletion: 92,
      topPerformers: ['John Student', 'Jane Doe'],
      needsAttention: [],
    },
  });
});
