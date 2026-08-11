import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import authService from '../../services/authService';
import Input from '../../components/common/Input.jsx';
import { validateResetForm } from '../../utils/validators';
import { notifyError, notifySuccess } from '../../utils/toast';
import { getErrorMessage } from '../../services/api';

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateResetForm(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    try {
      await authService.resetPassword(token, form.password);
      notifySuccess('Password reset successful. Please sign in.');
      navigate('/login', { replace: true });
    } catch (err) {
      notifyError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Set a new password</h1>
      <p className="text-slate-500 dark:text-slate-400 mt-1 mb-8">Choose a strong password for your account.</p>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input label="New password" type="password" name="password" value={form.password} onChange={handleChange} error={errors.password} />
        <Input label="Confirm new password" type="password" name="confirmPassword" value={form.confirmPassword} onChange={handleChange} error={errors.confirmPassword} />
        <button type="submit" className="btn-primary w-full" disabled={submitting}>
          {submitting ? 'Resetting…' : 'Reset password'}
        </button>
      </form>

      <p className="text-sm text-slate-500 dark:text-slate-400 mt-6">
        <Link to="/login" className="text-primary-600 font-medium hover:underline">
          Back to login
        </Link>
      </p>
    </div>
  );
}
