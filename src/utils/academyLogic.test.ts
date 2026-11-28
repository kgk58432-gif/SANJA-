import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateAttendanceSummary,
  calculateFeeSummary,
  computeLetterGrade,
  filterCourses,
  gradeMcqExam,
  validateStudentRegistration,
} from './academyLogic';
import type { AttendanceRecord, CourseRecord, ExamRecord, FeeRecord } from '../types/academy';

test('validateStudentRegistration rejects mismatched passwords and invalid email', () => {
  const res = validateStudentRegistration({
    fullName: 'Ayesha Khan',
    guardianName: 'Tariq Khan',
    phone: '03001234567',
    email: 'not-an-email',
    dateOfBirth: '2008-05-12',
    address: 'House 14, Block B, Lahore',
    password: 'secret123',
    confirmPassword: 'different123',
    courseId: 'crs-ai',
    learningMode: 'Hybrid',
  });

  assert.equal(res.valid, false);
  assert.ok(res.errors.email);
  assert.ok(res.errors.confirmPassword);
});

test('validateStudentRegistration accepts valid student input', () => {
  const res = validateStudentRegistration({
    fullName: 'Hamza Raza',
    guardianName: 'Salman Raza',
    phone: '+92 301 9876543',
    email: 'hamza.raza@example.com',
    dateOfBirth: '2007-03-18',
    address: 'Street 9, Sector F-10, Islamabad',
    password: 'StrongPassword1',
    confirmPassword: 'StrongPassword1',
    courseId: 'crs-math',
    learningMode: 'Online',
  });

  assert.equal(res.valid, true);
  assert.deepEqual(res.errors, {});
});

test('gradeMcqExam calculates marks, percentage, grade, and pass status accurately', () => {
  const exam: ExamRecord = {
    id: 'ex-1',
    courseId: 'crs-prog',
    teacherId: 'tch-1',
    title: 'Programming Basics Quiz',
    durationMinutes: 15,
    passingPercentage: 60,
    published: true,
    scheduledDate: '2026-11-30',
    questions: [
      { id: 'q1', prompt: 'Q1', options: ['A', 'B', 'C', 'D'], correctIndex: 1 },
      { id: 'q2', prompt: 'Q2', options: ['A', 'B', 'C', 'D'], correctIndex: 0 },
      { id: 'q3', prompt: 'Q3', options: ['A', 'B', 'C', 'D'], correctIndex: 3 },
      { id: 'q4', prompt: 'Q4', options: ['A', 'B', 'C', 'D'], correctIndex: 2 },
    ],
  };

  const passResult = gradeMcqExam(exam, 'stu-1', { q1: 1, q2: 0, q3: 3, q4: 0 }, '2026-11-28T10:00:00Z');
  assert.equal(passResult.score, 3);
  assert.equal(passResult.totalMarks, 4);
  assert.equal(passResult.percentage, 75);
  assert.equal(passResult.passed, true);
  assert.equal(passResult.grade, 'B');

  const failResult = gradeMcqExam(exam, 'stu-1', { q1: 0, q2: 1, q3: 3, q4: 0 }, '2026-11-28T10:00:00Z');
  assert.equal(failResult.score, 1);
  assert.equal(failResult.percentage, 25);
  assert.equal(failResult.passed, false);
  assert.equal(failResult.grade, 'F');
});

test('computeLetterGrade maps boundary scores correctly', () => {
  assert.equal(computeLetterGrade(92), 'A+');
  assert.equal(computeLetterGrade(80), 'A');
  assert.equal(computeLetterGrade(70), 'B');
  assert.equal(computeLetterGrade(60), 'C');
  assert.equal(computeLetterGrade(50), 'D');
  assert.equal(computeLetterGrade(49), 'F');
});

test('calculateAttendanceSummary computes totals and percentage', () => {
  const records: AttendanceRecord[] = [
    { id: '1', studentId: 's1', courseId: 'c1', date: '2026-11-20', status: 'Present', mode: 'Online', markedBy: 't1' },
    { id: '2', studentId: 's1', courseId: 'c1', date: '2026-11-21', status: 'Present', mode: 'Online', markedBy: 't1' },
    { id: '3', studentId: 's1', courseId: 'c1', date: '2026-11-22', status: 'Late', mode: 'Physical', markedBy: 't1' },
    { id: '4', studentId: 's1', courseId: 'c1', date: '2026-11-23', status: 'Absent', mode: 'Physical', markedBy: 't1' },
  ];

  const summary = calculateAttendanceSummary(records);
  assert.equal(summary.total, 4);
  assert.equal(summary.present, 2);
  assert.equal(summary.late, 1);
  assert.equal(summary.absent, 1);
  assert.equal(summary.percentage, 75);
});

test('calculateFeeSummary separates paid, pending, and overdue totals', () => {
  const fees: FeeRecord[] = [
    { id: 'f1', studentId: 's1', courseId: 'c1', challanNo: 'CH-1', monthLabel: 'Oct', amount: 5000, dueDate: '2026-10-10', status: 'Paid' },
    { id: 'f2', studentId: 's1', courseId: 'c1', challanNo: 'CH-2', monthLabel: 'Nov', amount: 5000, dueDate: '2026-11-10', status: 'Pending' },
    { id: 'f3', studentId: 's1', courseId: 'c2', challanNo: 'CH-3', monthLabel: 'Oct', amount: 3500, dueDate: '2026-10-15', status: 'Overdue' },
  ];

  const summary = calculateFeeSummary(fees);
  assert.equal(summary.totalBilled, 13500);
  assert.equal(summary.totalPaid, 5000);
  assert.equal(summary.totalPending, 8500);
  assert.equal(summary.overdueCount, 1);
});

test('filterCourses filters by query, category, and mode', () => {
  const courses: CourseRecord[] = [
    {
      id: 'c1',
      code: 'SA-AI',
      title: 'Artificial Intelligence',
      category: 'Technology & AI',
      ageGroup: 'Ages 14+',
      duration: '16 Weeks',
      monthlyFee: 8500,
      modes: ['Online', 'Hybrid'],
      description: 'Applied machine learning and generative AI workflows.',
      teacherId: 't1',
      enrolledCount: 40,
      active: true,
    },
    {
      id: 'c2',
      code: 'SA-ENG',
      title: 'English Language',
      category: 'Languages',
      ageGroup: 'All Ages',
      duration: '12 Weeks',
      monthlyFee: 4500,
      modes: ['Physical'],
      description: 'Spoken and written fluency.',
      teacherId: 't2',
      enrolledCount: 30,
      active: true,
    },
  ];

  assert.equal(filterCourses(courses, { category: 'Technology & AI' }).length, 1);
  assert.equal(filterCourses(courses, { mode: 'Physical' }).length, 1);
  assert.equal(filterCourses(courses, { query: 'machine learning' }).length, 1);
  assert.equal(filterCourses(courses, { query: 'nonexistent' }).length, 0);
});
