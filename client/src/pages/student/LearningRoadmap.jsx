import { useState } from 'react';
import { Route } from 'lucide-react';
import aiService from '../../services/aiService';
import PageHeader from '../../components/common/PageHeader.jsx';
import Card from '../../components/common/Card.jsx';
import Input from '../../components/common/Input.jsx';
import AIResultPanel from '../../components/common/AIResultPanel.jsx';
import { notifyError } from '../../utils/toast';
import { getErrorMessage } from '../../services/api';
import { COURSE_CATALOG } from '../../utils/constants';

export default function LearningRoadmap() {
  const [subject, setSubject] = useState('');
  const [result, setResult] = useState('');
  const [source, setSource] = useState('');
  const [loading, setLoading] = useState(false);

  const generate = async (topic) => {
    const value = topic || subject;
    if (!value) return;
    setLoading(true);
    setResult('');
    try {
      const res = await aiService.learningRoadmap(value);
      setResult(res.data.result);
      setSource(res.data.source);
    } catch (err) {
      notifyError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="AI Learning Roadmap" subtitle="Get a step-by-step roadmap for any subject or skill." />

      <Card>
        <div className="flex gap-3">
          <Input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="e.g. Machine Learning" className="flex-1" />
          <button className="btn-primary" onClick={() => generate()} disabled={loading || !subject}>
            Generate
          </button>
        </div>

        <div className="flex flex-wrap gap-2 mt-4">
          {COURSE_CATALOG.slice(0, 8).map((c) => (
            <button
              key={c}
              onClick={() => { setSubject(c); generate(c); }}
              className="text-xs px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-primary-50 dark:hover:bg-primary-900/30"
            >
              {c}
            </button>
          ))}
        </div>

        <AIResultPanel result={result} source={source} loading={loading} />
        {!result && !loading && (
          <div className="mt-4">
            <Route className="text-slate-300 mx-auto" size={40} />
          </div>
        )}
      </Card>
    </div>
  );
}
