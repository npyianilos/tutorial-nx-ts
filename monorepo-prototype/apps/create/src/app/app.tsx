import { Route, Routes, Navigate } from 'react-router-dom';
import { QuestionList } from '../pages/QuestionList';
import { QuestionEditor } from '../pages/QuestionEditor';
import { AssessmentList } from '../pages/AssessmentList';
import { AssessmentBuilder } from '../pages/AssessmentBuilder';

export function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Routes>
        {/* Questions Routes */}
        <Route path="questions" element={<QuestionList />} />
        <Route path="questions/new" element={<QuestionEditor />} />
        <Route path="questions/:id" element={<QuestionEditor />} />

        {/* Assessments Routes */}
        <Route path="assessments" element={<AssessmentList />} />
        <Route path="assessments/new" element={<AssessmentBuilder />} />
        <Route path="assessments/:id" element={<AssessmentBuilder />} />

        {/* Default redirect */}
        <Route index element={<Navigate to="questions" replace />} />
        <Route path="*" element={<Navigate to="questions" replace />} />
      </Routes>
    </div>
  );
}

export default App;
