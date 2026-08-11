import { useEffect, useState } from 'react';
import { FileText } from 'lucide-react';
import advisorService from '../../services/advisorService';
import PageHeader from '../../components/common/PageHeader.jsx';
import Card from '../../components/common/Card.jsx';
import StatCard from '../../components/common/StatCard.jsx';
import { SkeletonGrid } from '../../components/common/Skeleton.jsx';
import { notifyError } from '../../utils/toast';
import { getErrorMessage } from '../../services/api';
import { formatDateTime } from '../../utils/formatters';

export default function AdvisorReports() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    advisorService
      .getReports()
      .then((res) => setReport(res.data))
      .catch((err) => notifyError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <SkeletonGrid count={4} />;

  return (
    <div className="space-y-6">
      <PageHeader title="Reports" subtitle="Summary report of your student caseload." />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={FileText} label="Total Students" value={report.totalStudents} accent="primary" />
        <StatCard label="Low Risk" value={report.riskBreakdown.low} accent="emerald" />
        <StatCard label="Medium Risk" value={report.riskBreakdown.medium} accent="amber" />
        <StatCard label="High Risk" value={report.riskBreakdown.high} accent="red" />
      </div>

      <Card title="Report Details">
        <p className="text-sm text-slate-500 dark:text-slate-400">Generated at: {formatDateTime(report.generatedAt)}</p>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
          {report.riskBreakdown.high} student(s) currently require priority outreach based on the AI risk model.
        </p>
      </Card>
    </div>
  );
}
