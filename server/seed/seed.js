require('dotenv').config();
const {
  User, Student, Faculty, Advisor, Course, Assignment, Attendance,
  Notification, StudyPlan, Performance, RiskPrediction, Certificate, AdvisorNote, Meeting,
} = require('../models');
const { ROLES, COURSE_CATALOG } = require('../config/constants');
const { predictRisk } = require('../services/riskService');

const FIRST_NAMES = ['Ava', 'Liam', 'Noah', 'Emma', 'Olivia', 'Mia', 'Ethan', 'Sophia', 'Lucas', 'Isabella', 'Mason', 'Amelia', 'Logan', 'Harper', 'Elijah', 'Evelyn', 'James', 'Abigail', 'Benjamin', 'Ella'];
const LAST_NAMES = ['Johnson', 'Williams', 'Brown', 'Davis', 'Miller', 'Wilson', 'Moore', 'Taylor', 'Anderson', 'Thomas', 'Jackson', 'White', 'Harris', 'Martin', 'Thompson', 'Garcia', 'Martinez', 'Robinson', 'Clark', 'Lewis'];

const rand = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

// Biases each student's simulated attendance/quiz/assignment/engagement numbers so the
// seeded cohort shows a realistic spread of risk levels instead of everyone landing "low risk".
const RISK_ARCHETYPES = {
  strong: { presentProb: 0.9, quiz: [78, 100], submitProb: 0.92, assignmentScore: [75, 100], engagement: [70, 100] },
  medium: { presentProb: 0.72, quiz: [58, 85], submitProb: 0.72, assignmentScore: [55, 85], engagement: [45, 75] },
  high: { presentProb: 0.48, quiz: [30, 62], submitProb: 0.42, assignmentScore: [30, 62], engagement: [15, 45] },
};
const archetypeFor = (i) => (i % 5 === 0 ? 'high' : i % 5 === 1 ? 'medium' : 'strong');

const CATEGORY_MAP = {
  Python: 'Programming', Java: 'Programming', JavaScript: 'Programming', React: 'Web Development',
  'Node.js': 'Web Development', SQL: 'Database', MongoDB: 'Database', 'Power BI': 'Data Analytics',
  'Machine Learning': 'AI & ML', 'Artificial Intelligence': 'AI & ML', 'Cloud Computing': 'Cloud',
  AWS: 'Cloud', 'Data Analytics': 'Data Analytics', 'Data Science': 'AI & ML',
};

const isEmpty = async () => (await User.countDocuments()) === 0;

