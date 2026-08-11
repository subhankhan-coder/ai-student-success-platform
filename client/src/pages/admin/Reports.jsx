import { useEffect, useState } from 'react';
import { FileText } from 'lucide-react';
import reportService from '../../services/reportService';
import PageHeader from '../../components/common/PageHeader.jsx';
import Card from '../../components/common/Card.jsx';
import Badge from '../../components/common/Badge.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { SkeletonTable } from '../../components/common/Skeleton.jsx';
import { notifyError } from '../../utils/toast';
import { getErrorMessage } from '../../services/api';

const REPORTS = [
  { key: 'students', label: 'Student Performance', fetcher: reportService.students },
  { key: 'courses', label: 'Course Enrollment', fetcher: reportService.courses },
  { key: 'risk', label: 'Risk Levels', fetcher: reportService.risk },
  { key: 'attendance', label: 'Attendance', fetcher: reportService.attendance },
];

export default function AdminReports() {
  const [active, setActive] = useState('students');
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const report = REPORTS.find((r) => r.key === active);
    report
      .fetcher()
      .then((res) => setRows(res.data.rows))
      .catch((err) => notifyError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [active]);

  const columns = rows[0] ? Object.keys(rows[0]) : [];

  return (
    <div className="space-y-6">
      <PageHeader title="Reports" subtitle="Institution-wide reporting across students, courses, risk, and attendance." />

      <div className="flex flex-wrap gap-2">
        {REPORTS.map((r) => (
          <button
            key={r.key}
            onClick={() => setActive(r.key)}
            className={`px-3 py-2 rounded-lg text-sm font-medium ${active === r.key ? 'bg-primary-600 text-white' : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800'}`}
          >
            {r.label}
          </button>
        ))}
      </div>

      <Card>
        {loading ? (
          <SkeletonTable rows={6} cols={5} />
        ) : rows.length === 0 ? (
          <EmptyState icon={FileText} title="No data available" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-slate-400 border-b border-slate-100 dark:border-slate-800">
                  {columns.map((c) => <th key={c} className="py-2 font-medium capitalize">{c.replace(/([A-Z])/g, ' $1')}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {rows.map((row, i) => (
                  <tr key={i}>
                    {columns.map((c) => (
                      <td key={c} className="py-2.5 text-slate-600 dark:text-slate-300">
                        {c === 'riskLevel' ? <Badge variant={row[c] === 'high' ? 'danger' : row[c] === 'medium' ? 'warning' : 'success'}>{row[c]}</Badge> : String(row[c] ?? '—')}
                      </td>
                    ))}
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
