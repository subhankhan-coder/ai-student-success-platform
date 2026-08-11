import { useState } from 'react';
import {
  Bot, FileText, Compass, Target, BookMarked, HelpCircle, ClipboardCheck, ListChecks, Send, Lightbulb,
} from 'lucide-react';
import aiService from '../../services/aiService';
import PageHeader from '../../components/common/PageHeader.jsx';
import Card from '../../components/common/Card.jsx';
import Input from '../../components/common/Input.jsx';
import Select from '../../components/common/Select.jsx';
import AIResultPanel from '../../components/common/AIResultPanel.jsx';
import { notifyError } from '../../utils/toast';
import { getErrorMessage } from '../../services/api';

const TABS = [
  { key: 'tutor', label: 'AI Tutor', icon: Bot },
  { key: 'concept', label: 'Concept Explanation', icon: BookMarked },
  { key: 'assignment', label: 'Assignment Help', icon: HelpCircle },
  { key: 'exam', label: 'Exam Preparation', icon: ClipboardCheck },
  { key: 'quiz', label: 'Quiz Generator', icon: ListChecks },
  { key: 'recommendations', label: 'Learning Recommendations', icon: Lightbulb },
  { key: 'resume', label: 'Resume Review', icon: FileText },
  { key: 'career', label: 'Career Guidance', icon: Compass },
  { key: 'skillgap', label: 'Skill Gap Analysis', icon: Target },
];

