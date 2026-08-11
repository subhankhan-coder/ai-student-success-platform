import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MailCheck } from 'lucide-react';
import authService from '../../services/authService';
import Input from '../../components/common/Input.jsx';
import { isValidEmail } from '../../utils/validators';
import { notifyError } from '../../utils/toast';
import { getErrorMessage } from '../../services/api';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [devToken, setDevToken] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      setError('Enter a valid email address.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const res = await authService.forgotPassword(email);
      setSent(true);
      if (res.data?.devResetToken) setDevToken(res.data.devResetToken);
    } catch (err) {
      notifyError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (sent) {
    return (
      <div className="text-center">
        <div className="rounded-full bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 p-3 inline-flex mb-4">
          <MailCheck size={24} />
        </div>
        <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">Check your email</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-2 text-sm">
          If an account exists for <strong>{email}</strong>, a reset link has been sent.
        </p>
        {devToken && (
          <div className="mt-4 p-3 rounded-lg bg-slate-100 dark:bg-slate-800/60 text-xs text-left break-all">
            <p className="font-medium mb-1 text-slate-500">Local dev shortcut (no email service configured):</p>
            <Link to={`/reset-password/${devToken}`} className="text-primary-600 hover:underline">
              /reset-password/{devToken}
            </Link>
          </div>
        )}
        <Link to="/login" className="btn-outline w-full mt-6 inline-flex">
          Back to login
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Forgot your password?</h1>
      <p className="text-slate-500 dark:text-slate-400 mt-1 mb-8">Enter your email and we'll send you a reset link.</p>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input label="Email address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} error={error} placeholder="you@platform.edu" />
        <button type="submit" className="btn-primary w-full" disabled={submitting}>
          {submitting ? 'Sending…' : 'Send reset link'}
        </button>
      </form>

      <p className="text-sm text-slate-500 dark:text-slate-400 mt-6">
        Remembered it?{' '}
        <Link to="/login" className="text-primary-600 font-medium hover:underline">
          Back to login
        </Link>
      </p>
    </div>
  );
}
