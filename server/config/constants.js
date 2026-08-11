const ROLES = Object.freeze({
  STUDENT: 'student',
  ADVISOR: 'advisor',
  FACULTY: 'faculty',
  ADMIN: 'admin',
});

const RISK_LEVELS = Object.freeze({
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
});

const COURSE_CATALOG = [
  'Python', 'Java', 'JavaScript', 'React', 'Node.js', 'SQL', 'MongoDB',
  'Power BI', 'Machine Learning', 'Artificial Intelligence', 'Cloud Computing',
  'AWS', 'Data Analytics', 'Data Science',
];

module.exports = { ROLES, RISK_LEVELS, COURSE_CATALOG };
