import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AssignmentList } from './pages/AssignmentList';
import { AssignmentForm } from './pages/AssignmentForm';
import { AssignmentReport } from './pages/AssignmentReport';
import { StudentAssignmentList } from './pages/StudentAssignmentList';
import { TakeAssessment } from './pages/TakeAssessment';
import { ReportsDashboard } from './pages/ReportsDashboard';
import { MyGrades } from './pages/MyGrades';
import './index.css';

export default function App() {
  return (
    <Routes>
      <Route path="assignments" element={<AssignmentList />} />
      <Route path="assignments/new" element={<AssignmentForm />} />
      <Route path="assignments/:id/edit" element={<AssignmentForm />} />
      <Route path="assignments/:id/report" element={<AssignmentReport />} />
      <Route path="my-assignments" element={<StudentAssignmentList />} />
      <Route path="take/:assignmentId" element={<TakeAssessment />} />
      <Route path="reports" element={<ReportsDashboard />} />
      <Route path="my-grades" element={<MyGrades />} />
      <Route path="*" element={<Navigate to="assignments" replace />} />
    </Routes>
  );
}
