import { useEffect, useState } from 'react';
import { Sparkles, CheckCircle2, Circle, Trash2 } from 'lucide-react';
import studyPlanService from '../../services/studyPlanService';
import PageHeader from '../../components/common/PageHeader.jsx';
import Card from '../../components/common/Card.jsx';
import Badge from '../../components/common/Badge.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { SkeletonCard } from '../../components/common/Skeleton.jsx';
import { notifyError, notifySuccess } from '../../utils/toast';
import { getErrorMessage } from '../../services/api';

export default function StudyPlanner() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  const load = () => {
    studyPlanService
      .list()
      .then((res) => setPlans(res.data.plans))
      .catch((err) => notifyError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      await studyPlanService.generateAI();
      notifySuccess('AI study plan generated!');
      load();
    } catch (err) {
      notifyError(getErrorMessage(err));
    } finally {
      setGenerating(false);
    }
  };

  const toggleTask = async (plan, taskId) => {
    const updatedTasks = plan.tasks.map((t) => (t._id === taskId ? { ...t, completed: !t.completed } : t));
    setPlans((prev) => prev.map((p) => (p._id === plan._id ? { ...p, tasks: updatedTasks } : p)));
    try {
      await studyPlanService.update(plan._id, { tasks: updatedTasks });
    } catch (err) {
      notifyError(getErrorMessage(err));
    }
  };

  const removePlan = async (id) => {
    try {
      await studyPlanService.remove(id);
      setPlans((prev) => prev.filter((p) => p._id !== id));
      notifySuccess('Plan removed.');
    } catch (err) {
      notifyError(getErrorMessage(err));
    }
  };

  if (loading) return <div className="space-y-4"><SkeletonCard /><SkeletonCard /></div>;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Study Planner"
        subtitle="Organize your week and let AI generate a plan tailored to your weak spots."
        actions={
          <button className="btn-primary" onClick={handleGenerate} disabled={generating}>
            <Sparkles size={16} /> {generating ? 'Generating…' : 'AI Generate Plan'}
          </button>
        }
      />

      {plans.length === 0 ? (
        <Card><EmptyState title="No study plans yet" message="Create one manually or use AI Generate Plan." /></Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {plans.map((plan) => (
            <Card
              key={plan._id}
              title={plan.title}
              actions={
                <div className="flex items-center gap-2">
                  {plan.aiGenerated && <Badge variant="info">AI Generated</Badge>}
                  <button onClick={() => removePlan(plan._id)} className="text-slate-400 hover:text-red-500">
                    <Trash2 size={16} />
                  </button>
                </div>
              }
            >
              {plan.goals?.length > 0 && (
                <div className="mb-3 flex flex-wrap gap-1.5">
                  {plan.goals.map((g, i) => (
                    <Badge key={i} variant="neutral">{g}</Badge>
                  ))}
                </div>
              )}
              <ul className="space-y-2">
                {plan.tasks.map((task) => (
                  <li key={task._id} className="flex items-start gap-2 text-sm">
                    <button onClick={() => toggleTask(plan, task._id)} className="mt-0.5 text-primary-600">
                      {task.completed ? <CheckCircle2 size={18} /> : <Circle size={18} className="text-slate-300 dark:text-slate-600" />}
                    </button>
                    <span className={task.completed ? 'line-through text-slate-400' : 'text-slate-700 dark:text-slate-300'}>{task.title}</span>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
