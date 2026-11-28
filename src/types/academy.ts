export type UserRole = 'student' | 'teacher' | 'admin';
export type LearningMode = 'Online' | 'Physical' | 'Hybrid';
export type AdmissionStatus = 'pending' | 'approved' | 'rejected';

export interface AcademyUser {
  id: string;
  email: string;
  role: UserRole;
  fullName: string;
  isDemo: boolean;
  createdAt: string;
}

export interface StudentRecord {
  id: string;
  userId: string;
  rollNumber: string;
  fullName: string;
  guardianName: string;
  phone: string;
  email: string;
  dateOfBirth: string;
  address: string;
  learningMode: LearningMode;
  admissionStatus: AdmissionStatus;
  enrolledCourseIds: string[];
  joinedAt: string;
}

export interface TeacherRecord {
  id: string;
  userId: string;
  employeeCode: string;
  fullName: string;
  email: string;
  phone: string;
  qualification: string;
  specialization: string;
  assignedCourseIds: string[];
  mode: LearningMode;
  joinedAt: string;
}

export type CourseCategory =
  | 'School & University'
  | 'Languages'
  | 'Technology & AI'
  | 'Career & Test Prep';

export interface CourseRecord {
  id: string;
  code: string;
  title: string;
  category: CourseCategory;
  ageGroup: string;
  duration: string;
  monthlyFee: number;
  modes: LearningMode[];
  description: string;
  teacherId: string;
  enrolledCount: number;
  active: boolean;
}

export interface EnrollmentRecord {
  id: string;
  studentId: string;
  courseId: string;
  mode: LearningMode;
  status: 'active' | 'pending' | 'completed';
  enrolledAt: string;
}

export interface ClassSession {
  id: string;
  courseId: string;
  teacherId: string;
  title: string;
  mode: 'Online' | 'Physical';
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  roomOrLink: string;
  status: 'scheduled' | 'live' | 'completed';
}

export type AttendanceStatus = 'Present' | 'Absent' | 'Late';

export interface AttendanceRecord {
  id: string;
  studentId: string;
  courseId: string;
  date: string;
  status: AttendanceStatus;
  mode: 'Online' | 'Physical';
  markedBy: string;
}

export interface LessonMaterial {
  id: string;
  courseId: string;
  teacherId: string;
  type: 'material' | 'video';
  title: string;
  description: string;
  durationOrSize: string;
  resourceUrl: string;
  publishedAt: string;
}

export interface AssignmentRecord {
  id: string;
  courseId: string;
  teacherId: string;
  title: string;
  instructions: string;
  dueDate: string;
  totalMarks: number;
  submissions: AssignmentSubmission[];
}

export interface AssignmentSubmission {
  studentId: string;
  submittedAt: string;
  notes: string;
  attachmentName: string;
  marksObtained?: number;
  feedback?: string;
}

export interface McqQuestion {
  id: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
}

export interface ExamRecord {
  id: string;
  courseId: string;
  teacherId: string;
  title: string;
  durationMinutes: number;
  passingPercentage: number;
  questions: McqQuestion[];
  published: boolean;
  scheduledDate: string;
}

export interface ExamResultRecord {
  id: string;
  examId: string;
  studentId: string;
  courseId: string;
  score: number;
  totalMarks: number;
  percentage: number;
  passed: boolean;
  grade: string;
  answers: Record<string, number>;
  submittedAt: string;
}

export interface FeeRecord {
  id: string;
  studentId: string;
  courseId: string;
  challanNo: string;
  monthLabel: string;
  amount: number;
  dueDate: string;
  status: 'Paid' | 'Pending' | 'Overdue';
  paidAt?: string;
}

export interface CertificateRecord {
  id: string;
  certificateNumber: string;
  studentId: string;
  courseId: string;
  issuedDate: string;
  grade: string;
  mode: LearningMode;
}

export interface NotificationRecord {
  id: string;
  targetRole: UserRole | 'all';
  targetUserId?: string;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export interface AcademyState {
  users: AcademyUser[];
  students: StudentRecord[];
  teachers: TeacherRecord[];
  courses: CourseRecord[];
  enrollments: EnrollmentRecord[];
  classes: ClassSession[];
  attendance: AttendanceRecord[];
  lessons: LessonMaterial[];
  assignments: AssignmentRecord[];
  exams: ExamRecord[];
  results: ExamResultRecord[];
  fee_records: FeeRecord[];
  certificates: CertificateRecord[];
  notifications: NotificationRecord[];
}
