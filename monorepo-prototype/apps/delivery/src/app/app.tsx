import { Route, Routes, Navigate } from 'react-router-dom';
import { AssignmentList } from '../pages/AssignmentList';
import { AssignmentForm } from '../pages/AssignmentForm';
import { StudentAssignmentList } from '../pages/StudentAssignmentList';
import { TakeAssessment } from '../pages/TakeAssessment';

export function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Routes>
        {/* Teacher routes */}
        <Route path="assignments" element={<AssignmentList />} />
        <Route path="assignments/new" element={<AssignmentForm />} />
        <Route path="assignments/:id" element={<AssignmentForm />} />

        {/* Student routes */}
        <Route path="my-assignments" element={<StudentAssignmentList />} />
        <Route path="take/:id" element={<TakeAssessment />} />

        {/* Default redirect */}
        <Route index element={<Navigate to="assignments" replace />} />
        <Route path="*" element={<Navigate to="assignments" replace />} />
      </Routes>
    </div>
  );
}

export default App;
