import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { SchoolList } from './pages/SchoolList';
import { SchoolForm } from './pages/SchoolForm';
import { RosterList } from './pages/RosterList';
import { RosterForm } from './pages/RosterForm';
import './index.css';

export default function App() {
  return (
    <Routes>
      <Route path="schools" element={<SchoolList />} />
      <Route path="schools/new" element={<SchoolForm />} />
      <Route path="schools/:id/edit" element={<SchoolForm />} />
      <Route path="rosters" element={<RosterList />} />
      <Route path="rosters/new" element={<RosterForm />} />
      <Route path="rosters/:id/edit" element={<RosterForm />} />
      <Route path="*" element={<Navigate to="schools" replace />} />
    </Routes>
  );
}
