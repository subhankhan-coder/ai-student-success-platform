import { useEffect, useState } from 'react';
import { Bell, CheckCheck, Trash2 } from 'lucide-react';
import notificationService from '../../services/notificationService';
import PageHeader from '../../components/common/PageHeader.jsx';
import Card from '../../components/common/Card.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { SkeletonTable } from '../../components/common/Skeleton.jsx';
import { timeAgo } from '../../utils/formatters';
import { notifyError } from '../../utils/toast';
import { getErrorMessage } from '../../services/api';

const TYPE_ICON_COLOR = {
  risk: 'text-red-500 bg-red-50 dark:bg-red-900/30',
  assignment: 'text-amber-500 bg-amber-50 dark:bg-amber-900/30',
  attendance: 'text-primary-500 bg-primary-50 dark:bg-primary-900/30',
  system: 'text-slate-500 bg-slate-100 dark:bg-slate-800',
  success: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-900/30',
  warning: 'text-amber-500 bg-amber-50 dark:bg-amber-900/30',
  info: 'text-primary-500 bg-primary-50 dark:bg-primary-900/30',
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    notificationService
      .list()
      .then((res) => setNotifications(res.data.notifications))
      .catch((err) => notifyError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const markAllRead = async () => {
    await notificationService.markAllRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const markRead = async (id) => {
    await notificationService.markRead(id);
    setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
  };

  const remove = async (id) => {
    await notificationService.remove(id);
    setNotifications((prev) => prev.filter((n) => n._id !== id));
  };

  if (loading) return <SkeletonTable rows={5} cols={1} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        subtitle="Stay up to date with assignments, attendance, and risk alerts."
        actions={
          <button className="btn-outline" onClick={markAllRead}>
            <CheckCheck size={16} /> Mark all read
          </button>
        }
      />

      <Card>
        {notifications.length === 0 ? (
          <EmptyState icon={Bell} title="You're all caught up" />
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {notifications.map((n) => (
              <div key={n._id} className={`flex items-start gap-3 py-3.5 ${!n.isRead ? 'bg-primary-50/40 dark:bg-primary-900/10 -mx-5 px-5' : ''}`}>
                <div className={`rounded-lg p-2 ${TYPE_ICON_COLOR[n.type] || TYPE_ICON_COLOR.info}`}>
                  <Bell size={16} />
                </div>
                <div className="flex-1 min-w-0" onClick={() => !n.isRead && markRead(n._id)}>
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{n.title}</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{n.message}</p>
                  <p className="text-xs text-slate-400 mt-1">{timeAgo(n.createdAt)}</p>
                </div>
                <button onClick={() => remove(n._id)} className="text-slate-300 hover:text-red-500">
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
