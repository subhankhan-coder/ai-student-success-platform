import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw, ShieldAlert } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import advisorService from '../../services/advisorService';
import PageHeader from '../../components/common/PageHeader.jsx';
import Card from '../../components/common/Card.jsx';
import RiskBadge from '../../components/common/RiskBadge.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { SkeletonTable } from '../../components/common/Skeleton.jsx';
import { initials } from '../../utils/formatters';
import { notifyError, notifySuccess } from '../../utils/toast';
import { getErrorMessage } from '../../services/api';

const COLORS = { low: '#10b981', medium: '#f59e0b', high: '#ef4444' };

export default function RiskPredictionPage() {
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [recomputing, setRecomputing] = useState(false);

  const load = () => {
    setLoading(true);
    advisorService
      .getRiskPredictions()
      .then((res) => setPredictions(res.data.predictions))
      .catch((err) => notifyError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const recompute = async () => {
    setRecomputing(true);
    try {
      await advisorService.getRiskPredictions();
      notifySuccess('Risk predictions recomputed.');
      load();
    } catch (err) {
      notifyError(getErrorMessage(err));
    } finally {
      setRecomputing(false);
    }
  };

  const counts = { low: 0, medium: 0, high: 0 };
  predictions.forEach((p) => { counts[p.riskLevel] += 1; });
  const chartData = Object.entries(counts).map(([level, value]) => ({ level, value })).filter((d) => d.value > 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Risk Prediction"
        subtitle="Weighted scoring across attendance, quizzes, assignments, and engagement."
        actions={
          <button className="btn-primary" onClick={recompute} disabled={recomputing}>
            <RefreshCw size={16} className={recomputing ? 'animate-spin' : ''} /> Recompute
          </button>
        }
      />

      {loading ? (
        <SkeletonTable rows={6} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card title="Risk Distribution">
            {chartData.length === 0 ? (
              <EmptyState title="No predictions yet" />
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={chartData} dataKey="value" nameKey="level" innerRadius={50} outerRadius={80} paddingAngle={3}>
                    {chartData.map((d) => <Cell key={d.level} fill={COLORS[d.level]} />)}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </Card>

          <Card title="Students by Risk" className="lg:col-span-2">
            {predictions.length === 0 ? (
              <EmptyState icon={ShieldAlert} title="No predictions available" />
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {[...predictions].sort((a, b) => b.riskScore - a.riskScore).map((p) => (
                  <Link key={p._id} to={`/advisor/students/${p.student.id}`} className="flex items-center justify-between py-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 -mx-2 px-2 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-full bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 flex items-center justify-center text-xs font-semibold">
                        {initials(p.student.name)}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{p.student.name}</p>
                        <p className="text-xs text-slate-400">Score: {p.riskScore}/100</p>
                      </div>
                    </div>
                    <RiskBadge level={p.riskLevel} />
                  </Link>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
