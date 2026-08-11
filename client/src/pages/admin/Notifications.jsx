import { useState } from 'react';
import { Send } from 'lucide-react';
import adminService from '../../services/adminService';
import Card from '../../components/common/Card.jsx';
import Input from '../../components/common/Input.jsx';
import Select from '../../components/common/Select.jsx';
import NotificationsPage from '../shared/NotificationsPage.jsx';
import { notifyError, notifySuccess } from '../../utils/toast';
import { getErrorMessage } from '../../services/api';
import { ROLE_LABELS } from '../../utils/constants';

const ROLE_OPTIONS = [{ value: '', label: 'All users' }, ...Object.entries(ROLE_LABELS).map(([value, label]) => ({ value, label }))];

export default function AdminNotifications() {
  const [form, setForm] = useState({ title: '', message: '', role: '' });
  const [sending, setSending] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.message.trim()) return;
    setSending(true);
    try {
      const res = await adminService.broadcast(form);
      notifySuccess(res.message);
      setForm({ title: '', message: '', role: '' });
    } catch (err) {
      notifyError(getErrorMessage(err));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card title="Broadcast Notification" subtitle="Send a system notification to all users or a specific role.">
        <form onSubmit={submit} className="space-y-4">
          <Input label="Title" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
          <div>
            <label className="label">Message</label>
            <textarea className="input" rows={3} value={form.message} onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))} />
          </div>
          <Select label="Audience" value={form.role} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))} options={ROLE_OPTIONS} />
          <button type="submit" className="btn-primary" disabled={sending}>
            <Send size={16} /> {sending ? 'Sending…' : 'Send Broadcast'}
          </button>
        </form>
      </Card>

      <NotificationsPage />
    </div>
  );
}
