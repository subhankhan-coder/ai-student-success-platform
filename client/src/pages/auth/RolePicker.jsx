import { Link } from 'react-router-dom';
import { GraduationCap, Users, BookOpen, ShieldCheck } from 'lucide-react';

const PORTALS = [
  { role: 'student', label: 'Student', desc: 'Track your progress, courses & AI tools', icon: GraduationCap },
  { role: 'advisor', label: 'Advisor', desc: 'Guide students with risk insights', icon: Users },
  { role: 'faculty', label: 'Faculty', desc: 'Manage courses & grading', icon: BookOpen },
  { role: 'admin', label: 'Administrator', desc: 'Manage the whole platform', icon: ShieldCheck },
];

export default function RolePicker() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Welcome back</h1>
      <p className="text-slate-500 dark:text-slate-400 mt-1 mb-8">Choose your portal to sign in.</p>

      <div className="grid grid-cols-2 gap-3">
        {PORTALS.map(({ role, label, desc, icon: Icon }) => (
          <Link
            key={role}
            to={`/login/${role}`}
            className="card p-4 hover:border-primary-400 dark:hover:border-primary-500 transition-colors group"
          >
            <Icon className="text-primary-600 mb-2" size={22} />
            <p className="font-medium text-sm text-slate-900 dark:text-slate-100 group-hover:text-primary-600">{label}</p>
            <p className="text-xs text-slate-400 mt-0.5">{desc}</p>
          </Link>
        ))}
      </div>

      <p className="text-sm text-slate-500 dark:text-slate-400 mt-8">
        New student?{' '}
        <Link to="/register" className="text-primary-600 font-medium hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}
