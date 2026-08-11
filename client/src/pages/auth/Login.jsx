import { useState } from 'react';
import { Link, useNavigate, useParams, useLocation } from 'react-router-dom';
import { Eye, EyeOff, ArrowLeft } from 'lucide-react';
import useAuth from '../../hooks/useAuth.js';
import Input from '../../components/common/Input.jsx';
import { validateLoginForm } from '../../utils/validators';
import { notifyError, notifySuccess } from '../../utils/toast';
import { ROLE_LABELS, ROLE_HOME } from '../../utils/constants';

export default function Login() {
  const { role } = useParams();
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: '', password: '', rememberMe: false });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateLoginForm(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    const result = await login({ ...form, role });
    setSubmitting(false);

    if (!result.success) {
      notifyError(result.message);
      return;
    }

    notifySuccess(`Welcome back, ${result.user.name.split(' ')[0]}!`);
    const redirectTo = location.state?.from?.pathname || ROLE_HOME[result.user.role];
    navigate(redirectTo, { replace: true });
  };

  return (
    <div>
      <Link to="/login" className="inline-flex items-center gap-1 text-sm text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 mb-6">
        <ArrowLeft size={14} /> All portals
      </Link>
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{ROLE_LABELS[role] || 'User'} Login</h1>
      <p className="text-slate-500 dark:text-slate-400 mt-1 mb-8">Sign in to continue to your dashboard.</p>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input label="Email address" type="email" name="email" value={form.email} onChange={handleChange} error={errors.email} autoComplete="email" placeholder="you@platform.edu" />

        <div className="relative">
          <Input
            label="Password"
            type={showPassword ? 'text' : 'password'}
            name="password"
            value={form.password}
            onChange={handleChange}
            error={errors.password}
            autoComplete="current-password"
            placeholder="••••••••"
          />
          <button
            type="button"
            onClick={() => setShowPassword((s) => !s)}
            className="absolute right-3 top-[34px] text-slate-400"
            tabIndex={-1}
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>

        <div className="flex items-center justify-between text-sm">
          <label className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
            <input type="checkbox" name="rememberMe" checked={form.rememberMe} onChange={handleChange} className="rounded border-slate-300" />
            Remember me
          </label>
          <Link to="/forgot-password" className="text-primary-600 hover:underline">
            Forgot password?
          </Link>
        </div>

        <button type="submit" className="btn-primary w-full" disabled={submitting}>
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      {role === 'student' && (
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-6">
          New student?{' '}
          <Link to="/register" className="text-primary-600 font-medium hover:underline">
            Create an account
          </Link>
        </p>
      )}

      <div className="mt-8 p-3 rounded-lg bg-slate-100 dark:bg-slate-800/60 text-xs text-slate-500 dark:text-slate-400">
        Demo credentials: <strong>{role === 'admin' ? 'admin@platform.edu' : `${role}1@platform.edu`}</strong> /{' '}
        <strong>{role === 'admin' ? 'Admin@12345' : `${ROLE_LABELS[role]}@123`}</strong>
      </div>
    </div>
  );
}
