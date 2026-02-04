import { Routes, Route, Navigate } from 'react-router-dom';
import { SchoolList } from '../pages/SchoolList';
import { SchoolForm } from '../pages/SchoolForm';
import { RosterList } from '../pages/RosterList';
import { RosterForm } from '../pages/RosterForm';

export function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Routes>
        {/* School Routes */}
        <Route path="schools" element={<SchoolList />} />
        <Route path="schools/new" element={<SchoolForm />} />
        <Route path="schools/:id" element={<SchoolForm />} />

        {/* Roster Routes */}
        <Route path="rosters" element={<RosterList />} />
        <Route path="rosters/new" element={<RosterForm />} />
        <Route path="rosters/:id" element={<RosterForm />} />

        {/* Default redirect */}
        <Route index element={<Navigate to="schools" replace />} />
        <Route path="*" element={<Navigate to="schools" replace />} />
      </Routes>
    </div>
  );
}

export default App;
