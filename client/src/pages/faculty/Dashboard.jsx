import { useEffect, useState } from 'react';
import { GraduationCap, Users, TrendingUp } from 'lucide-react';
import facultyService from '../../services/facultyService';
import PageHeader from '../../components/common/PageHeader.jsx';
import StatCard from '../../components/common/StatCard.jsx';
import Card from '../../components/common/Card.jsx';
import Badge from '../../components/common/Badge.jsx';
import ProgressBar from '../../components/common/ProgressBar.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { SkeletonGrid } from '../../components/common/Skeleton.jsx';
import { notifyError } from '../../utils/toast';
import { getErrorMessage } from '../../services/api';
import useAuth from '../../hooks/useAuth.js';

export default function FacultyDashboard() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    facultyService
      .getCoursePerformance()
      .then((res) => setCourses(res.data.courses))
      .catch((err) => notifyError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <SkeletonGrid count={3} />;

  const totalStudents = courses.reduce((s, c) => s + c.enrolledCount, 0);
  const avgProgress = courses.length ? Math.round(courses.reduce((s, c) => s + c.avgProgress, 0) / courses.length) : 0;

  return (
    <div className="space-y-6">
      <PageHeader title={`Welcome, ${user?.name?.split(' ')[0]}`} subtitle="Overview of the courses you teach." />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard icon={GraduationCap} label="Courses Taught" value={courses.length} accent="primary" />
        <StatCard icon={Users} label="Total Students" value={totalStudents} accent="emerald" />
        <StatCard icon={TrendingUp} label="Avg. Progress" value={`${avgProgress}%`} accent="amber" />
      </div>

      <Card title="Your Courses">
        {courses.length === 0 ? (
          <EmptyState title="No courses assigned yet" />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {courses.map(({ course, enrolledCount, avgProgress: progress }) => (
              <div key={course._id} className="p-4 rounded-lg border border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between mb-2">
                  <Badge variant="info">{course.category}</Badge>
                  <span className="text-xs text-slate-400">{enrolledCount} students</span>
                </div>
                <h4 className="font-medium text-slate-900 dark:text-slate-100">{course.title}</h4>
                <p className="text-xs text-slate-400 mb-2">{course.code}</p>
                <ProgressBar value={progress} />
                <p className="text-xs text-slate-400 mt-1">{progress}% average progress</p>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
