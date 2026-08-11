import { useEffect, useMemo, useState } from 'react';
import studentService from '../../services/studentService';
import courseService from '../../services/courseService';
import PageHeader from '../../components/common/PageHeader.jsx';
import Card from '../../components/common/Card.jsx';
import Badge from '../../components/common/Badge.jsx';
import SearchBar from '../../components/common/SearchBar.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { SkeletonGrid } from '../../components/common/Skeleton.jsx';
import { notifyError, notifySuccess } from '../../utils/toast';
import { getErrorMessage } from '../../services/api';
import { BookOpen, Plus } from 'lucide-react';

export default function StudentCourses() {
  const [enrolled, setEnrolled] = useState([]);
  const [allCourses, setAllCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [enrolling, setEnrolling] = useState(null);

  const load = () => {
    Promise.all([studentService.getCourses(), courseService.list({ limit: 50 })])
      .then(([myRes, allRes]) => {
        setEnrolled(myRes.data.courses);
        setAllCourses(allRes.data.courses);
      })
      .catch((err) => notifyError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const enrolledIds = new Set(enrolled.map((c) => c._id));
  const available = useMemo(
    () => allCourses.filter((c) => !enrolledIds.has(c._id) && c.title.toLowerCase().includes(search.toLowerCase())),
    [allCourses, enrolled, search]
  );

  const handleEnroll = async (courseId) => {
    setEnrolling(courseId);
    try {
      await studentService.enroll(courseId);
      notifySuccess('Enrolled successfully!');
      load();
    } catch (err) {
      notifyError(getErrorMessage(err));
    } finally {
      setEnrolling(null);
    }
  };

  if (loading) return <SkeletonGrid count={6} />;

  return (
    <div className="space-y-8">
      <PageHeader title="My Courses" subtitle="Courses you're currently enrolled in." />

      {enrolled.length === 0 ? (
        <Card><EmptyState icon={BookOpen} title="No courses yet" message="Browse available courses below to get started." /></Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {enrolled.map((c) => (
            <Card key={c._id}>
              <Badge variant="info">{c.category}</Badge>
              <h3 className="font-semibold mt-2 text-slate-900 dark:text-slate-100">{c.title}</h3>
              <p className="text-xs text-slate-400 mt-1">{c.code} &middot; {c.credits} credits &middot; {c.level}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-3 line-clamp-2">{c.description}</p>
              <p className="text-xs text-slate-400 mt-3">Instructor: {c.instructor?.user?.name || 'TBD'}</p>
            </Card>
          ))}
        </div>
      )}

      <div>
        <PageHeader title="Browse Courses" subtitle="Explore and enroll in more courses." actions={<SearchBar value={search} onChange={setSearch} placeholder="Search courses…" className="w-64" />} />
        {available.length === 0 ? (
          <Card><EmptyState title="No courses found" /></Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {available.map((c) => (
              <Card key={c._id}>
                <Badge variant="neutral">{c.category}</Badge>
                <h3 className="font-semibold mt-2 text-slate-900 dark:text-slate-100">{c.title}</h3>
                <p className="text-xs text-slate-400 mt-1">{c.code} &middot; {c.credits} credits &middot; {c.level}</p>
                <button
                  className="btn-primary w-full mt-4 text-sm"
                  onClick={() => handleEnroll(c._id)}
                  disabled={enrolling === c._id}
                >
                  {enrolling === c._id ? 'Enrolling…' : <><Plus size={14} /> Enroll</>}
                </button>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
