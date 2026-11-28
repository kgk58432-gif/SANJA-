import React, { createContext, useContext, useEffect, useState } from 'react';
import { DEMO_ACCOUNTS, INITIAL_DEMO_STATE } from '../data/demoData';
import type {
  AcademyState,
  AcademyUser,
  AttendanceStatus,
  CourseCategory,
  ExamRecord,
  ExamResultRecord,
  LearningMode,
  UserRole,
} from '../types/academy';
import {
  gradeMcqExam,
  validateStudentRegistration,
  type RegistrationPayload,
} from '../utils/academyLogic';

const STORAGE_KEY = 'sanja_academy_demo_state_v1';
const SESSION_KEY = 'sanja_academy_demo_user_v1';

interface AuthCredentialsRecord {
  email: string;
  password: string;
  userId: string;
}

const DEMO_CREDENTIALS: AuthCredentialsRecord[] = [
  {
    email: DEMO_ACCOUNTS.student.email,
    password: DEMO_ACCOUNTS.student.password,
    userId: DEMO_ACCOUNTS.student.userId,
  },
  {
    email: DEMO_ACCOUNTS.teacher.email,
    password: DEMO_ACCOUNTS.teacher.password,
    userId: DEMO_ACCOUNTS.teacher.userId,
  },
  {
    email: DEMO_ACCOUNTS.admin.email,
    password: DEMO_ACCOUNTS.admin.password,
    userId: DEMO_ACCOUNTS.admin.userId,
  },
];

interface AcademyContextValue {
  state: AcademyState;
  currentUser: AcademyUser | null;
  isLoading: boolean;
  actionError: string | null;
  clearError: () => void;
  firebaseConnected: boolean;
  signIn: (email: string, password: string) => Promise<{ ok: boolean; error?: string; role?: UserRole }>;
  signInAsDemo: (role: UserRole) => Promise<void>;
  registerStudent: (
    payload: RegistrationPayload
  ) => Promise<{ ok: boolean; error?: string; fieldErrors?: Record<string, string> }>;
  requestPasswordReset: (email: string) => Promise<{ ok: boolean; message: string }>;
  signOut: () => void;

  // Student Actions
  updateStudentProfile: (studentId: string, patch: { phone: string; address: string; learningMode: LearningMode }) => void;
  enrollInCourse: (studentId: string, courseId: string, mode: LearningMode) => void;
  submitAssignment: (assignmentId: string, studentId: string, notes: string, attachmentName: string) => void;
  submitExamAttempt: (examId: string, studentId: string, answers: Record<string, number>) => ExamResultRecord | null;
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: (role: UserRole, userId: string) => void;

  // Teacher Actions
  addClassSession: (input: {
    courseId: string;
    teacherId: string;
    title: string;
    mode: 'Online' | 'Physical';
    dayOfWeek: string;
    startTime: string;
    endTime: string;
    roomOrLink: string;
  }) => void;
  markAttendance: (input: {
    studentId: string;
    courseId: string;
    date: string;
    status: AttendanceStatus;
    mode: 'Online' | 'Physical';
    teacherId: string;
  }) => void;
  publishLessonMaterial: (input: {
    courseId: string;
    teacherId: string;
    type: 'material' | 'video';
    title: string;
    description: string;
    durationOrSize: string;
    resourceUrl: string;
  }) => void;
  createAssignment: (input: {
    courseId: string;
    teacherId: string;
    title: string;
    instructions: string;
    dueDate: string;
    totalMarks: number;
  }) => void;
  gradeAssignmentSubmission: (
    assignmentId: string,
    studentId: string,
    marksObtained: number,
    feedback: string
  ) => void;
  createMcqExam: (exam: Omit<ExamRecord, 'id'>) => void;

