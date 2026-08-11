import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, ShieldAlert, CalendarClock, TrendingUp } from 'lucide-react';
import advisorService from '../../services/advisorService';
import PageHeader from '../../components/common/PageHeader.jsx';
import StatCard from '../../components/common/StatCard.jsx';
import Card from '../../components/common/Card.jsx';
import RiskBadge from '../../components/common/RiskBadge.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { SkeletonGrid } from '../../components/common/Skeleton.jsx';
import { initials } from '../../utils/formatters';
import { notifyError } from '../../utils/toast';
import { getErrorMessage } from '../../services/api';
import useAuth from '../../hooks/useAuth.js';

export default function AdvisorDashboard() {
  const { user } = useAuth();
  const [students, setStudents] = useState([]);
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([advisorService.getStudents({ limit: 100 }), advisorService.getMeetings()])
      .then(([sRes, mRes]) => {
        setStudents(sRes.data.students);
        setMeetings(mRes.data.meetings);
      })
      .catch((err) => notifyError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <SkeletonGrid count={4} />;

  const riskCounts = { low: 0, medium: 0, high: 0 };
  students.forEach((s) => { if (s.risk) riskCounts[s.risk.riskLevel] += 1; });
  const highRisk = students.filter((s) => s.risk?.riskLevel === 'high').slice(0, 5);
  const upcomingMeetings = meetings.filter((m) => m.status === 'scheduled').slice(0, 5);

  return (
    <div className="space-y-6">
      <PageHeader title={`Welcome, ${user?.name?.split(' ')[0]}`} subtitle="Here's an overview of your student caseload." />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Total Students" value={students.length} accent="primary" />
        <StatCard icon={ShieldAlert} label="High Risk" value={riskCounts.high} accent="red" />
        <StatCard icon={TrendingUp} label="Medium Risk" value={riskCounts.medium} accent="amber" />
        <StatCard icon={CalendarClock} label="Upcoming Meetings" value={upcomingMeetings.length} accent="emerald" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Students Needing Attention" actions={<Link to="/advisor/risk" className="text-sm text-primary-600 hover:underline">View all</Link>}>
          {highRisk.length === 0 ? (
            <EmptyState title="No high-risk students right now" />
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {highRisk.map((s) => (
                <Link key={s._id} to={`/advisor/students/${s._id}`} className="flex items-center justify-between py-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 -mx-2 px-2 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-full bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 flex items-center justify-center text-xs font-semibold">
                      {initials(s.user?.name)}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{s.user?.name}</p>
                      <p className="text-xs text-slate-400">{s.studentId}</p>
                    </div>
                  </div>
                  <RiskBadge level={s.risk?.riskLevel} />
                </Link>
              ))}
            </div>
          )}
        </Card>

        <Card title="Upcoming Meetings" actions={<Link to="/advisor/meetings" className="text-sm text-primary-600 hover:underline">View all</Link>}>
          {upcomingMeetings.length === 0 ? (
            <EmptyState title="No meetings scheduled" />
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {upcomingMeetings.map((m) => (
                <div key={m._id} className="py-3">
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{m.subject}</p>
                  <p className="text-xs text-slate-400">{m.student?.user?.name} &middot; {new Date(m.scheduledAt).toLocaleString()}</p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
