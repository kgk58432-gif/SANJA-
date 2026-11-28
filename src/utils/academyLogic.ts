import type {
  AttendanceRecord,
  CourseCategory,
  CourseRecord,
  ExamRecord,
  ExamResultRecord,
  FeeRecord,
  LearningMode,
} from '../types/academy';

export interface RegistrationPayload {
  fullName: string;
  guardianName: string;
  phone: string;
  email: string;
  dateOfBirth: string;
  address: string;
  password: string;
  confirmPassword: string;
  courseId: string;
  learningMode: LearningMode | '';
}

export interface ValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof RegistrationPayload, string>>;
}

export function validateStudentRegistration(input: RegistrationPayload): ValidationResult {
  const errors: Partial<Record<keyof RegistrationPayload, string>> = {};

  if (!input.fullName.trim() || input.fullName.trim().length < 3) {
    errors.fullName = 'Full name must be at least 3 characters.';
  }
  if (!input.guardianName.trim() || input.guardianName.trim().length < 3) {
    errors.guardianName = 'Guardian name must be at least 3 characters.';
  }

  const cleanedPhone = input.phone.replace(/[\s()-]/g, '');
  if (!/^\+?\d{10,15}$/.test(cleanedPhone)) {
    errors.phone = 'Enter a valid phone number (10 to 15 digits).';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(input.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }

  if (!input.dateOfBirth) {
    errors.dateOfBirth = 'Date of birth is required.';
  } else {
    const dob = new Date(input.dateOfBirth);
    const today = new Date();
    if (Number.isNaN(dob.getTime()) || dob >= today) {
      errors.dateOfBirth = 'Date of birth must be in the past.';
    }
  }

  if (!input.address.trim() || input.address.trim().length < 5) {
    errors.address = 'Complete residential address is required.';
  }

  if (!input.password || input.password.length < 8) {
    errors.password = 'Password must be at least 8 characters.';
  }

  if (input.confirmPassword !== input.password) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  if (!input.courseId) {
    errors.courseId = 'Please select a course.';
  }

  if (!input.learningMode) {
    errors.learningMode = 'Please select a learning mode.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function computeLetterGrade(percentage: number): string {
  if (percentage >= 90) return 'A+';
  if (percentage >= 80) return 'A';
  if (percentage >= 70) return 'B';
  if (percentage >= 60) return 'C';
  if (percentage >= 50) return 'D';
  return 'F';
}

export function gradeMcqExam(
  exam: ExamRecord,
  studentId: string,
  answers: Record<string, number>,
  submittedAt: string = new Date().toISOString()
): ExamResultRecord {
  const totalMarks = exam.questions.length;
  let score = 0;

  for (const question of exam.questions) {
    if (answers[question.id] === question.correctIndex) {
      score += 1;
    }
  }

  const percentage = totalMarks > 0 ? Math.round((score / totalMarks) * 100) : 0;
  const passed = percentage >= exam.passingPercentage;

  return {
    id: `res-${exam.id}-${studentId}-${Date.now()}`,
    examId: exam.id,
    studentId,
    courseId: exam.courseId,
    score,
    totalMarks,
    percentage,
    passed,
    grade: computeLetterGrade(percentage),
    answers: { ...answers },
    submittedAt,
  };
}

export interface AttendanceSummary {
  total: number;
  present: number;
  late: number;
  absent: number;
  percentage: number;
}

export function calculateAttendanceSummary(records: AttendanceRecord[]): AttendanceSummary {
  const total = records.length;
  if (total === 0) {
    return { total: 0, present: 0, late: 0, absent: 0, percentage: 0 };
  }

  let present = 0;
  let late = 0;
  let absent = 0;

  for (const r of records) {
    if (r.status === 'Present') present += 1;
    else if (r.status === 'Late') late += 1;
    else absent += 1;
  }

  // Late counts as 0.5 attended or full attended? Standard academy policy: Present + Late count as attended sessions
  const percentage = Math.round(((present + late) / total) * 100);
  return { total, present, late, absent, percentage };
}

export interface FeeSummary {
  totalBilled: number;
  totalPaid: number;
  totalPending: number;
  overdueCount: number;
}

export function calculateFeeSummary(records: FeeRecord[]): FeeSummary {
  let totalBilled = 0;
  let totalPaid = 0;
  let totalPending = 0;
  let overdueCount = 0;

  for (const r of records) {
    totalBilled += r.amount;
    if (r.status === 'Paid') {
      totalPaid += r.amount;
    } else {
      totalPending += r.amount;
      if (r.status === 'Overdue') overdueCount += 1;
    }
  }

  return { totalBilled, totalPaid, totalPending, overdueCount };
}

export function filterCourses(
  courses: CourseRecord[],
  options: {
    query?: string;
    category?: CourseCategory | 'All';
    mode?: LearningMode | 'All';
  }
): CourseRecord[] {
  const q = (options.query ?? '').trim().toLowerCase();
  const category = options.category ?? 'All';
  const mode = options.mode ?? 'All';

  return courses.filter((course) => {
    const matchesCategory = category === 'All' || course.category === category;
    const matchesMode = mode === 'All' || course.modes.includes(mode);
    const matchesQuery =
      q.length === 0 ||
      course.title.toLowerCase().includes(q) ||
      course.code.toLowerCase().includes(q) ||
      course.description.toLowerCase().includes(q) ||
      course.ageGroup.toLowerCase().includes(q);

    return matchesCategory && matchesMode && matchesQuery;
  });
}

export function formatCurrencyPKR(amount: number): string {
  return `PKR ${amount.toLocaleString('en-US')}`;
}
