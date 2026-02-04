import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { QuestionList } from './pages/QuestionList';
import { QuestionEditor } from './pages/QuestionEditor';
import { AssessmentList } from './pages/AssessmentList';
import { AssessmentBuilder } from './pages/AssessmentBuilder';
import './index.css';

export default function App() {
  return (
    <Routes>
      <Route path="questions" element={<QuestionList />} />
      <Route path="questions/new" element={<QuestionEditor />} />
      <Route path="questions/:id/edit" element={<QuestionEditor />} />
      <Route path="assessments" element={<AssessmentList />} />
      <Route path="assessments/new" element={<AssessmentBuilder />} />
      <Route path="assessments/:id/edit" element={<AssessmentBuilder />} />
      <Route path="*" element={<Navigate to="questions" replace />} />
    </Routes>
  );
}
