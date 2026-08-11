import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';
import facultyService from '../../services/facultyService';
import PageHeader from '../../components/common/PageHeader.jsx';
import Card from '../../components/common/Card.jsx';
import CourseSelect from '../../components/common/CourseSelect.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { SkeletonCard } from '../../components/common/Skeleton.jsx';
import { notifyError } from '../../utils/toast';
import { getErrorMessage } from '../../services/api';

const COLORS = ['#10b981', '#3b64f5', '#f59e0b', '#f97316', '#ef4444'];

export default function GradeAnalytics() {
  const [courseId, setCourseId] = useState('');
  const [distribution, setDistribution] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!courseId) return;
    setLoading(true);
    facultyService
      .getGradeAnalytics(courseId)
      .then((res) => setDistribution(res.data.distribution))
      .catch((err) => notifyError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [courseId]);

  return (
    <div className="space-y-6">
      <PageHeader title="Grade Analytics" subtitle="Grade distribution for the selected course." actions={<CourseSelect value={courseId} onChange={setCourseId} />} />

      <Card>
        {loading ? (
          <SkeletonCard />
        ) : distribution.every((d) => d.count === 0) ? (
          <EmptyState title="No grade data yet" />
        ) : (
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={distribution}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-800" />
              <XAxis dataKey="grade" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                {distribution.map((d, i) => <Cell key={d.grade} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </Card>
    </div>
  );
}
