import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Plus, CalendarPlus } from 'lucide-react';
import advisorService from '../../services/advisorService';
import PageHeader from '../../components/common/PageHeader.jsx';
import Card from '../../components/common/Card.jsx';
import Badge from '../../components/common/Badge.jsx';
import RiskBadge from '../../components/common/RiskBadge.jsx';
import ProgressBar from '../../components/common/ProgressBar.jsx';
import Modal from '../../components/common/Modal.jsx';
import Input from '../../components/common/Input.jsx';
import Select from '../../components/common/Select.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { SkeletonCard } from '../../components/common/Skeleton.jsx';
import { formatDateTime, initials } from '../../utils/formatters';
import { notifyError, notifySuccess } from '../../utils/toast';
import { getErrorMessage } from '../../services/api';

const TAG_OPTIONS = ['general', 'academic', 'behavioral', 'financial', 'follow-up'].map((t) => ({ value: t, label: t }));

export default function StudentDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [noteModal, setNoteModal] = useState(false);
  const [meetingModal, setMeetingModal] = useState(false);
  const [noteForm, setNoteForm] = useState({ note: '', tag: 'general' });
  const [meetingForm, setMeetingForm] = useState({ subject: '', scheduledAt: '', duration: 30 });
  const [saving, setSaving] = useState(false);

  const load = () => {
    advisorService
      .getStudentDetail(id)
      .then((res) => setData(res.data))
      .catch((err) => notifyError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(load, [id]);

  const submitNote = async (e) => {
    e.preventDefault();
    if (!noteForm.note.trim()) return;
    setSaving(true);
    try {
      await advisorService.addNote({ student: id, ...noteForm });
      notifySuccess('Note added.');
      setNoteModal(false);
      setNoteForm({ note: '', tag: 'general' });
      load();
    } catch (err) {
      notifyError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const submitMeeting = async (e) => {
    e.preventDefault();
    if (!meetingForm.subject.trim() || !meetingForm.scheduledAt) return;
    setSaving(true);
    try {
      await advisorService.scheduleMeeting({ student: id, ...meetingForm });
      notifySuccess('Meeting scheduled.');
      setMeetingModal(false);
      setMeetingForm({ subject: '', scheduledAt: '', duration: 30 });
    } catch (err) {
      notifyError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="space-y-4"><SkeletonCard /><SkeletonCard /></div>;
  if (!data) return <EmptyState title="Student not found" />;

  const { student, attendanceRate, performance, risk, notes } = data;

  return (
    <div className="space-y-6">
      <Link to="/advisor/students" className="inline-flex items-center gap-1 text-sm text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
        <ArrowLeft size={14} /> Back to student list
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 rounded-full bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 flex items-center justify-center text-lg font-semibold">
            {initials(student.user?.name)}
          </div>
          <div>
            <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">{student.user?.name}</h1>
            <p className="text-sm text-slate-400">{student.studentId} &middot; {student.program} &middot; Year {student.year}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button className="btn-outline" onClick={() => setNoteModal(true)}><Plus size={16} /> Add Note</button>
          <button className="btn-primary" onClick={() => setMeetingModal(true)}><CalendarPlus size={16} /> Schedule Meeting</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card title="Risk Assessment">
          {risk ? (
            <>
              <RiskBadge level={risk.riskLevel} />
              <p className="text-3xl font-bold mt-3 text-slate-900 dark:text-slate-100">{risk.riskScore}</p>
              <p className="text-xs text-slate-400 mb-3">risk score / 100</p>
              <ul className="text-sm text-slate-600 dark:text-slate-300 space-y-1.5 list-disc list-inside">
                {risk.recommendations?.map((r, i) => <li key={i}>{r}</li>)}
              </ul>
            </>
          ) : (
            <EmptyState title="Not yet assessed" />
          )}
        </Card>

        <Card title="Attendance" className="lg:col-span-1">
          <p className="text-3xl font-bold text-slate-900 dark:text-slate-100">{attendanceRate}%</p>
          <p className="text-xs text-slate-400 mb-2">overall attendance rate</p>
          <ProgressBar value={attendanceRate} />
        </Card>

        <Card title="Enrolled Courses" className="lg:col-span-1">
          <div className="flex flex-wrap gap-1.5">
            {student.enrolledCourses.map((c) => (
              <Badge key={c._id} variant="neutral">{c.title}</Badge>
            ))}
          </div>
        </Card>
      </div>

      <Card title="Performance by Course">
        {performance.length === 0 ? (
          <EmptyState title="No performance data yet" />
        ) : (
          <div className="space-y-4">
            {performance.map((p) => (
              <div key={p._id}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium text-slate-700 dark:text-slate-200">{p.course?.title}</span>
                  <span className="text-slate-400">{p.progressPercent}%</span>
                </div>
                <ProgressBar value={p.progressPercent} />
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card title="Advisor Notes">
        {notes.length === 0 ? (
          <EmptyState title="No notes yet" />
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {notes.map((n) => (
              <div key={n._id} className="py-3">
                <div className="flex items-center gap-2 mb-1">
                  <Badge variant="neutral">{n.tag}</Badge>
                  <span className="text-xs text-slate-400">{formatDateTime(n.createdAt)}</span>
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-300">{n.note}</p>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Modal open={noteModal} onClose={() => setNoteModal(false)} title="Add Advisor Note">
        <form onSubmit={submitNote} className="space-y-4">
          <Select label="Category" value={noteForm.tag} onChange={(e) => setNoteForm((f) => ({ ...f, tag: e.target.value }))} options={TAG_OPTIONS} />
          <div>
            <label className="label">Note</label>
            <textarea className="input" rows={4} value={noteForm.note} onChange={(e) => setNoteForm((f) => ({ ...f, note: e.target.value }))} />
          </div>
          <button type="submit" className="btn-primary w-full" disabled={saving}>{saving ? 'Saving…' : 'Save Note'}</button>
        </form>
      </Modal>

      <Modal open={meetingModal} onClose={() => setMeetingModal(false)} title="Schedule Meeting">
        <form onSubmit={submitMeeting} className="space-y-4">
          <Input label="Subject" value={meetingForm.subject} onChange={(e) => setMeetingForm((f) => ({ ...f, subject: e.target.value }))} placeholder="Academic progress check-in" />
          <Input label="Date & time" type="datetime-local" value={meetingForm.scheduledAt} onChange={(e) => setMeetingForm((f) => ({ ...f, scheduledAt: e.target.value }))} />
          <Input label="Duration (minutes)" type="number" value={meetingForm.duration} onChange={(e) => setMeetingForm((f) => ({ ...f, duration: e.target.value }))} />
          <button type="submit" className="btn-primary w-full" disabled={saving}>{saving ? 'Scheduling…' : 'Schedule Meeting'}</button>
        </form>
      </Modal>
    </div>
  );
}
