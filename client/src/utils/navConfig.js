import {
  LayoutDashboard, LineChart, CalendarCheck, ClipboardList, BookOpen, NotebookPen, Route,
  Award, Bot, Bell, User, Settings, Users, ShieldAlert, BarChart3, CalendarClock, FileText,
  GraduationCap, ClipboardCheck, PieChart, Building2,
} from 'lucide-react';
import { ROLES } from './constants';

export const NAV_CONFIG = {
  [ROLES.STUDENT]: [
    { to: '/student/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/student/performance', label: 'Academic Performance', icon: LineChart },
    { to: '/student/attendance', label: 'Attendance', icon: CalendarCheck },
    { to: '/student/assignments', label: 'Assignments', icon: ClipboardList },
    { to: '/student/courses', label: 'Courses', icon: BookOpen },
    { to: '/student/study-planner', label: 'Study Planner', icon: NotebookPen },
    { to: '/student/roadmap', label: 'Learning Roadmap', icon: Route },
    { to: '/student/certificates', label: 'Certificates', icon: Award },
    { to: '/student/ai-hub', label: 'AI Hub', icon: Bot },
    { to: '/student/notifications', label: 'Notifications', icon: Bell },
    { to: '/student/profile', label: 'Profile', icon: User },
    { to: '/student/settings', label: 'Settings', icon: Settings },
  ],
  [ROLES.ADVISOR]: [
    { to: '/advisor/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/advisor/students', label: 'Student List', icon: Users },
    { to: '/advisor/risk', label: 'Risk Prediction', icon: ShieldAlert },
    { to: '/advisor/analytics/performance', label: 'Performance Analytics', icon: BarChart3 },
    { to: '/advisor/analytics/attendance', label: 'Attendance Analytics', icon: PieChart },
    { to: '/advisor/meetings', label: 'Meeting Scheduler', icon: CalendarClock },
    { to: '/advisor/reports', label: 'Reports', icon: FileText },
    { to: '/advisor/notifications', label: 'Notifications', icon: Bell },
    { to: '/advisor/profile', label: 'Profile', icon: User },
  ],
  [ROLES.FACULTY]: [
    { to: '/faculty/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/faculty/courses', label: 'Course Performance', icon: GraduationCap },
    { to: '/faculty/attendance', label: 'Attendance Reports', icon: CalendarCheck },
    { to: '/faculty/assignments', label: 'Assignment Reports', icon: ClipboardCheck },
    { to: '/faculty/grades', label: 'Grade Analytics', icon: BarChart3 },
    { to: '/faculty/notifications', label: 'Notifications', icon: Bell },
    { to: '/faculty/profile', label: 'Profile', icon: User },
  ],
  [ROLES.ADMIN]: [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/users', label: 'User Management', icon: Users },
    { to: '/admin/courses', label: 'Course Management', icon: Building2 },
    { to: '/admin/reports', label: 'Reports', icon: FileText },
    { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
    { to: '/admin/notifications', label: 'Notifications', icon: Bell },
    { to: '/admin/settings', label: 'Settings', icon: Settings },
  ],
};
