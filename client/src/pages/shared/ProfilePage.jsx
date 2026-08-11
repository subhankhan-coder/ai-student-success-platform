import { useState } from 'react';
import useAuth from '../../hooks/useAuth.js';
import authService from '../../services/authService';
import PageHeader from '../../components/common/PageHeader.jsx';
import Card from '../../components/common/Card.jsx';
import Input from '../../components/common/Input.jsx';
import { initials } from '../../utils/formatters';
import { ROLE_LABELS } from '../../utils/constants';
import { notifyError, notifySuccess } from '../../utils/toast';
import { getErrorMessage } from '../../services/api';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await authService.updateProfile(form);
      updateUser(res.data.user);
      notifySuccess('Profile updated.');
    } catch (err) {
      notifyError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Profile" subtitle="Manage your personal information." />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="text-center">
          <div className="mx-auto h-20 w-20 rounded-full bg-primary-600 text-white flex items-center justify-center text-2xl font-semibold">
            {initials(user?.name)}
          </div>
          <h3 className="mt-4 font-semibold text-slate-900 dark:text-slate-100">{user?.name}</h3>
          <p className="text-sm text-slate-400">{ROLE_LABELS[user?.role]}</p>
          <p className="text-xs text-slate-400 mt-2">{user?.email}</p>
        </Card>

        <Card title="Edit Details" className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="Full name" name="name" value={form.name} onChange={handleChange} />
            <Input label="Phone" name="phone" value={form.phone} onChange={handleChange} placeholder="555-0123" />
            <Input label="Email" value={user?.email || ''} readOnly className="opacity-70" />
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving…' : 'Save changes'}
            </button>
          </form>
        </Card>
      </div>
    </div>
  );
}