async function seedDatabase() {
  if (!(await isEmpty())) {
    console.log('[seed] Data already present — skipping seed.');
    return;
  }

  console.log('[seed] Seeding dummy demonstration data...');

  // --- Admin ---
  const adminUser = await User.create({
    name: 'Alex Morgan', email: 'admin@platform.edu', password: 'Admin@12345', role: ROLES.ADMIN, phone: '555-0100',
  });

  // --- Faculty (4) ---
  const facultyDocs = [];
  for (let i = 0; i < 4; i += 1) {
    const name = `${rand(FIRST_NAMES)} ${rand(LAST_NAMES)}`;
    const user = await User.create({
      name, email: `faculty${i + 1}@platform.edu`, password: 'Faculty@123', role: ROLES.FACULTY, phone: `555-02${i}0`,
    });
    const faculty = await Faculty.create({
      user: user._id, facultyId: `FAC${1001 + i}`, department: rand(['Computer Science', 'Data Science', 'Information Systems']), title: 'Professor',
    });
    facultyDocs.push(faculty);
  }

  // --- Advisors (2) ---
  const advisorDocs = [];
  for (let i = 0; i < 2; i += 1) {
    const name = `${rand(FIRST_NAMES)} ${rand(LAST_NAMES)}`;
    const user = await User.create({
      name, email: `advisor${i + 1}@platform.edu`, password: 'Advisor@123', role: ROLES.ADVISOR, phone: `555-03${i}0`,
    });
    const advisor = await Advisor.create({ user: user._id, advisorId: `ADV${2001 + i}`, department: 'Academic Advising' });
    advisorDocs.push(advisor);
  }

  // --- Courses (from catalog) ---
  const courseDocs = [];
  for (let i = 0; i < COURSE_CATALOG.length; i += 1) {
    const title = COURSE_CATALOG[i];
    const instructor = facultyDocs[i % facultyDocs.length];
    const course = await Course.create({
      title,
      code: `${title.replace(/[^A-Z]/gi, '').slice(0, 3).toUpperCase()}${100 + i}`,
      category: CATEGORY_MAP[title] || 'General',
      description: `Comprehensive coursework covering core and applied concepts in ${title}.`,
      level: rand(['Beginner', 'Intermediate', 'Advanced']),
      durationWeeks: rand([6, 8, 10, 12]),
      credits: rand([2, 3, 4]),
      instructor: instructor._id,
      syllabus: Array.from({ length: 4 }, (_, w) => ({ week: w + 1, topic: `${title} — Module ${w + 1}` })),
    });
    courseDocs.push(course);
    instructor.coursesTaught.push(course._id);
    await instructor.save();
  }

  // --- Students (18) ---
  const studentDocs = [];
  for (let i = 0; i < 18; i += 1) {
    const first = rand(FIRST_NAMES);
    const last = rand(LAST_NAMES);
    const user = await User.create({
      name: `${first} ${last}`,
      email: `student${i + 1}@platform.edu`,
      password: 'Student@123',
      role: ROLES.STUDENT,
      phone: `555-04${String(i).padStart(2, '0')}`,
    });
    const advisor = advisorDocs[i % advisorDocs.length];
    const enrolledCourses = [];
    const courseCount = randInt(3, 5);
    const shuffled = [...courseDocs].sort(() => 0.5 - Math.random());
    for (let c = 0; c < courseCount; c += 1) enrolledCourses.push(shuffled[c]._id);

    const student = await Student.create({
      user: user._id,
      studentId: `STU${3001 + i}`,
      program: rand(['Computer Science', 'Data Science', 'Information Technology', 'Business Analytics']),
      year: randInt(1, 4),
      advisor: advisor._id,
      enrolledCourses,
      gpa: Number((randInt(20, 40) / 10).toFixed(2)),
      careerGoal: rand(['Software Engineer', 'Data Analyst', 'Cloud Engineer', 'ML Engineer', 'Product Manager']),
      skills: [rand(['Python', 'SQL', 'Excel']), rand(['Communication', 'Teamwork', 'Leadership'])],
    });

    advisor.assignedStudents.push(student._id);
    await advisor.save();

    shuffled.slice(0, courseCount).forEach((course) => { course.enrolledCount += 1; });

    studentDocs.push({ student, enrolledCourses: shuffled.slice(0, courseCount), archetype: archetypeFor(i) });
  }
  await Promise.all(courseDocs.map((c) => c.save()));

  // --- Assignments, Attendance, Performance, Risk, Notifications, Study Plans, Certificates ---
  const assignmentsByCourse = {};

  for (const course of courseDocs) {
    const assignments = [];
    for (let a = 0; a < 3; a += 1) {
      const assignment = await Assignment.create({
        course: course._id,
        title: `${course.title} Assignment ${a + 1}`,
        description: `Apply concepts from module ${a + 1} of ${course.title}.`,
        dueDate: new Date(Date.now() + (a - 1) * 7 * 24 * 60 * 60 * 1000),
        maxScore: 100,
        submissions: [],
      });
      assignments.push(assignment);
    }
    assignmentsByCourse[course._id] = assignments;
  }

  for (const { student, enrolledCourses, archetype } of studentDocs) {
    let totalAssignmentScorePct = 0;
    let assignmentCount = 0;
    const riskInputsPerCourse = [];
    const profile = RISK_ARCHETYPES[archetype];

    for (const course of enrolledCourses) {
      // Attendance: last 15 sessions
      let presentCount = 0;
      for (let d = 15; d >= 1; d -= 1) {
        const status = Math.random() < profile.presentProb ? 'present' : rand(['absent', 'late', 'excused']);
        if (status === 'present') presentCount += 1;
        await Attendance.create({
          student: student._id,
          course: course._id,
          date: new Date(Date.now() - d * 2 * 24 * 60 * 60 * 1000),
          status,
        });
      }
      const attendanceRate = (presentCount / 15) * 100;

      // Assignments: grade each submission
      const assignments = assignmentsByCourse[course._id];
      let submittedCount = 0;
      let scoreSum = 0;
      for (const assignment of assignments) {
        const submitted = Math.random() < profile.submitProb;
        if (submitted) {
          const score = randInt(...profile.assignmentScore);
          scoreSum += score;
          submittedCount += 1;
          assignment.submissions.push({
            student: student._id,
            submittedAt: new Date(),
            score,
            status: 'graded',
            feedback: score >= 80 ? 'Great work!' : 'Review feedback and see me during office hours.',
          });
        } else {
          assignment.submissions.push({ student: student._id, status: 'missing' });
        }
      }
      const assignmentCompletionRate = (submittedCount / assignments.length) * 100;
      const avgAssignmentScore = submittedCount ? scoreSum / submittedCount : 0;
      totalAssignmentScorePct += assignmentCompletionRate;
      assignmentCount += 1;

      // Quiz / exam scores
      const quizScores = Array.from({ length: 3 }, (_, i) => ({
        title: `Quiz ${i + 1}`, score: randInt(...profile.quiz), maxScore: 100, date: new Date(Date.now() - (3 - i) * 5 * 24 * 60 * 60 * 1000),
      }));
      const examScores = [{ title: 'Midterm Exam', score: randInt(...profile.quiz), maxScore: 100, date: new Date() }];

      const avgQuiz = quizScores.reduce((s, q) => s + q.score, 0) / quizScores.length;
      const engagementScore = randInt(...profile.engagement);
      const progressPercent = Math.round((attendanceRate + avgQuiz + assignmentCompletionRate + engagementScore) / 4);

      await Performance.create({
        student: student._id,
        course: course._id,
        quizScores,
        examScores,
        assignmentCompletionRate: Math.round(assignmentCompletionRate),
        engagementScore,
        progressPercent,
        overallGrade: progressPercent >= 90 ? 'A' : progressPercent >= 80 ? 'B' : progressPercent >= 70 ? 'C' : progressPercent >= 60 ? 'D' : 'F',
      });

      riskInputsPerCourse.push({ attendanceRate, avgQuiz, assignmentCompletionRate, engagementScore });

      if (progressPercent >= 90 && Math.random() < 0.4) {
        await Certificate.create({ student: student._id, course: course._id, title: `${course.title} Completion Certificate` });
      }
    }

    // Risk prediction (averaged across enrolled courses)
    const n = riskInputsPerCourse.length || 1;
    const avg = riskInputsPerCourse.reduce(
      (acc, r) => ({
        attendanceRate: acc.attendanceRate + r.attendanceRate / n,
        avgQuizScore: acc.avgQuizScore + r.avgQuiz / n,
        assignmentCompletionRate: acc.assignmentCompletionRate + r.assignmentCompletionRate / n,
        engagementScore: acc.engagementScore + r.engagementScore / n,
      }),
      { attendanceRate: 0, avgQuizScore: 0, assignmentCompletionRate: 0, engagementScore: 0 }
    );
    const prediction = predictRisk(avg);
    await RiskPrediction.create({ student: student._id, ...prediction });

    // Notifications
    await Notification.create([
      { user: student.user, title: 'Welcome to the AI Student Success Platform', message: 'Explore your dashboard, courses, and AI Tutor to get started.', type: 'info' },
      { user: student.user, title: 'New assignment posted', message: 'A new assignment has been posted in one of your courses.', type: 'assignment' },
    ]);

    // Study plan
    await StudyPlan.create({
      student: student._id,
      title: `Weekly Study Plan — ${new Date().toLocaleDateString()}`,
      goals: ['Improve quiz scores', 'Stay current on assignments'],
      tasks: [
        { title: 'Review lecture notes for 30 minutes', priority: 'medium', completed: false },
        { title: 'Complete practice quiz', priority: 'high', completed: false },
        { title: 'Submit pending assignments', priority: 'high', completed: false },
      ],
      aiGenerated: false,
    });
  }

  await Promise.all(
    Object.values(assignmentsByCourse).flat().map((a) => a.save())
  );

  // Advisor notes + meetings (sample)
  for (const advisor of advisorDocs) {
    const myStudents = studentDocs
      .map((s) => s.student)
      .filter((s) => String(s.advisor) === String(advisor._id))
      .slice(0, 3);

    for (const student of myStudents) {
      await AdvisorNote.create({
        advisor: advisor._id, student: student._id, note: 'Initial check-in completed. Student is settling in well.', tag: 'general',
      });
      await Meeting.create({
        advisor: advisor._id,
        student: student._id,
        subject: 'Academic progress check-in',
        scheduledAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        duration: 30,
      });
    }
  }

  // Admin welcome notification
  await Notification.create({
    user: adminUser._id, title: 'Platform seeded', message: 'Demo data has been generated successfully.', type: 'system',
  });

  console.log('[seed] Done. Demo accounts (password shown for local/demo use only):');
  console.log('  Admin:    admin@platform.edu / Admin@12345');
  console.log('  Advisor:  advisor1@platform.edu / Advisor@123');
  console.log('  Faculty:  faculty1@platform.edu / Faculty@123');
  console.log('  Student:  student1@platform.edu / Student@123');
}

module.exports = { seedDatabase };

if (require.main === module) {
  const { connectDB, disconnectDB } = require('../config/db');
  connectDB()
    .then(seedDatabase)
    .then(() => disconnectDB())
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
