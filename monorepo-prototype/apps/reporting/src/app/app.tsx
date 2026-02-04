import { Route, Routes, Navigate } from 'react-router-dom';
import { ReportsDashboard } from '../pages/ReportsDashboard';
import { AssignmentReport } from '../pages/AssignmentReport';
import { MyGrades } from '../pages/MyGrades';
import { StudentReport } from '../pages/StudentReport';

export function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Routes>
        {/* Dashboard for teachers/admins */}
        <Route path="dashboard" element={<ReportsDashboard />} />

        {/* Assignment report - detailed view for a specific assignment */}
        <Route path="assignments/:id" element={<AssignmentReport />} />

        {/* My Grades - for students to view their graded submissions */}
        <Route path="my-grades" element={<MyGrades />} />

        {/* Student Report - detailed view of a student's submission */}
        <Route path="submissions/:id" element={<StudentReport />} />

        {/* Default redirect to dashboard */}
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="*" element={<Navigate to="dashboard" replace />} />
      </Routes>
    </div>
  );
}

export default App;
