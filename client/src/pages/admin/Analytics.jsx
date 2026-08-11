import { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import adminService from '../../services/adminService';
import PageHeader from '../../components/common/PageHeader.jsx';
import Card from '../../components/common/Card.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { SkeletonCard } from '../../components/common/Skeleton.jsx';
import { notifyError } from '../../utils/toast';
import { getErrorMessage } from '../../services/api';

const RISK_COLORS = { low: '#10b981', medium: '#f59e0b', high: '#ef4444' };

export default function AdminAnalytics() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService
      .getAnalytics()
      .then((res) => setAnalytics(res.data))
      .catch((err) => notifyError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <SkeletonCard />;
  if (!analytics) return <EmptyState title="No analytics available" />;

  const riskData = Object.entries(analytics.riskCounts).map(([level, value]) => ({ level, value })).filter((d) => d.value > 0);

  return (
    <div className="space-y-6">
      <PageHeader title="Analytics" subtitle="Deeper platform-wide analytics and trends." />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Risk Levels">
          {riskData.length === 0 ? (
            <EmptyState title="No risk data yet" />
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={riskData} dataKey="value" nameKey="level" innerRadius={60} outerRadius={100} paddingAngle={3}>
                  {riskData.map((d) => <Cell key={d.level} fill={RISK_COLORS[d.level]} />)}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </Card>

        <Card title="Course Enrollment by Category">
          {analytics.coursesByCategory.length === 0 ? (
            <EmptyState title="No course data yet" />
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={analytics.coursesByCategory} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-800" />
                <XAxis type="number" tick={{ fontSize: 12 }} allowDecimals={false} />
                <YAxis type="category" dataKey="category" tick={{ fontSize: 12 }} width={110} />
                <Tooltip />
                <Bar dataKey="count" fill="#3b64f5" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>
      </div>
    </div>
  );
}