function TutorPanel() {
  const [history, setHistory] = useState([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const send = async () => {
    if (!message.trim()) return;
    const nextHistory = [...history, { role: 'user', content: message }];
    setHistory(nextHistory);
    setMessage('');
    setLoading(true);
    try {
      const res = await aiService.tutor(message, history);
      setHistory([...nextHistory, { role: 'assistant', content: res.data.result, source: res.data.source }]);
    } catch (err) {
      notifyError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="h-80 overflow-y-auto border border-slate-200 dark:border-slate-800 rounded-lg p-4 mb-3 space-y-3 bg-slate-50 dark:bg-slate-950/50">
        {history.length === 0 && <p className="text-sm text-slate-400 text-center mt-10">Ask the AI Tutor anything about your coursework.</p>}
        {history.map((h, i) => (
          <div key={i} className={`max-w-[85%] ${h.role === 'user' ? 'ml-auto text-right' : ''}`}>
            <div className={`inline-block px-3 py-2 rounded-lg text-sm whitespace-pre-line ${h.role === 'user' ? 'bg-primary-600 text-white' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200'}`}>
              {h.content}
            </div>
          </div>
        ))}
        {loading && <p className="text-xs text-slate-400">AI Tutor is thinking…</p>}
      </div>
      <div className="flex gap-2">
        <Input value={message} onChange={(e) => setMessage(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()} placeholder="Ask a question…" className="flex-1" />
        <button className="btn-primary" onClick={send} disabled={loading}>
          <Send size={16} />
        </button>
      </div>
    </div>
  );
}

function SimplePrompt({ placeholder, buttonLabel, onSubmit, textarea }) {
  const [value, setValue] = useState('');
  const [result, setResult] = useState('');
  const [source, setSource] = useState('');
  const [loading, setLoading] = useState(false);

  const run = async () => {
    if (!value.trim()) return;
    setLoading(true);
    setResult('');
    try {
      const res = await onSubmit(value);
      setResult(res.data.result);
      setSource(res.data.source);
    } catch (err) {
      notifyError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {textarea ? (
        <textarea value={value} onChange={(e) => setValue(e.target.value)} placeholder={placeholder} rows={6} className="input" />
      ) : (
        <Input value={value} onChange={(e) => setValue(e.target.value)} placeholder={placeholder} />
      )}
      <button className="btn-primary mt-3" onClick={run} disabled={loading || !value.trim()}>
        {loading ? 'Generating…' : buttonLabel}
      </button>
      <AIResultPanel result={result} source={source} loading={loading} />
    </div>
  );
}

function SkillGapPanel() {
  const [skills, setSkills] = useState('');
  const [role, setRole] = useState('');
  const [result, setResult] = useState('');
  const [source, setSource] = useState('');
  const [loading, setLoading] = useState(false);

  const run = async () => {
    if (!role.trim()) return;
    setLoading(true);
    setResult('');
    try {
      const res = await aiService.skillGap(skills, role);
      setResult(res.data.result);
      setSource(res.data.source);
    } catch (err) {
      notifyError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3">
      <Input label="Target role" value={role} onChange={(e) => setRole(e.target.value)} placeholder="e.g. Data Analyst" />
      <Input label="Current skills (comma separated)" value={skills} onChange={(e) => setSkills(e.target.value)} placeholder="Python, SQL, Excel" />
      <button className="btn-primary" onClick={run} disabled={loading || !role.trim()}>
        {loading ? 'Analyzing…' : 'Analyze Skill Gap'}
      </button>
      <AIResultPanel result={result} source={source} loading={loading} />
    </div>
  );
}

function CareerGuidancePanel() {
  const [interests, setInterests] = useState('');
  const [skills, setSkills] = useState('');
  const [result, setResult] = useState('');
  const [source, setSource] = useState('');
  const [loading, setLoading] = useState(false);

  const run = async () => {
    setLoading(true);
    setResult('');
    try {
      const res = await aiService.careerGuidance(interests, skills);
      setResult(res.data.result);
      setSource(res.data.source);
    } catch (err) {
      notifyError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3">
      <Input label="Interests" value={interests} onChange={(e) => setInterests(e.target.value)} placeholder="e.g. problem solving, design" />
      <Input label="Current skills" value={skills} onChange={(e) => setSkills(e.target.value)} placeholder="e.g. Python, communication" />
      <button className="btn-primary" onClick={run} disabled={loading}>
        {loading ? 'Generating…' : 'Get Career Guidance'}
      </button>
      <AIResultPanel result={result} source={source} loading={loading} />
    </div>
  );
}

function ExamPrepPanel() {
  const [subject, setSubject] = useState('');
  const [examDate, setExamDate] = useState('');
  const [result, setResult] = useState('');
  const [source, setSource] = useState('');
  const [loading, setLoading] = useState(false);

  const run = async () => {
    if (!subject.trim()) return;
    setLoading(true);
    setResult('');
    try {
      const res = await aiService.examPrep(subject, examDate);
      setResult(res.data.result);
      setSource(res.data.source);
    } catch (err) {
      notifyError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3">
      <Input label="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="e.g. Data Structures" />
      <Input label="Exam date (optional)" type="date" value={examDate} onChange={(e) => setExamDate(e.target.value)} />
      <button className="btn-primary" onClick={run} disabled={loading || !subject.trim()}>
        {loading ? 'Preparing…' : 'Build Exam Prep Plan'}
      </button>
      <AIResultPanel result={result} source={source} loading={loading} />
    </div>
  );
}

function QuizGeneratorPanel() {
  const [topic, setTopic] = useState('');
  const [count, setCount] = useState('5');
  const [result, setResult] = useState('');
  const [source, setSource] = useState('');
  const [loading, setLoading] = useState(false);

  const run = async () => {
    if (!topic.trim()) return;
    setLoading(true);
    setResult('');
    try {
      const res = await aiService.quizGenerator(topic, count);
      setResult(res.data.result);
      setSource(res.data.source);
    } catch (err) {
      notifyError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-3">
        <Input label="Topic" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g. React Hooks" className="col-span-2" />
        <Select label="# Questions" value={count} onChange={(e) => setCount(e.target.value)} options={[3, 5, 8, 10].map((n) => ({ value: n, label: n }))} />
      </div>
      <button className="btn-primary" onClick={run} disabled={loading || !topic.trim()}>
        {loading ? 'Generating…' : 'Generate Quiz'}
      </button>
      <AIResultPanel result={result} source={source} loading={loading} />
    </div>
  );
}

export default function AIHub() {
  const [active, setActive] = useState('tutor');

  return (
    <div className="space-y-6">
      <PageHeader title="AI Hub" subtitle="A suite of AI tools to support your learning journey." />

      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setActive(t.key)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              active === t.key
                ? 'bg-primary-600 text-white'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <t.icon size={15} /> {t.label}
          </button>
        ))}
      </div>

      <Card>
        {active === 'tutor' && <TutorPanel />}
        {active === 'concept' && (
          <SimplePrompt placeholder="What concept would you like explained? e.g. Recursion" buttonLabel="Explain Concept" onSubmit={(v) => aiService.explainConcept(v, 'beginner')} />
        )}
        {active === 'assignment' && (
          <SimplePrompt placeholder="Paste your assignment question…" buttonLabel="Get Help" onSubmit={aiService.assignmentHelp} textarea />
        )}
        {active === 'exam' && <ExamPrepPanel />}
        {active === 'quiz' && <QuizGeneratorPanel />}
        {active === 'recommendations' && (
          <SimplePrompt placeholder="What topic do you want resources for? e.g. Neural Networks" buttonLabel="Get Recommendations" onSubmit={aiService.learningRecommendations} />
        )}
        {active === 'resume' && (
          <SimplePrompt placeholder="Paste your resume text here…" buttonLabel="Review Resume" onSubmit={(v) => aiService.resumeReview(v, '')} textarea />
        )}
        {active === 'career' && <CareerGuidancePanel />}
        {active === 'skillgap' && <SkillGapPanel />}
      </Card>
    </div>
  );
}
