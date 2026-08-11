import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import useAuth from './hooks/useAuth.js';
import { ROLE_HOME } from './utils/constants';
import ErrorBoundary from './components/common/ErrorBoundary.jsx';
import Loader from './components/common/Loader.jsx';
import ProtectedRoute from './routes/ProtectedRoute.jsx';
import RoleRoute from './routes/RoleRoute.jsx';
import AuthLayout from './layouts/AuthLayout.jsx';
import DashboardLayout from './layouts/DashboardLayout.jsx';

const RolePicker = lazy(() => import('./pages/auth/RolePicker.jsx'));
const Login = lazy(() => import('./pages/auth/Login.jsx'));
const Register = lazy(() => import('./pages/auth/Register.jsx'));
const ForgotPassword = lazy(() => import('./pages/auth/ForgotPassword.jsx'));
const ResetPassword = lazy(() => import('./pages/auth/ResetPassword.jsx'));

const NotFound = lazy(() => import('./pages/errors/NotFound.jsx'));
const ServerError = lazy(() => import('./pages/errors/ServerError.jsx'));

// Student
const StudentDashboard = lazy(() => import('./pages/student/Dashboard.jsx'));
const StudentPerformance = lazy(() => import('./pages/student/Performance.jsx'));
const StudentAttendance = lazy(() => import('./pages/student/Attendance.jsx'));
const StudentAssignments = lazy(() => import('./pages/student/Assignments.jsx'));
const StudentCourses = lazy(() => import('./pages/student/Courses.jsx'));
const StudentStudyPlanner = lazy(() => import('./pages/student/StudyPlanner.jsx'));
const StudentRoadmap = lazy(() => import('./pages/student/LearningRoadmap.jsx'));
const StudentCertificates = lazy(() => import('./pages/student/Certificates.jsx'));
const StudentAIHub = lazy(() => import('./pages/student/AIHub.jsx'));
const StudentNotifications = lazy(() => import('./pages/student/Notifications.jsx'));
const StudentProfile = lazy(() => import('./pages/student/Profile.jsx'));
const StudentSettings = lazy(() => import('./pages/student/Settings.jsx'));

// Advisor
const AdvisorDashboard = lazy(() => import('./pages/advisor/Dashboard.jsx'));
const AdvisorStudentList = lazy(() => import('./pages/advisor/StudentList.jsx'));
const AdvisorStudentDetail = lazy(() => import('./pages/advisor/StudentDetail.jsx'));
const AdvisorRisk = lazy(() => import('./pages/advisor/RiskPrediction.jsx'));
const AdvisorPerfAnalytics = lazy(() => import('./pages/advisor/PerformanceAnalytics.jsx'));
const AdvisorAttendanceAnalytics = lazy(() => import('./pages/advisor/AttendanceAnalytics.jsx'));
const AdvisorMeetings = lazy(() => import('./pages/advisor/MeetingScheduler.jsx'));
const AdvisorReports = lazy(() => import('./pages/advisor/Reports.jsx'));
const AdvisorNotifications = lazy(() => import('./pages/advisor/Notifications.jsx'));
const AdvisorProfile = lazy(() => import('./pages/advisor/Profile.jsx'));

// Faculty
const FacultyDashboard = lazy(() => import('./pages/faculty/Dashboard.jsx'));
const FacultyCoursePerformance = lazy(() => import('./pages/faculty/CoursePerformance.jsx'));
const FacultyAttendance = lazy(() => import('./pages/faculty/AttendanceReports.jsx'));
const FacultyAssignments = lazy(() => import('./pages/faculty/AssignmentReports.jsx'));
const FacultyGrades = lazy(() => import('./pages/faculty/GradeAnalytics.jsx'));
const FacultyNotifications = lazy(() => import('./pages/faculty/Notifications.jsx'));
const FacultyProfile = lazy(() => import('./pages/faculty/Profile.jsx'));

// Admin
const AdminDashboard = lazy(() => import('./pages/admin/Dashboard.jsx'));
const AdminUsers = lazy(() => import('./pages/admin/UserManagement.jsx'));
const AdminCourses = lazy(() => import('./pages/admin/CourseManagement.jsx'));
const AdminReports = lazy(() => import('./pages/admin/Reports.jsx'));
const AdminAnalytics = lazy(() => import('./pages/admin/Analytics.jsx'));
const AdminNotifications = lazy(() => import('./pages/admin/Notifications.jsx'));
const AdminSettings = lazy(() => import('./pages/admin/Settings.jsx'));
const AdminProfile = lazy(() => import('./pages/admin/Profile.jsx'));