  // Admin Actions
  approveAdmission: (studentId: string) => void;
  rejectAdmission: (studentId: string) => void;
  addTeacher: (input: {
    fullName: string;
    email: string;
    phone: string;
    qualification: string;
    specialization: string;
    mode: LearningMode;
  }) => void;
  addCourse: (input: {
    code: string;
    title: string;
    category: CourseCategory;
    ageGroup: string;
    duration: string;
    monthlyFee: number;
    modes: LearningMode[];
    description: string;
    teacherId: string;
  }) => void;
  toggleCourseActive: (courseId: string) => void;
  assignTeacherToCourse: (courseId: string, teacherId: string) => void;
  recordFeePayment: (feeId: string) => void;
  issueFeeChallan: (studentId: string, courseId: string, monthLabel: string, amount: number, dueDate: string) => void;
  issueCertificate: (studentId: string, courseId: string, grade: string) => void;
  resetDemoData: () => void;
}

const AcademyContext = createContext<AcademyContextValue | null>(null);

function loadInitialState(): AcademyState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AcademyState;
      if (parsed && Array.isArray(parsed.courses) && Array.isArray(parsed.students)) {
        return parsed;
      }
    }
  } catch {
    // Ignore storage read errors and fall back to INITIAL_DEMO_STATE
  }
  return INITIAL_DEMO_STATE;
}

function loadInitialUser(state: AcademyState): AcademyUser | null {
  try {
    const userId = localStorage.getItem(SESSION_KEY);
    if (userId) {
      return state.users.find((u) => u.id === userId) ?? null;
    }
  } catch {
    // Ignore storage read errors
  }
  return null;
}

