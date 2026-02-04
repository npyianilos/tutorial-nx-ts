import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { api, Assignment, Assessment, Roster, SubmissionWithStudent } from '../api/client';

export function AssignmentForm() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const isEditing = Boolean(id);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [rosters, setRosters] = useState<Roster[]>([]);
  const [submissions, setSubmissions] = useState<SubmissionWithStudent[]>([]);

  const [formData, setFormData] = useState({
    assessmentId: searchParams.get('assessmentId') || '',
    rosterId: '',
    title: '',
    instructions: '',
    startDate: new Date().toISOString().slice(0, 16),
    endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16),
  });

  const [assignment, setAssignment] = useState<Assignment | null>(null);

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    try {
      const [assessmentsData, rostersData] = await Promise.all([
        api.getAssessments(),
        api.getRosters(),
      ]);
      setAssessments(assessmentsData);
      setRosters(rostersData);

      if (isEditing && id) {
        const assignmentData = await api.getAssignment(id);
        setAssignment(assignmentData);
        setFormData({
          assessmentId: assignmentData.assessmentId,
          rosterId: assignmentData.rosterId,
          title: assignmentData.title,
          instructions: assignmentData.instructions || '',
          startDate: assignmentData.startDate.slice(0, 16),
          endDate: assignmentData.endDate.slice(0, 16),
        });

        const submissionsData = await api.getAssignmentSubmissions(id);
        setSubmissions(submissionsData);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      await api.createAssignment({
        ...formData,
        startDate: new Date(formData.startDate).toISOString(),
        endDate: new Date(formData.endDate).toISOString(),
        createdBy: 'user-2',
      });
      navigate('/delivery/assignments');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create assignment');
      setSaving(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const updated = { ...prev, [name]: value };

      // Auto-generate title when assessment or roster changes
      if (name === 'assessmentId' || name === 'rosterId') {
        const assessment = assessments.find((a) => a.id === (name === 'assessmentId' ? value : prev.assessmentId));
        const roster = rosters.find((r) => r.id === (name === 'rosterId' ? value : prev.rosterId));
        if (assessment && roster) {
          updated.title = `${assessment.title} - ${roster.name}`;
        }
      }

      return updated;
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // View mode for existing assignments
  if (isEditing && assignment) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{assignment.title}</h1>
          <p className="text-gray-600 mt-1">{assignment.instructions || 'No instructions provided'}</p>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <p className="text-sm text-gray-500">Status</p>
            <p className="text-lg font-medium capitalize">{assignment.status}</p>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <p className="text-sm text-gray-500">Start Date</p>
            <p className="text-lg font-medium">
              {new Date(assignment.startDate).toLocaleDateString()}
            </p>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <p className="text-sm text-gray-500">End Date</p>
            <p className="text-lg font-medium">
              {new Date(assignment.endDate).toLocaleDateString()}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Submissions</h2>
          {submissions.length === 0 ? (
            <p className="text-gray-500">No submissions yet.</p>
          ) : (
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                    Student
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                    Status
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                    Score
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                    Submitted
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {submissions.map((sub) => (
                  <tr key={sub.id}>
                    <td className="px-4 py-3 text-sm">
                      {sub.student
                        ? `${sub.student.firstName} ${sub.student.lastName}`
                        : 'Unknown Student'}
                    </td>
                    <td className="px-4 py-3 text-sm capitalize">{sub.status}</td>
                    <td className="px-4 py-3 text-sm">
                      {sub.status === 'graded'
                        ? `${sub.score}/${sub.maxScore} (${sub.percentage}%)`
                        : '-'}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {sub.submittedAt
                        ? new Date(sub.submittedAt).toLocaleString()
                        : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <button
          onClick={() => navigate('/delivery/assignments')}
          className="px-4 py-2 text-gray-700 font-medium rounded-lg hover:bg-gray-100 transition-colors"
        >
          Back to Assignments
        </button>
      </div>
    );
  }

  // Create mode
  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Create Assignment</h1>
        <p className="text-gray-600 mt-1">Assign an assessment to a class roster</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Assessment</label>
          <select
            name="assessmentId"
            value={formData.assessmentId}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select an assessment</option>
            {assessments.map((assessment) => (
              <option key={assessment.id} value={assessment.id}>
                {assessment.title} ({assessment.totalPoints} pts)
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Roster</label>
          <select
            name="rosterId"
            value={formData.rosterId}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select a roster</option>
            {rosters.map((roster) => (
              <option key={roster.id} value={roster.id}>
                {roster.name} ({roster.studentIds.length} students)
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Instructions (optional)</label>
          <textarea
            name="instructions"
            value={formData.instructions}
            onChange={handleChange}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
            <input
              type="datetime-local"
              name="startDate"
              value={formData.startDate}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
            <input
              type="datetime-local"
              name="endDate"
              value={formData.endDate}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="flex items-center justify-end space-x-3 pt-4">
          <button
            type="button"
            onClick={() => navigate('/delivery/assignments')}
            className="px-4 py-2 text-gray-700 font-medium rounded-lg hover:bg-gray-100 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {saving ? 'Creating...' : 'Create Assignment'}
          </button>
        </div>
      </form>
    </div>
  );
}
