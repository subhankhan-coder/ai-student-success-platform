import { useEffect, useState } from 'react';
import { Users, GraduationCap, UserCog, BookOpen } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import adminService from '../../services/adminService';
import PageHeader from '../../components/common/PageHeader.jsx';
import StatCard from '../../components/common/StatCard.jsx';
import Card from '../../components/common/Card.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { SkeletonGrid } from '../../components/common/Skeleton.jsx';
import { notifyError } from '../../utils/toast';
import { getErrorMessage } from '../../services/api';
import useAuth from '../../hooks/useAuth.js';

const RISK_COLORS = { low: '#10b981', medium: '#f59e0b', high: '#ef4444' };

export default function AdminDashboard() {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService
      .getAnalytics()
      .then((res) => setAnalytics(res.data))
      .catch((err) => notifyError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <SkeletonGrid count={4} />;
  if (!analytics) return <EmptyState title="Unable to load analytics" />;

  const riskData = Object.entries(analytics.riskCounts).map(([level, value]) => ({ level, value })).filter((d) => d.value > 0);

  return (
    <div className="space-y-6">
      <PageHeader title={`Welcome, ${user?.name?.split(' ')[0]}`} subtitle="Platform-wide overview." />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Total Students" value={analytics.totals.totalStudents} accent="primary" />
        <StatCard icon={GraduationCap} label="Total Faculty" value={analytics.totals.totalFaculty} accent="emerald" />
        <StatCard icon={UserCog} label="Total Advisors" value={analytics.totals.totalAdvisors} accent="amber" />
        <StatCard icon={BookOpen} label="Active Courses" value={analytics.totals.totalCourses} accent="primary" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card title="Institution-wide Risk Levels">
          {riskData.length === 0 ? (
            <EmptyState title="No risk data yet" />
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={riskData} dataKey="value" nameKey="level" innerRadius={50} outerRadius={80} paddingAngle={3}>
                  {riskData.map((d) => <Cell key={d.level} fill={RISK_COLORS[d.level]} />)}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </Card>

        <Card title="Courses by Category" className="lg:col-span-2">
          {analytics.coursesByCategory.length === 0 ? (
            <EmptyState title="No course data yet" />
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={analytics.coursesByCategory}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-800" />
                <XAxis dataKey="category" tick={{ fontSize: 11 }} angle={-15} textAnchor="end" height={60} />
                <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="enrolled" fill="#3b64f5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>
      </div>
    </div>
  );
}
