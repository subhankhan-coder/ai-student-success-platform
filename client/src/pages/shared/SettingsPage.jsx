import { useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import authService from '../../services/authService';
import useTheme from '../../hooks/useTheme.js';
import PageHeader from '../../components/common/PageHeader.jsx';
import Card from '../../components/common/Card.jsx';
import Input from '../../components/common/Input.jsx';
import { validateResetForm } from '../../utils/validators';
import { notifyError, notifySuccess } from '../../utils/toast';
import { getErrorMessage } from '../../services/api';

export default function SettingsPage() {
  const { theme, toggleTheme } = useTheme();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.currentPassword) {
      setErrors({ currentPassword: 'Current password is required.' });
      return;
    }
    const validationErrors = validateResetForm({ password: form.newPassword, confirmPassword: form.confirmPassword });
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSaving(true);
    try {
      await authService.changePassword({ currentPassword: form.currentPassword, newPassword: form.newPassword });
      notifySuccess('Password changed successfully.');
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      notifyError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Settings" subtitle="Manage your appearance and account security." />

      <Card title="Appearance">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">Theme</p>
            <p className="text-xs text-slate-400">Switch between light and dark mode.</p>
          </div>
          <button onClick={toggleTheme} className="btn-outline">
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            {theme === 'dark' ? 'Light mode' : 'Dark mode'}
          </button>
        </div>
      </Card>

      <Card title="Change Password">
        <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
          <Input label="Current password" type="password" name="currentPassword" value={form.currentPassword} onChange={handleChange} error={errors.currentPassword} />
          <Input label="New password" type="password" name="newPassword" value={form.newPassword} onChange={handleChange} error={errors.password} />
          <Input label="Confirm new password" type="password" name="confirmPassword" value={form.confirmPassword} onChange={handleChange} error={errors.confirmPassword} />
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? 'Updating…' : 'Update password'}
          </button>
        </form>
      </Card>
    </div>
  );
}
