import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import studentService from '../../services/studentService';
import PageHeader from '../../components/common/PageHeader.jsx';
import Card from '../../components/common/Card.jsx';
import ProgressBar from '../../components/common/ProgressBar.jsx';
import Badge from '../../components/common/Badge.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { SkeletonCard } from '../../components/common/Skeleton.jsx';
import { notifyError } from '../../utils/toast';
import { getErrorMessage } from '../../services/api';
import { LineChart as ChartIcon } from 'lucide-react';

const gradeVariant = (grade) => (['A', 'B'].includes(grade) ? 'success' : grade === 'C' ? 'warning' : 'danger');

export default function StudentPerformance() {
  const [performances, setPerformances] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    studentService
      .getPerformance()
      .then((res) => setPerformances(res.data.performances))
      .catch((err) => notifyError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="space-y-4"><SkeletonCard /><SkeletonCard /></div>;

  const chartData = performances.map((p) => ({ course: p.course?.code, progress: p.progressPercent }));

  return (
    <div className="space-y-6">
      <PageHeader title="Academic Performance" subtitle="Quiz, exam, and progress breakdown for each course." />

      {performances.length === 0 ? (
        <Card><EmptyState icon={ChartIcon} title="No performance data yet" message="Enroll in courses to see performance analytics." /></Card>
      ) : (
        <>
          <Card title="Progress by Course">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-800" />
                <XAxis dataKey="course" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} domain={[0, 100]} />
                <Tooltip />
                <Bar dataKey="progress" fill="#3b64f5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {performances.map((p) => (
              <Card key={p._id} title={p.course?.title} subtitle={p.course?.code}>
                <div className="flex items-center justify-between mb-3">
                  <Badge variant={gradeVariant(p.overallGrade)}>Grade: {p.overallGrade}</Badge>
                  <span className="text-sm text-slate-500">{p.progressPercent}% progress</span>
                </div>
                <ProgressBar value={p.progressPercent} />

                <div className="grid grid-cols-2 gap-4 mt-4 text-sm">
                  <div>
                    <p className="text-slate-400 text-xs mb-1">Quiz Scores</p>
                    {p.quizScores.map((q, i) => (
                      <p key={i} className="text-slate-700 dark:text-slate-300">{q.title}: {q.score}/{q.maxScore}</p>
                    ))}
                  </div>
                  <div>
                    <p className="text-slate-400 text-xs mb-1">Exam Scores</p>
                    {p.examScores.map((q, i) => (
                      <p key={i} className="text-slate-700 dark:text-slate-300">{q.title}: {q.score}/{q.maxScore}</p>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 mt-3 text-xs text-slate-500">
                  <p>Assignment completion: {p.assignmentCompletionRate}%</p>
                  <p>Engagement score: {p.engagementScore}%</p>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
