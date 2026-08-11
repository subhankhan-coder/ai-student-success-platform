import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import advisorService from '../../services/advisorService';
import PageHeader from '../../components/common/PageHeader.jsx';
import Card from '../../components/common/Card.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { SkeletonCard } from '../../components/common/Skeleton.jsx';
import { notifyError } from '../../utils/toast';
import { getErrorMessage } from '../../services/api';

export default function PerformanceAnalytics() {
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    advisorService
      .getPerformanceAnalytics()
      .then((res) => setChartData(res.data.chartData))
      .catch((err) => notifyError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <SkeletonCard />;

  return (
    <div className="space-y-6">
      <PageHeader title="Performance Analytics" subtitle="Average course progress across your student caseload." />
      <Card>
        {chartData.length === 0 ? (
          <EmptyState title="No performance data yet" />
        ) : (
          <ResponsiveContainer width="100%" height={340}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-800" />
              <XAxis dataKey="course" tick={{ fontSize: 12 }} angle={-15} textAnchor="end" height={60} />
              <YAxis tick={{ fontSize: 12 }} domain={[0, 100]} />
              <Tooltip />
              <Bar dataKey="avgProgress" fill="#3b64f5" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </Card>
    </div>
  );
}