export function AcademyProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AcademyState>(loadInitialState);
  const [currentUser, setCurrentUser] = useState<AcademyUser | null>(() => loadInitialUser(loadInitialState()));
  const [registeredDemoCredentials, setRegisteredDemoCredentials] = useState<AuthCredentialsRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors in sandboxed frames
    }
  }, [state]);

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem(SESSION_KEY, currentUser.id);
      } else {
        localStorage.removeItem(SESSION_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [currentUser]);

  const clearError = () => setActionError(null);

  const signIn = async (
    email: string,
    password: string
  ): Promise<{ ok: boolean; error?: string; role?: UserRole }> => {
    setIsLoading(true);
    setActionError(null);
    await new Promise((r) => setTimeout(r, 220));

    const normalized = email.trim().toLowerCase();
    const allCreds = [...DEMO_CREDENTIALS, ...registeredDemoCredentials];
    const match = allCreds.find((c) => c.email.toLowerCase() === normalized && c.password === password);

    if (!match) {
      // Also allow any existing demo user email with standard demo password or match check
      const existingUser = state.users.find((u) => u.email.toLowerCase() === normalized);
      setIsLoading(false);
      if (!existingUser) {
        const msg = 'No demo account found for that email address.';
        setActionError(msg);
        return { ok: false, error: msg };
      }
      const msg = 'Incorrect password. Use the demo credentials shown below or click a Demo Preview Role.';
      setActionError(msg);
      return { ok: false, error: msg };
    }

    const user = state.users.find((u) => u.id === match.userId);
    setIsLoading(false);

    if (!user) {
      const msg = 'Account profile could not be loaded.';
      setActionError(msg);
      return { ok: false, error: msg };
    }

    setCurrentUser(user);
    return { ok: true, role: user.role };
  };

  const signInAsDemo = async (role: UserRole): Promise<void> => {
    setIsLoading(true);
    setActionError(null);
    await new Promise((r) => setTimeout(r, 180));
    const userId =
      role === 'student'
        ? DEMO_ACCOUNTS.student.userId
        : role === 'teacher'
          ? DEMO_ACCOUNTS.teacher.userId
          : DEMO_ACCOUNTS.admin.userId;

    const found = state.users.find((u) => u.id === userId) ?? null;
    setCurrentUser(found);
    setIsLoading(false);
  };

  const registerStudent = async (
    payload: RegistrationPayload
  ): Promise<{ ok: boolean; error?: string; fieldErrors?: Record<string, string> }> => {
    const validation = validateStudentRegistration(payload);
    if (!validation.valid) {
      return {
        ok: false,
        error: 'Please correct the highlighted registration fields.',
        fieldErrors: validation.errors as Record<string, string>,
      };
    }

    const emailNormalized = payload.email.trim().toLowerCase();
    if (state.users.some((u) => u.email.toLowerCase() === emailNormalized)) {
      return {
        ok: false,
        error: 'An account with this email already exists in the demo directory.',
        fieldErrors: { email: 'Email is already registered.' },
      };
    }

    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 260));

    const nowIso = new Date().toISOString();
    const todayDate = nowIso.slice(0, 10);
    const userId = `usr-stu-${Date.now()}`;
    const studentId = `stu-${Date.now()}`;
    const mode = (payload.learningMode || 'Online') as LearningMode;
    const rollNo = `SA-2026-${String(state.students.length + 105).padStart(4, '0')}`;
    const selectedCourse = state.courses.find((c) => c.id === payload.courseId);

    const newUser: AcademyUser = {
      id: userId,
      email: emailNormalized,
      role: 'student',
      fullName: payload.fullName.trim(),
      isDemo: true,
      createdAt: nowIso,
    };

    const newStudent = {
      id: studentId,
      userId,
      rollNumber: rollNo,
      fullName: payload.fullName.trim(),
      guardianName: payload.guardianName.trim(),
      phone: payload.phone.trim(),
      email: emailNormalized,
      dateOfBirth: payload.dateOfBirth,
      address: payload.address.trim(),
      learningMode: mode,
      admissionStatus: 'pending' as const,
      enrolledCourseIds: [payload.courseId],
      joinedAt: todayDate,
    };

    const newEnrollment = {
      id: `enr-${Date.now()}`,
      studentId,
      courseId: payload.courseId,
      mode,
      status: 'pending' as const,
      enrolledAt: todayDate,
    };

    const newFee = selectedCourse
      ? {
          id: `fee-${Date.now()}`,
          studentId,
          courseId: selectedCourse.id,
          challanNo: `SA-CH-${Math.floor(100000 + Math.random() * 899999)}`,
          monthLabel: 'First Month Tuition',
          amount: selectedCourse.monthlyFee,
          dueDate: todayDate,
          status: 'Pending' as const,
        }
      : null;

    const newAdminNotification = {
      id: `ntf-${Date.now()}`,
      targetRole: 'admin' as const,
      title: 'New Student Admission Submitted',
      message: `${newStudent.fullName} registered for ${selectedCourse?.title ?? 'a course'} (${mode}).`,
      createdAt: nowIso,
      read: false,
    };

    const newStudentNotification = {
      id: `ntf-stu-${Date.now()}`,
      targetRole: 'student' as const,
      targetUserId: userId,
      title: 'Registration Received (Demo Preview)',
      message: `Welcome to SANJA ACADEMY, ${newStudent.fullName}. Your admission is pending review in the Admin Panel.`,
      createdAt: nowIso,
      read: false,
    };

    setState((prev) => ({
      ...prev,
      users: [newUser, ...prev.users],
      students: [newStudent, ...prev.students],
      enrollments: [newEnrollment, ...prev.enrollments],
      fee_records: newFee ? [newFee, ...prev.fee_records] : prev.fee_records,
      notifications: [newStudentNotification, newAdminNotification, ...prev.notifications],
    }));

    setRegisteredDemoCredentials((prev) => [
      ...prev,
      { email: emailNormalized, password: payload.password, userId },
    ]);

    setCurrentUser(newUser);
    setIsLoading(false);
    return { ok: true };
  };

  const requestPasswordReset = async (email: string): Promise<{ ok: boolean; message: string }> => {
    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 200));
    setIsLoading(false);
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      return { ok: false, message: 'Please enter a valid email address.' };
    }
    return {
      ok: true,
      message: `Demo Mode Notice: Password reset instructions simulated for ${trimmed}. Connect Firebase Auth to send real reset emails.`,
    };
  };

  const signOut = () => {
    setCurrentUser(null);
    setActionError(null);
  };

  const updateStudentProfile = (
    studentId: string,
    patch: { phone: string; address: string; learningMode: LearningMode }
  ) => {
    setState((prev) => ({
      ...prev,
      students: prev.students.map((s) =>
        s.id === studentId
          ? { ...s, phone: patch.phone, address: patch.address, learningMode: patch.learningMode }
          : s
      ),
    }));
  };

  const enrollInCourse = (studentId: string, courseId: string, mode: LearningMode) => {
    const today = new Date().toISOString().slice(0, 10);
    setState((prev) => {
      const student = prev.students.find((s) => s.id === studentId);
      const course = prev.courses.find((c) => c.id === courseId);
      if (!student || !course || student.enrolledCourseIds.includes(courseId)) return prev;

      return {
        ...prev,
        students: prev.students.map((s) =>
          s.id === studentId
            ? { ...s, enrolledCourseIds: [...s.enrolledCourseIds, courseId] }
            : s
        ),
        courses: prev.courses.map((c) =>
          c.id === courseId ? { ...c, enrolledCount: c.enrolledCount + 1 } : c
        ),
        enrollments: [
          {
            id: `enr-${Date.now()}`,
            studentId,
            courseId,
            mode,
            status: 'active',
            enrolledAt: today,
          },
          ...prev.enrollments,
        ],
        fee_records: [
          {
            id: `fee-${Date.now()}`,
            studentId,
            courseId,
            challanNo: `SA-CH-${Math.floor(100000 + Math.random() * 899999)}`,
            monthLabel: 'December 2026',
            amount: course.monthlyFee,
            dueDate: '2026-12-10',
            status: 'Pending',
          },
          ...prev.fee_records,
        ],
      };
    });
  };

  const submitAssignment = (
    assignmentId: string,
    studentId: string,
    notes: string,
    attachmentName: string
  ) => {
    const submittedAt = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      assignments: prev.assignments.map((a) => {
        if (a.id !== assignmentId) return a;
        const filtered = a.submissions.filter((sub) => sub.studentId !== studentId);
        return {
          ...a,
          submissions: [
            ...filtered,
            {
              studentId,
              submittedAt,
              notes: notes.trim(),
              attachmentName: attachmentName.trim() || 'submission.pdf',
            },
          ],
        };
      }),
    }));
  };

  const submitExamAttempt = (
    examId: string,
    studentId: string,
    answers: Record<string, number>
  ): ExamResultRecord | null => {
    const exam = state.exams.find((e) => e.id === examId);
    if (!exam) return null;

    const result = gradeMcqExam(exam, studentId, answers);
    setState((prev) => ({
      ...prev,
      results: [result, ...prev.results],
      notifications: [
        {
          id: `ntf-res-${Date.now()}`,
          targetRole: 'student',
          targetUserId: prev.students.find((s) => s.id === studentId)?.userId,
          title: `Exam Result: ${exam.title}`,
          message: `You scored ${result.score}/${result.totalMarks} (${result.percentage}% · Grade ${result.grade}).`,
          createdAt: new Date().toISOString(),
          read: false,
        },
        ...prev.notifications,
      ],
    }));

    return result;
  };

  const markNotificationRead = (notificationId: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === notificationId ? { ...n, read: true } : n
      ),
    }));
  };

  const markAllNotificationsRead = (role: UserRole, userId: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.targetRole === 'all' || (n.targetRole === role && (!n.targetUserId || n.targetUserId === userId))
          ? { ...n, read: true }
          : n
      ),
    }));
  };

  const addClassSession = (input: {
    courseId: string;
    teacherId: string;
    title: string;
    mode: 'Online' | 'Physical';
    dayOfWeek: string;
    startTime: string;
    endTime: string;
    roomOrLink: string;
  }) => {
    setState((prev) => ({
      ...prev,
      classes: [
        {
          id: `cls-${Date.now()}`,
          ...input,
          status: 'scheduled',
        },
        ...prev.classes,
      ],
    }));
  };

  const markAttendance = (input: {
    studentId: string;
    courseId: string;
    date: string;
    status: AttendanceStatus;
    mode: 'Online' | 'Physical';
    teacherId: string;
  }) => {
    setState((prev) => {
      const existingIdx = prev.attendance.findIndex(
        (a) =>
          a.studentId === input.studentId &&
          a.courseId === input.courseId &&
          a.date === input.date
      );
      if (existingIdx >= 0) {
        const next = [...prev.attendance];
        next[existingIdx] = {
          ...next[existingIdx],
          status: input.status,
          mode: input.mode,
          markedBy: input.teacherId,
        };
        return { ...prev, attendance: next };
      }
      return {
        ...prev,
        attendance: [
          {
            id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            studentId: input.studentId,
            courseId: input.courseId,
            date: input.date,
            status: input.status,
            mode: input.mode,
            markedBy: input.teacherId,
          },
          ...prev.attendance,
        ],
      };
    });
  };

  const publishLessonMaterial = (input: {
    courseId: string;
    teacherId: string;
    type: 'material' | 'video';
    title: string;
    description: string;
    durationOrSize: string;
    resourceUrl: string;
  }) => {
    setState((prev) => ({
      ...prev,
      lessons: [
        {
          id: `les-${Date.now()}`,
          ...input,
          publishedAt: new Date().toISOString().slice(0, 10),
        },
        ...prev.lessons,
      ],
    }));
  };

  const createAssignment = (input: {
    courseId: string;
    teacherId: string;
    title: string;
    instructions: string;
    dueDate: string;
    totalMarks: number;
  }) => {
    setState((prev) => ({
      ...prev,
      assignments: [
        {
          id: `asg-${Date.now()}`,
          ...input,
          submissions: [],
        },
        ...prev.assignments,
      ],
    }));
  };

  const gradeAssignmentSubmission = (
    assignmentId: string,
    studentId: string,
    marksObtained: number,
    feedback: string
  ) => {
    setState((prev) => ({
      ...prev,
      assignments: prev.assignments.map((a) => {
        if (a.id !== assignmentId) return a;
        return {
          ...a,
          submissions: a.submissions.map((sub) =>
            sub.studentId === studentId ? { ...sub, marksObtained, feedback } : sub
          ),
        };
      }),
    }));
  };

  const createMcqExam = (exam: Omit<ExamRecord, 'id'>) => {
    setState((prev) => ({
      ...prev,
      exams: [
        {
          id: `exm-${Date.now()}`,
          ...exam,
        },
        ...prev.exams,
      ],
    }));
  };

  const approveAdmission = (studentId: string) => {
    setState((prev) => ({
      ...prev,
      students: prev.students.map((s) =>
        s.id === studentId ? { ...s, admissionStatus: 'approved' } : s
      ),
      enrollments: prev.enrollments.map((e) =>
        e.studentId === studentId ? { ...e, status: 'active' } : e
      ),
    }));
  };

  const rejectAdmission = (studentId: string) => {
    setState((prev) => ({
      ...prev,
      students: prev.students.map((s) =>
        s.id === studentId ? { ...s, admissionStatus: 'rejected' } : s
      ),
    }));
  };

  const addTeacher = (input: {
    fullName: string;
    email: string;
    phone: string;
    qualification: string;
    specialization: string;
    mode: LearningMode;
  }) => {
    const userId = `usr-tch-${Date.now()}`;
    const teacherId = `tch-${Date.now()}`;
    const today = new Date().toISOString().slice(0, 10);
    setState((prev) => ({
      ...prev,
      users: [
        {
          id: userId,
          email: input.email.trim().toLowerCase(),
          role: 'teacher',
          fullName: input.fullName.trim(),
          isDemo: true,
          createdAt: new Date().toISOString(),
        },
        ...prev.users,
      ],
      teachers: [
        {
          id: teacherId,
          userId,
          employeeCode: `FAC-${101 + prev.teachers.length}`,
          fullName: input.fullName.trim(),
          email: input.email.trim().toLowerCase(),
          phone: input.phone.trim(),
          qualification: input.qualification.trim(),
          specialization: input.specialization.trim(),
          assignedCourseIds: [],
          mode: input.mode,
          joinedAt: today,
        },
        ...prev.teachers,
      ],
    }));
  };

  const addCourse = (input: {
    code: string;
    title: string;
    category: CourseCategory;
    ageGroup: string;
    duration: string;
    monthlyFee: number;
    modes: LearningMode[];
    description: string;
    teacherId: string;
  }) => {
    const courseId = `crs-${Date.now()}`;
    setState((prev) => ({
      ...prev,
      courses: [
        {
          id: courseId,
          ...input,
          enrolledCount: 0,
          active: true,
        },
        ...prev.courses,
      ],
      teachers: prev.teachers.map((t) =>
        t.id === input.teacherId
          ? { ...t, assignedCourseIds: [...t.assignedCourseIds, courseId] }
          : t
      ),
    }));
  };

  const toggleCourseActive = (courseId: string) => {
    setState((prev) => ({
      ...prev,
      courses: prev.courses.map((c) =>
        c.id === courseId ? { ...c, active: !c.active } : c
      ),
    }));
  };

  const assignTeacherToCourse = (courseId: string, teacherId: string) => {
    setState((prev) => ({
      ...prev,
      courses: prev.courses.map((c) =>
        c.id === courseId ? { ...c, teacherId } : c
      ),
      teachers: prev.teachers.map((t) => {
        if (t.id === teacherId) {
          return t.assignedCourseIds.includes(courseId)
            ? t
            : { ...t, assignedCourseIds: [...t.assignedCourseIds, courseId] };
        }
        return {
          ...t,
          assignedCourseIds: t.assignedCourseIds.filter((id) => id !== courseId),
        };
      }),
    }));
  };

  const recordFeePayment = (feeId: string) => {
    const today = new Date().toISOString().slice(0, 10);
    setState((prev) => ({
      ...prev,
      fee_records: prev.fee_records.map((f) =>
        f.id === feeId ? { ...f, status: 'Paid', paidAt: today } : f
      ),
    }));
  };

  const issueFeeChallan = (
    studentId: string,
    courseId: string,
    monthLabel: string,
    amount: number,
    dueDate: string
  ) => {
    setState((prev) => ({
      ...prev,
      fee_records: [
        {
          id: `fee-${Date.now()}`,
          studentId,
          courseId,
          challanNo: `SA-CH-${Math.floor(100000 + Math.random() * 899999)}`,
          monthLabel,
          amount,
          dueDate,
          status: 'Pending',
        },
        ...prev.fee_records,
      ],
    }));
  };

  const issueCertificate = (studentId: string, courseId: string, grade: string) => {
    const student = state.students.find((s) => s.id === studentId);
    if (!student) return;
    setState((prev) => ({
      ...prev,
      certificates: [
        {
          id: `cert-${Date.now()}`,
          certificateNumber: `SANJA-CERT-2026-${String(1000 + prev.certificates.length)}`,
          studentId,
          courseId,
          issuedDate: new Date().toISOString().slice(0, 10),
          grade,
          mode: student.learningMode,
        },
        ...prev.certificates,
      ],
    }));
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(SESSION_KEY);
    setState(INITIAL_DEMO_STATE);
    setCurrentUser(null);
    setRegisteredDemoCredentials([]);
    setActionError(null);
  };

  return (
    <AcademyContext.Provider
      value={{
        state,
        currentUser,
        isLoading,
        actionError,
        clearError,
        firebaseConnected: false,
        signIn,
        signInAsDemo,
        registerStudent,
        requestPasswordReset,
        signOut,
        updateStudentProfile,
        enrollInCourse,
        submitAssignment,
        submitExamAttempt,
        markNotificationRead,
        markAllNotificationsRead,
        addClassSession,
        markAttendance,
        publishLessonMaterial,
        createAssignment,
        gradeAssignmentSubmission,
        createMcqExam,
        approveAdmission,
        rejectAdmission,
        addTeacher,
        addCourse,
        toggleCourseActive,
        assignTeacherToCourse,
        recordFeePayment,
        issueFeeChallan,
        issueCertificate,
        resetDemoData,
      }}
    >
      {children}
    </AcademyContext.Provider>
  );
}

export function useAcademy() {
  const ctx = useContext(AcademyContext);
  if (!ctx) {
    throw new Error('useAcademy must be used inside AcademyProvider');
  }
  return ctx;
}
