import { useEffect, useState } from 'react';
import { Users } from 'lucide-react';
import facultyService from '../../services/facultyService';
import PageHeader from '../../components/common/PageHeader.jsx';
import Card from '../../components/common/Card.jsx';
import CourseSelect from '../../components/common/CourseSelect.jsx';
import ProgressBar from '../../components/common/ProgressBar.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { SkeletonTable } from '../../components/common/Skeleton.jsx';
import { initials } from '../../utils/formatters';
import { notifyError } from '../../utils/toast';
import { getErrorMessage } from '../../services/api';

export default function CoursePerformance() {
  const [courseId, setCourseId] = useState('');
  const [roster, setRoster] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!courseId) return;
    setLoading(true);
    facultyService
      .getStudentPerformance(courseId)
      .then((res) => setRoster(res.data.roster))
      .catch((err) => notifyError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [courseId]);

  return (
    <div className="space-y-6">
      <PageHeader title="Course Performance" subtitle="Roster and performance for each course you teach." actions={<CourseSelect value={courseId} onChange={setCourseId} />} />

      <Card>
        {loading ? (
          <SkeletonTable rows={6} />
        ) : roster.length === 0 ? (
          <EmptyState icon={Users} title="No students enrolled" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-slate-400 border-b border-slate-100 dark:border-slate-800">
                  <th className="py-2 font-medium">Student</th>
                  <th className="py-2 font-medium">Progress</th>
                  <th className="py-2 font-medium">Grade</th>
                  <th className="py-2 font-medium">Engagement</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {roster.map((r) => (
                  <tr key={r.student.id}>
                    <td className="py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 flex items-center justify-center text-xs font-semibold">
                          {initials(r.student.name)}
                        </div>
                        <div>
                          <p className="font-medium text-slate-800 dark:text-slate-100">{r.student.name}</p>
                          <p className="text-xs text-slate-400">{r.student.studentId}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 w-48">
                      <ProgressBar value={r.performance?.progressPercent || 0} />
                    </td>
                    <td className="py-3 text-slate-600 dark:text-slate-300">{r.performance?.overallGrade || 'N/A'}</td>
                    <td className="py-3 text-slate-600 dark:text-slate-300">{r.performance?.engagementScore ?? '—'}%</td>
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
