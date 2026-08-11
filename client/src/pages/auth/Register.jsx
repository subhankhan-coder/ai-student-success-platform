import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth.js';
import Input from '../../components/common/Input.jsx';
import Select from '../../components/common/Select.jsx';
import { validateRegisterForm } from '../../utils/validators';
import { notifyError, notifySuccess } from '../../utils/toast';
import { ROLE_HOME } from '../../utils/constants';

const PROGRAMS = ['Computer Science', 'Data Science', 'Information Technology', 'Business Analytics'].map((p) => ({ value: p, label: p }));

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', phone: '', program: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateRegisterForm(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    const result = await register(form);
    setSubmitting(false);

    if (!result.success) {
      notifyError(result.message);
      if (result.errors) setErrors((prev) => ({ ...prev, ...result.errors }));
      return;
    }

    notifySuccess('Account created! Welcome to the platform.');
    navigate(ROLE_HOME[result.user.role], { replace: true });
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Create your student account</h1>
      <p className="text-slate-500 dark:text-slate-400 mt-1 mb-8">Start tracking your academic journey today.</p>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input label="Full name" name="name" value={form.name} onChange={handleChange} error={errors.name} placeholder="Jordan Smith" />
        <Input label="Email address" type="email" name="email" value={form.email} onChange={handleChange} error={errors.email} placeholder="you@platform.edu" />
        <Input label="Phone (optional)" name="phone" value={form.phone} onChange={handleChange} error={errors.phone} placeholder="555-0123" />
        <Select label="Program" name="program" value={form.program} onChange={handleChange} options={PROGRAMS} placeholder="Select a program" />
        <Input label="Password" type="password" name="password" value={form.password} onChange={handleChange} error={errors.password} placeholder="At least 8 characters" />
        <Input label="Confirm password" type="password" name="confirmPassword" value={form.confirmPassword} onChange={handleChange} error={errors.confirmPassword} placeholder="Re-enter password" />

        <button type="submit" className="btn-primary w-full" disabled={submitting}>
          {submitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p className="text-sm text-slate-500 dark:text-slate-400 mt-6">
        Already have an account?{' '}
        <Link to="/login/student" className="text-primary-600 font-medium hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
