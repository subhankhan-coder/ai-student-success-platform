import { useEffect, useState } from 'react';
import { Plus, Trash2, Edit2, BookOpen } from 'lucide-react';
import courseService from '../../services/courseService';
import PageHeader from '../../components/common/PageHeader.jsx';
import Card from '../../components/common/Card.jsx';
import SearchBar from '../../components/common/SearchBar.jsx';
import Badge from '../../components/common/Badge.jsx';
import Modal from '../../components/common/Modal.jsx';
import Input from '../../components/common/Input.jsx';
import Select from '../../components/common/Select.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { SkeletonGrid } from '../../components/common/Skeleton.jsx';
import useDebounce from '../../hooks/useDebounce.js';
import { notifyError, notifySuccess } from '../../utils/toast';
import { getErrorMessage } from '../../services/api';
import { COURSE_CATALOG } from '../../utils/constants';

const LEVEL_OPTIONS = ['Beginner', 'Intermediate', 'Advanced'].map((l) => ({ value: l, label: l }));
const EMPTY_FORM = { title: '', code: '', category: '', description: '', level: 'Beginner', credits: 3, durationWeeks: 8 };

export default function CourseManagement() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = () => {
    setLoading(true);
    courseService
      .list({ search: debouncedSearch, limit: 50 })
      .then((res) => setCourses(res.data.courses))
      .catch((err) => notifyError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(load, [debouncedSearch]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (course) => {
    setEditing(course);
    setForm({
      title: course.title, code: course.code, category: course.category, description: course.description,
      level: course.level, credits: course.credits, durationWeeks: course.durationWeeks,
    });
    setModalOpen(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await courseService.update(editing._id, form);
        notifySuccess('Course updated.');
      } else {
        await courseService.create(form);
        notifySuccess('Course created.');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      notifyError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await courseService.remove(deleteTarget._id);
      notifySuccess('Course removed.');
      setDeleteTarget(null);
      load();
    } catch (err) {
      notifyError(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Course Management"
        subtitle="Add, edit, and manage the course catalog."
        actions={
          <div className="flex gap-2">
            <SearchBar value={search} onChange={setSearch} placeholder="Search courses…" className="w-56" />
            <button className="btn-primary" onClick={openCreate}><Plus size={16} /> New Course</button>
          </div>
        }
      />

      {loading ? (
        <SkeletonGrid count={6} />
      ) : courses.length === 0 ? (
        <Card><EmptyState icon={BookOpen} title="No courses found" /></Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {courses.map((c) => (
            <Card key={c._id}>
              <div className="flex items-start justify-between">
                <Badge variant="info">{c.category}</Badge>
                <div className="flex gap-2">
                  <button onClick={() => openEdit(c)} className="text-slate-400 hover:text-primary-600"><Edit2 size={15} /></button>
                  <button onClick={() => setDeleteTarget(c)} className="text-slate-400 hover:text-red-500"><Trash2 size={15} /></button>
                </div>
              </div>
              <h3 className="font-semibold mt-2 text-slate-900 dark:text-slate-100">{c.title}</h3>
              <p className="text-xs text-slate-400 mt-1">{c.code} &middot; {c.credits} credits &middot; {c.level}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-3 line-clamp-2">{c.description}</p>
              <p className="text-xs text-slate-400 mt-3">{c.enrolledCount} enrolled &middot; Instructor: {c.instructor?.user?.name || 'Unassigned'}</p>
            </Card>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Course' : 'Create Course'}>
        <form onSubmit={submit} className="space-y-4">
          <Select label="Course title" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} options={COURSE_CATALOG.map((c) => ({ value: c, label: c }))} placeholder="Select a title" />
          <Input label="Course code" value={form.code} onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))} placeholder="e.g. PYT101" />
          <Input label="Category" value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} placeholder="e.g. Programming" />
          <div>
            <label className="label">Description</label>
            <textarea className="input" rows={3} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Select label="Level" value={form.level} onChange={(e) => setForm((f) => ({ ...f, level: e.target.value }))} options={LEVEL_OPTIONS} />
            <Input label="Credits" type="number" value={form.credits} onChange={(e) => setForm((f) => ({ ...f, credits: e.target.value }))} />
            <Input label="Weeks" type="number" value={form.durationWeeks} onChange={(e) => setForm((f) => ({ ...f, durationWeeks: e.target.value }))} />
          </div>
          <button type="submit" className="btn-primary w-full" disabled={saving}>{saving ? 'Saving…' : editing ? 'Save Changes' : 'Create Course'}</button>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Remove course"
        message={`Remove ${deleteTarget?.title} from the active catalog?`}
        confirmLabel="Remove"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
