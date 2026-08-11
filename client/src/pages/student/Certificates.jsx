import { useEffect, useState } from 'react';
import { Award, Download } from 'lucide-react';
import studentService from '../../services/studentService';
import PageHeader from '../../components/common/PageHeader.jsx';
import Card from '../../components/common/Card.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { SkeletonGrid } from '../../components/common/Skeleton.jsx';
import { formatDate } from '../../utils/formatters';
import { notifyError } from '../../utils/toast';
import { getErrorMessage } from '../../services/api';

export default function Certificates() {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    studentService
      .getCertificates()
      .then((res) => setCertificates(res.data.certificates))
      .catch((err) => notifyError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <SkeletonGrid count={3} />;

  return (
    <div className="space-y-6">
      <PageHeader title="Certificates" subtitle="Credentials you've earned by completing courses." />

      {certificates.length === 0 ? (
        <Card><EmptyState icon={Award} title="No certificates yet" message="Complete a course with strong performance to earn a certificate." /></Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {certificates.map((c) => (
            <Card key={c._id} className="text-center">
              <div className="mx-auto rounded-full bg-amber-50 dark:bg-amber-900/30 text-amber-500 p-3 w-fit mb-3">
                <Award size={26} />
              </div>
              <h3 className="font-semibold text-slate-900 dark:text-slate-100">{c.title}</h3>
              <p className="text-xs text-slate-400 mt-1">{c.course?.code}</p>
              <p className="text-xs text-slate-400 mt-3">Credential ID: {c.credentialId}</p>
              <p className="text-xs text-slate-400">Issued {formatDate(c.issueDate)}</p>
              <button className="btn-outline w-full mt-4 text-sm">
                <Download size={14} /> Download
              </button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
