import { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import studentService from '../../services/studentService';
import PageHeader from '../../components/common/PageHeader.jsx';
import Card from '../../components/common/Card.jsx';
import StatCard from '../../components/common/StatCard.jsx';
import Badge from '../../components/common/Badge.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { SkeletonTable } from '../../components/common/Skeleton.jsx';
import { formatDate } from '../../utils/formatters';
import { notifyError } from '../../utils/toast';
import { getErrorMessage } from '../../services/api';
import { CalendarCheck, CalendarX, Clock } from 'lucide-react';

const STATUS_VARIANT = { present: 'success', absent: 'danger', late: 'warning', excused: 'info' };
const COLORS = { present: '#10b981', absent: '#ef4444', late: '#f59e0b', excused: '#3b64f5' };

export default function StudentAttendance() {
  const [records, setRecords] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    studentService
      .getAttendance()
      .then((res) => {
        setRecords(res.data.records);
        setSummary(res.data.summary);
      })
      .catch((err) => notifyError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <SkeletonTable />;

  const pieData = summary ? [
    { name: 'Present', value: summary.present, key: 'present' },
    { name: 'Late', value: summary.late, key: 'late' },
    { name: 'Absent', value: summary.absent, key: 'absent' },
  ].filter((d) => d.value > 0) : [];

  return (
    <div className="space-y-6">
      <PageHeader title="Attendance" subtitle="Your attendance record across all courses." />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard icon={CalendarCheck} label="Overall Rate" value={`${summary?.rate ?? 0}%`} accent="emerald" />
        <StatCard icon={Clock} label="Late Arrivals" value={summary?.late ?? 0} accent="amber" />
        <StatCard icon={CalendarX} label="Absences" value={summary?.absent ?? 0} accent="red" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card title="Breakdown" className="lg:col-span-1">
          {pieData.length === 0 ? (
            <EmptyState title="No attendance yet" />
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={3}>
                  {pieData.map((d) => (
                    <Cell key={d.key} fill={COLORS[d.key]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </Card>

        <Card title="Recent Records" className="lg:col-span-2">
          {records.length === 0 ? (
            <EmptyState title="No records yet" />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-slate-400 border-b border-slate-100 dark:border-slate-800">
                    <th className="py-2 font-medium">Course</th>
                    <th className="py-2 font-medium">Date</th>
                    <th className="py-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {records.slice(0, 20).map((r) => (
                    <tr key={r._id}>
                      <td className="py-2.5 text-slate-700 dark:text-slate-300">{r.course?.title}</td>
                      <td className="py-2.5 text-slate-500">{formatDate(r.date)}</td>
                      <td className="py-2.5">
                        <Badge variant={STATUS_VARIANT[r.status]}>{r.status}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
