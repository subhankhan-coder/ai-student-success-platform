import { useEffect, useState } from 'react';
import { CalendarClock } from 'lucide-react';
import advisorService from '../../services/advisorService';
import PageHeader from '../../components/common/PageHeader.jsx';
import Card from '../../components/common/Card.jsx';
import Badge from '../../components/common/Badge.jsx';
import Select from '../../components/common/Select.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { SkeletonTable } from '../../components/common/Skeleton.jsx';
import { formatDateTime } from '../../utils/formatters';
import { notifyError, notifySuccess } from '../../utils/toast';
import { getErrorMessage } from '../../services/api';

const STATUS_VARIANT = { scheduled: 'info', completed: 'success', cancelled: 'danger' };
const STATUS_OPTIONS = ['scheduled', 'completed', 'cancelled'].map((s) => ({ value: s, label: s }));

export default function MeetingScheduler() {
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    advisorService
      .getMeetings()
      .then((res) => setMeetings(res.data.meetings))
      .catch((err) => notifyError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const updateStatus = async (id, status) => {
    try {
      await advisorService.updateMeeting(id, { status });
      setMeetings((prev) => prev.map((m) => (m._id === id ? { ...m, status } : m)));
      notifySuccess('Meeting updated.');
    } catch (err) {
      notifyError(getErrorMessage(err));
    }
  };

  if (loading) return <SkeletonTable rows={6} />;

  return (
    <div className="space-y-6">
      <PageHeader title="Meeting Scheduler" subtitle="Manage advising meetings with your students." />

      <Card>
        {meetings.length === 0 ? (
          <EmptyState icon={CalendarClock} title="No meetings scheduled" message="Schedule a meeting from a student's detail page." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-slate-400 border-b border-slate-100 dark:border-slate-800">
                  <th className="py-2 font-medium">Student</th>
                  <th className="py-2 font-medium">Subject</th>
                  <th className="py-2 font-medium">When</th>
                  <th className="py-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {meetings.map((m) => (
                  <tr key={m._id}>
                    <td className="py-3 text-slate-800 dark:text-slate-100 font-medium">{m.student?.user?.name}</td>
                    <td className="py-3 text-slate-500">{m.subject}</td>
                    <td className="py-3 text-slate-500">{formatDateTime(m.scheduledAt)}</td>
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <Badge variant={STATUS_VARIANT[m.status]}>{m.status}</Badge>
                        <Select value={m.status} onChange={(e) => updateStatus(m._id, e.target.value)} options={STATUS_OPTIONS} className="w-32" />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
