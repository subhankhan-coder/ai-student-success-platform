import { useEffect, useState } from 'react';
import { PenSquare } from 'lucide-react';
import facultyService from '../../services/facultyService';
import PageHeader from '../../components/common/PageHeader.jsx';
import Card from '../../components/common/Card.jsx';
import CourseSelect from '../../components/common/CourseSelect.jsx';
import Badge from '../../components/common/Badge.jsx';
import Modal from '../../components/common/Modal.jsx';
import Input from '../../components/common/Input.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { SkeletonCard } from '../../components/common/Skeleton.jsx';
import { formatDate } from '../../utils/formatters';
import { notifyError, notifySuccess } from '../../utils/toast';
import { getErrorMessage } from '../../services/api';

const STATUS_VARIANT = { pending: 'neutral', submitted: 'info', late: 'warning', graded: 'success', missing: 'danger' };

export default function AssignmentReports() {
  const [courseId, setCourseId] = useState('');
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [gradeTarget, setGradeTarget] = useState(null);
  const [gradeForm, setGradeForm] = useState({ score: '', feedback: '' });
  const [saving, setSaving] = useState(false);

  const load = () => {
    if (!courseId) return;
    setLoading(true);
    facultyService
      .getAssignmentReports(courseId)
      .then((res) => setAssignments(res.data.assignments))
      .catch((err) => notifyError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(load, [courseId]);

  const openGrade = (assignment, submission) => {
    setGradeTarget({ assignmentId: assignment._id, studentId: submission.student._id, studentName: submission.student.user?.name });
    setGradeForm({ score: submission.score ?? '', feedback: submission.feedback || '' });
  };

  const submitGrade = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await facultyService.gradeAssignment(gradeTarget.assignmentId, { studentId: gradeTarget.studentId, score: Number(gradeForm.score), feedback: gradeForm.feedback });
      notifySuccess('Submission graded.');
      setGradeTarget(null);
      load();
    } catch (err) {
      notifyError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Assignment Reports" subtitle="Review submissions and grade student work." actions={<CourseSelect value={courseId} onChange={setCourseId} />} />

      {loading ? (
        <SkeletonCard />
      ) : assignments.length === 0 ? (
        <Card><EmptyState title="No assignments found" /></Card>
      ) : (
        <div className="space-y-4">
          {assignments.map((a) => (
            <Card key={a._id} title={a.title} subtitle={`Due ${formatDate(a.dueDate)} • Max score ${a.maxScore}`}>
              {a.submissions.length === 0 ? (
                <EmptyState title="No submissions yet" />
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {a.submissions.map((s) => (
                    <div key={s.student?._id} className="flex items-center justify-between py-2.5">
                      <div>
                        <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{s.student?.user?.name}</p>
                        <p className="text-xs text-slate-400">{s.score !== undefined && s.score !== null ? `${s.score}/${a.maxScore}` : 'Not graded'}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge variant={STATUS_VARIANT[s.status]}>{s.status}</Badge>
                        <button onClick={() => openGrade(a, s)} className="text-primary-600 text-sm hover:underline flex items-center gap-1">
                          <PenSquare size={14} /> Grade
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      <Modal open={!!gradeTarget} onClose={() => setGradeTarget(null)} title={`Grade ${gradeTarget?.studentName || ''}`}>
        <form onSubmit={submitGrade} className="space-y-4">
          <Input label="Score" type="number" value={gradeForm.score} onChange={(e) => setGradeForm((f) => ({ ...f, score: e.target.value }))} />
          <div>
            <label className="label">Feedback</label>
            <textarea className="input" rows={3} value={gradeForm.feedback} onChange={(e) => setGradeForm((f) => ({ ...f, feedback: e.target.value }))} />
          </div>
          <button type="submit" className="btn-primary w-full" disabled={saving}>{saving ? 'Saving…' : 'Submit Grade'}</button>
        </form>
      </Modal>
    </div>
  );
}
