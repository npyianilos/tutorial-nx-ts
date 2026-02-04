import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ReportsDashboard } from './pages/ReportsDashboard';
import { AssignmentReport } from './pages/AssignmentReport';
import { MyGrades } from './pages/MyGrades';
import { StudentReport } from './pages/StudentReport';
import './index.css';

export default function App() {
  return (
    <Routes>
      <Route path="dashboard" element={<ReportsDashboard />} />
      <Route path="assignments/:id" element={<AssignmentReport />} />
      <Route path="students/:id" element={<StudentReport />} />
      <Route path="my-grades" element={<MyGrades />} />
      <Route path="*" element={<Navigate to="dashboard" replace />} />
    </Routes>
  );
}
