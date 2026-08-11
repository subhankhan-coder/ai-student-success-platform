import { useEffect, useState } from 'react';
import adminService from '../../services/adminService';
import PageHeader from '../../components/common/PageHeader.jsx';
import Card from '../../components/common/Card.jsx';
import Input from '../../components/common/Input.jsx';
import { SkeletonCard } from '../../components/common/Skeleton.jsx';
import { notifyError, notifySuccess } from '../../utils/toast';
import { getErrorMessage } from '../../services/api';

export default function AdminSettings() {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminService
      .getSettings()
      .then((res) => setSettings(res.data.settings))
      .catch((err) => notifyError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (key, value) => setSettings((prev) => ({ ...prev, [key]: value }));

  const save = async () => {
    setSaving(true);
    try {
      const res = await adminService.updateSettings(settings);
      setSettings(res.data.settings);
      notifySuccess('Settings updated.');
    } catch (err) {
      notifyError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading || !settings) return <SkeletonCard />;

  return (
    <div className="space-y-6">
      <PageHeader title="Platform Settings" subtitle="Configure global platform behavior." />

      <Card title="General">
        <div className="space-y-4 max-w-md">
          <Input label="Platform name" value={settings.platformName} onChange={(e) => handleChange('platformName', e.target.value)} />

          <label className="flex items-center justify-between py-2">
            <span className="text-sm text-slate-700 dark:text-slate-200">Allow student self-registration</span>
            <input type="checkbox" checked={settings.allowSelfRegistration} onChange={(e) => handleChange('allowSelfRegistration', e.target.checked)} className="h-4 w-4 rounded border-slate-300" />
          </label>

          <label className="flex items-center justify-between py-2">
            <span className="text-sm text-slate-700 dark:text-slate-200">Maintenance mode</span>
            <input type="checkbox" checked={settings.maintenanceMode} onChange={(e) => handleChange('maintenanceMode', e.target.checked)} className="h-4 w-4 rounded border-slate-300" />
          </label>

          <div className="grid grid-cols-2 gap-4">
            <Input label="Medium risk threshold" type="number" value={settings.riskThresholdMedium} onChange={(e) => handleChange('riskThresholdMedium', Number(e.target.value))} />
            <Input label="High risk threshold" type="number" value={settings.riskThresholdHigh} onChange={(e) => handleChange('riskThresholdHigh', Number(e.target.value))} />
          </div>

          <button className="btn-primary" onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save Settings'}</button>
        </div>
      </Card>
    </div>
  );
}
