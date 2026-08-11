import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users } from 'lucide-react';
import advisorService from '../../services/advisorService';
import PageHeader from '../../components/common/PageHeader.jsx';
import Card from '../../components/common/Card.jsx';
import SearchBar from '../../components/common/SearchBar.jsx';
import Select from '../../components/common/Select.jsx';
import RiskBadge from '../../components/common/RiskBadge.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import { SkeletonTable } from '../../components/common/Skeleton.jsx';
import { initials } from '../../utils/formatters';
import useDebounce from '../../hooks/useDebounce.js';
import { notifyError } from '../../utils/toast';
import { getErrorMessage } from '../../services/api';

const RISK_OPTIONS = [
  { value: 'low', label: 'Low Risk' },
  { value: 'medium', label: 'Medium Risk' },
  { value: 'high', label: 'High Risk' },
];

export default function StudentList() {
  const [students, setStudents] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 10 });
  const [search, setSearch] = useState('');
  const [risk, setRisk] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const debouncedSearch = useDebounce(search);

  useEffect(() => {
    setLoading(true);
    advisorService
      .getStudents({ search: debouncedSearch, risk, page, limit: 10 })
      .then((res) => {
        setStudents(res.data.students);
        setMeta(res.meta);
      })
      .catch((err) => notifyError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [debouncedSearch, risk, page]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Student List"
        subtitle="Search and filter your advising caseload."
        actions={
          <div className="flex gap-2">
            <SearchBar value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search by name, email, ID…" className="w-64" />
            <Select value={risk} onChange={(e) => { setRisk(e.target.value); setPage(1); }} options={RISK_OPTIONS} placeholder="All risk levels" />
          </div>
        }
      />

      <Card>
        {loading ? (
          <SkeletonTable rows={6} cols={5} />
        ) : students.length === 0 ? (
          <EmptyState icon={Users} title="No students found" />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-slate-400 border-b border-slate-100 dark:border-slate-800">
                    <th className="py-2 font-medium">Student</th>
                    <th className="py-2 font-medium">Program</th>
                    <th className="py-2 font-medium">Courses</th>
                    <th className="py-2 font-medium">Risk</th>
                    <th className="py-2 font-medium" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {students.map((s) => (
                    <tr key={s._id}>
                      <td className="py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 flex items-center justify-center text-xs font-semibold">
                            {initials(s.user?.name)}
                          </div>
                          <div>
                            <p className="font-medium text-slate-800 dark:text-slate-100">{s.user?.name}</p>
                            <p className="text-xs text-slate-400">{s.studentId}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 text-slate-500">{s.program}</td>
                      <td className="py-3 text-slate-500">{s.enrolledCourses?.length || 0}</td>
                      <td className="py-3">{s.risk ? <RiskBadge level={s.risk.riskLevel} /> : <span className="text-xs text-slate-400">Not yet assessed</span>}</td>
                      <td className="py-3 text-right">
                        <Link to={`/advisor/students/${s._id}`} className="text-primary-600 text-sm hover:underline">
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination page={meta.page} limit={meta.limit} total={meta.total} onPageChange={setPage} />
          </>
        )}
      </Card>
    </div>
  );
}
