import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import facultyService from '../../services/facultyService';
import PageHeader from '../../components/common/PageHeader.jsx';
import Card from '../../components/common/Card.jsx';
import CourseSelect from '../../components/common/CourseSelect.jsx';
import Badge from '../../components/common/Badge.jsx';
import Modal from '../../components/common/Modal.jsx';
import Input from '../../components/common/Input.jsx';
import Select from '../../components/common/Select.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { SkeletonTable } from '../../components/common/Skeleton.jsx';
import { formatDate } from '../../utils/formatters';
import { notifyError, notifySuccess } from '../../utils/toast';
import { getErrorMessage } from '../../services/api';

const STATUS_VARIANT = { present: 'success', absent: 'danger', late: 'warning', excused: 'info' };
const STATUS_OPTIONS = ['present', 'absent', 'late', 'excused'].map((s) => ({ value: s, label: s }));

export default function AttendanceReports() {
  const [courseId, setCourseId] = useState('');
  const [records, setRecords] = useState([]);
  const [roster, setRoster] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ student: '', date: '', status: 'present' });
  const [saving, setSaving] = useState(false);

  const load = () => {
    if (!courseId) return;
    setLoading(true);
    Promise.all([facultyService.getAttendanceReports(courseId), facultyService.getStudentPerformance(courseId)])
      .then(([attRes, rosterRes]) => {
        setRecords(attRes.data.records);
        setRoster(rosterRes.data.roster);
      })
      .catch((err) => notifyError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(load, [courseId]);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.student || !form.date) return;
    setSaving(true);
    try {
      await facultyService.markAttendance({ ...form, course: courseId });
      notifySuccess('Attendance recorded.');
      setModalOpen(false);
      setForm({ student: '', date: '', status: 'present' });
      load();
    } catch (err) {
      notifyError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Attendance Reports"
        subtitle="Review and record attendance for your courses."
        actions={
          <div className="flex gap-2">
            <CourseSelect value={courseId} onChange={setCourseId} />
            <button className="btn-primary" onClick={() => setModalOpen(true)} disabled={!courseId}>
              <Plus size={16} /> Mark Attendance
            </button>
          </div>
        }
      />

      <Card>
        {loading ? (
          <SkeletonTable rows={6} />
        ) : records.length === 0 ? (
          <EmptyState title="No attendance records yet" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-slate-400 border-b border-slate-100 dark:border-slate-800">
                  <th className="py-2 font-medium">Student</th>
                  <th className="py-2 font-medium">Date</th>
                  <th className="py-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {records.map((r) => (
                  <tr key={r._id}>
                    <td className="py-3 text-slate-800 dark:text-slate-100 font-medium">{r.student?.user?.name}</td>
                    <td className="py-3 text-slate-500">{formatDate(r.date)}</td>
                    <td className="py-3"><Badge variant={STATUS_VARIANT[r.status]}>{r.status}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Mark Attendance">
        <form onSubmit={submit} className="space-y-4">
          <Select
            label="Student"
            value={form.student}
            onChange={(e) => setForm((f) => ({ ...f, student: e.target.value }))}
            options={roster.map((r) => ({ value: r.student.id, label: r.student.name }))}
            placeholder="Select a student"
          />
          <Input label="Date" type="date" value={form.date} onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} />
          <Select label="Status" value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))} options={STATUS_OPTIONS} />
          <button type="submit" className="btn-primary w-full" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
        </form>
      </Modal>
    </div>
  );
}