function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <Loader fullscreen />;
  return <Navigate to={user ? ROLE_HOME[user.role] : '/login'} replace />;
}

export default function App() {
  return (
    <ErrorBoundary>
      <Toaster position="top-right" toastOptions={{ duration: 3500 }} />
      <Suspense fallback={<Loader fullscreen />}>
        <Routes>
          <Route path="/" element={<HomeRedirect />} />

          <Route element={<AuthLayout />}>
            <Route path="/login" element={<RolePicker />} />
            <Route path="/login/:role" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password/:token" element={<ResetPassword />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route element={<RoleRoute roles={['student']} />}>
              <Route element={<DashboardLayout />}>
                <Route path="/student/dashboard" element={<StudentDashboard />} />
                <Route path="/student/performance" element={<StudentPerformance />} />
                <Route path="/student/attendance" element={<StudentAttendance />} />
                <Route path="/student/assignments" element={<StudentAssignments />} />
                <Route path="/student/courses" element={<StudentCourses />} />
                <Route path="/student/study-planner" element={<StudentStudyPlanner />} />
                <Route path="/student/roadmap" element={<StudentRoadmap />} />
                <Route path="/student/certificates" element={<StudentCertificates />} />
                <Route path="/student/ai-hub" element={<StudentAIHub />} />
                <Route path="/student/notifications" element={<StudentNotifications />} />
                <Route path="/student/profile" element={<StudentProfile />} />
                <Route path="/student/settings" element={<StudentSettings />} />
              </Route>
            </Route>

            <Route element={<RoleRoute roles={['advisor']} />}>
              <Route element={<DashboardLayout />}>
                <Route path="/advisor/dashboard" element={<AdvisorDashboard />} />
                <Route path="/advisor/students" element={<AdvisorStudentList />} />
                <Route path="/advisor/students/:id" element={<AdvisorStudentDetail />} />
                <Route path="/advisor/risk" element={<AdvisorRisk />} />
                <Route path="/advisor/analytics/performance" element={<AdvisorPerfAnalytics />} />
                <Route path="/advisor/analytics/attendance" element={<AdvisorAttendanceAnalytics />} />
                <Route path="/advisor/meetings" element={<AdvisorMeetings />} />
                <Route path="/advisor/reports" element={<AdvisorReports />} />
                <Route path="/advisor/notifications" element={<AdvisorNotifications />} />
                <Route path="/advisor/profile" element={<AdvisorProfile />} />
              </Route>
            </Route>

            <Route element={<RoleRoute roles={['faculty']} />}>
              <Route element={<DashboardLayout />}>
                <Route path="/faculty/dashboard" element={<FacultyDashboard />} />
                <Route path="/faculty/courses" element={<FacultyCoursePerformance />} />
                <Route path="/faculty/attendance" element={<FacultyAttendance />} />
                <Route path="/faculty/assignments" element={<FacultyAssignments />} />
                <Route path="/faculty/grades" element={<FacultyGrades />} />
                <Route path="/faculty/notifications" element={<FacultyNotifications />} />
                <Route path="/faculty/profile" element={<FacultyProfile />} />
              </Route>
            </Route>

            <Route element={<RoleRoute roles={['admin']} />}>
              <Route element={<DashboardLayout />}>
                <Route path="/admin/dashboard" element={<AdminDashboard />} />
                <Route path="/admin/users" element={<AdminUsers />} />
                <Route path="/admin/courses" element={<AdminCourses />} />
                <Route path="/admin/reports" element={<AdminReports />} />
                <Route path="/admin/analytics" element={<AdminAnalytics />} />
                <Route path="/admin/notifications" element={<AdminNotifications />} />
                <Route path="/admin/settings" element={<AdminSettings />} />
                <Route path="/admin/profile" element={<AdminProfile />} />
              </Route>
            </Route>
          </Route>

          <Route path="/server-error" element={<ServerError />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}
