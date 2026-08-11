import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, CalendarCheck, TrendingUp, Award, ArrowRight } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import studentService from '../../services/studentService';
import PageHeader from '../../components/common/PageHeader.jsx';
import StatCard from '../../components/common/StatCard.jsx';
import Card from '../../components/common/Card.jsx';
import RiskBadge from '../../components/common/RiskBadge.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { SkeletonGrid, SkeletonCard } from '../../components/common/Skeleton.jsx';
import { formatDate } from '../../utils/formatters';
import { notifyError } from '../../utils/toast';
import { getErrorMessage } from '../../services/api';
import useAuth from '../../hooks/useAuth.js';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    studentService
      .getDashboard()
      .then((res) => setData(res.data))
      .catch((err) => notifyError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <SkeletonGrid count={4} />
        <SkeletonCard />
      </div>
    );
  }

  if (!data) return <EmptyState title="Unable to load dashboard" />;

  const chartData = data.performances.map((p) => ({ name: p.course?.code || p.course?.title, progress: p.progressPercent }));

  return (
    <div className="space-y-6">
      <PageHeader title={`Welcome back, ${user?.name?.split(' ')[0]}`} subtitle="Here's how your academic journey is going." />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={BookOpen} label="Enrolled Courses" value={data.stats.enrolledCourses} accent="primary" />
        <StatCard icon={CalendarCheck} label="Attendance Rate" value={`${data.stats.attendanceRate}%`} accent="emerald" />
        <StatCard icon={TrendingUp} label="Avg. Progress" value={`${data.stats.avgProgress}%`} accent="amber" />
        <StatCard icon={Award} label="Certificates Earned" value={data.stats.certificates} accent="primary" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card title="Course Progress" className="lg:col-span-2" subtitle="Overall progress across enrolled courses">
          {chartData.length === 0 ? (
            <EmptyState title="No performance data yet" message="Enroll in a course to start tracking progress." />
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="progressFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b64f5" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#3b64f5" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-800" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} domain={[0, 100]} />
                <Tooltip />
                <Area type="monotone" dataKey="progress" stroke="#3b64f5" fill="url(#progressFill)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </Card>

        <Card title="Your Risk Status" subtitle="AI-generated academic risk">
          <div className="flex flex-col items-center justify-center py-4">
            <RiskBadge level={data.stats.riskLevel} />
            <p className="text-3xl font-bold mt-3 text-slate-900 dark:text-slate-100">{data.stats.riskScore}</p>
            <p className="text-xs text-slate-400">risk score / 100</p>
          </div>
          <Link to="/student/performance" className="btn-outline w-full mt-2 justify-center text-sm">
            View performance details <ArrowRight size={14} />
          </Link>
        </Card>
      </div>

      <Card title="Upcoming Assignments" actions={<Link to="/student/assignments" className="text-sm text-primary-600 hover:underline">View all</Link>}>
        {data.upcomingAssignments.length === 0 ? (
          <EmptyState title="No upcoming assignments" message="You're all caught up!" />
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {data.upcomingAssignments.map((a) => (
              <div key={a.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{a.title}</p>
                  <p className="text-xs text-slate-400">{a.course?.title}</p>
                </div>
                <span className="text-xs text-slate-500 dark:text-slate-400">Due {formatDate(a.dueDate)}</span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
