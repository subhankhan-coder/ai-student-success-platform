import { useEffect, useMemo, useState } from 'react';
import studentService from '../../services/studentService';
import PageHeader from '../../components/common/PageHeader.jsx';
import Card from '../../components/common/Card.jsx';
import Badge from '../../components/common/Badge.jsx';
import SearchBar from '../../components/common/SearchBar.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { SkeletonTable } from '../../components/common/Skeleton.jsx';
import { formatDate } from '../../utils/formatters';
import { notifyError } from '../../utils/toast';
import { getErrorMessage } from '../../services/api';
import { ClipboardList } from 'lucide-react';

const STATUS_VARIANT = { pending: 'neutral', submitted: 'info', late: 'warning', graded: 'success', missing: 'danger' };

export default function StudentAssignments() {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    studentService
      .getAssignments()
      .then((res) => setAssignments(res.data.assignments))
      .catch((err) => notifyError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(
    () => assignments.filter((a) => a.title.toLowerCase().includes(search.toLowerCase()) || a.course?.title?.toLowerCase().includes(search.toLowerCase())),
    [assignments, search]
  );

  if (loading) return <SkeletonTable rows={6} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Assignments"
        subtitle="Track submission status and scores across your courses."
        actions={<SearchBar value={search} onChange={setSearch} placeholder="Search assignments…" className="w-64" />}
      />

      <Card>
        {filtered.length === 0 ? (
          <EmptyState icon={ClipboardList} title="No assignments found" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-slate-400 border-b border-slate-100 dark:border-slate-800">
                  <th className="py-2 font-medium">Assignment</th>
                  <th className="py-2 font-medium">Course</th>
                  <th className="py-2 font-medium">Due Date</th>
                  <th className="py-2 font-medium">Status</th>
                  <th className="py-2 font-medium">Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((a) => (
                  <tr key={a.id}>
                    <td className="py-3 text-slate-800 dark:text-slate-100 font-medium">{a.title}</td>
                    <td className="py-3 text-slate-500">{a.course?.title}</td>
                    <td className="py-3 text-slate-500">{formatDate(a.dueDate)}</td>
                    <td className="py-3">
                      <Badge variant={STATUS_VARIANT[a.status] || 'neutral'}>{a.status}</Badge>
                    </td>
                    <td className="py-3 text-slate-700 dark:text-slate-300">{a.score !== null ? `${a.score}/${a.maxScore}` : '—'}</td>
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
