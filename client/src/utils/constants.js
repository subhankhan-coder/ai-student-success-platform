export const ROLES = {
  STUDENT: 'student',
  ADVISOR: 'advisor',
  FACULTY: 'faculty',
  ADMIN: 'admin',
};

export const ROLE_LABELS = {
  [ROLES.STUDENT]: 'Student',
  [ROLES.ADVISOR]: 'Advisor',
  [ROLES.FACULTY]: 'Faculty',
  [ROLES.ADMIN]: 'Administrator',
};

export const ROLE_HOME = {
  [ROLES.STUDENT]: '/student/dashboard',
  [ROLES.ADVISOR]: '/advisor/dashboard',
  [ROLES.FACULTY]: '/faculty/dashboard',
  [ROLES.ADMIN]: '/admin/dashboard',
};

export const RISK_COLORS = {
  low: { bg: 'bg-emerald-100 dark:bg-emerald-900/40', text: 'text-emerald-700 dark:text-emerald-300', dot: 'bg-emerald-500' },
  medium: { bg: 'bg-amber-100 dark:bg-amber-900/40', text: 'text-amber-700 dark:text-amber-300', dot: 'bg-amber-500' },
  high: { bg: 'bg-red-100 dark:bg-red-900/40', text: 'text-red-700 dark:text-red-300', dot: 'bg-red-500' },
};

export const COURSE_CATALOG = [
  'Python', 'Java', 'JavaScript', 'React', 'Node.js', 'SQL', 'MongoDB',
  'Power BI', 'Machine Learning', 'Artificial Intelligence', 'Cloud Computing',
  'AWS', 'Data Analytics', 'Data Science',
];
