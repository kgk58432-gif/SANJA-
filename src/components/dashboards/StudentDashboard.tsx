import React, { useMemo, useState } from 'react';
import {
  Award,
  Bell,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  FileText,
  GraduationCap,
  Laptop,
  PlayCircle,
  User,
  Video,
} from 'lucide-react';
import { useAcademy } from '../../context/AcademyContext';
import type { ExamRecord, LearningMode, LessonMaterial } from '../../types/academy';
import {
  calculateAttendanceSummary,
  calculateFeeSummary,
  formatCurrencyPKR,
} from '../../utils/academyLogic';
import { DashboardShell, type NavItem } from './DashboardShell';
import { McqExamRunner } from './McqExamRunner';

export function StudentDashboard() {
  const {
    state,
    currentUser,
    signOut,
    updateStudentProfile,
    enrollInCourse,
    submitAssignment,
    submitExamAttempt,
    markNotificationRead,
    markAllNotificationsRead,
  } = useAcademy();

  const [activeTab, setActiveTab] = useState('profile');
  const [activeExam, setActiveExam] = useState<ExamRecord | null>(null);
  const [previewLesson, setPreviewLesson] = useState<LessonMaterial | null>(null);
  const [previewCertificateId, setPreviewCertificateId] = useState<string | null>(null);
  const [liveClassNotice, setLiveClassNotice] = useState<string | null>(null);

  const student = useMemo(
    () =>
      state.students.find((s) => s.userId === currentUser?.id) ?? state.students[0],
    [state.students, currentUser]
  );

  const [phoneInput, setPhoneInput] = useState(student?.phone ?? '');
  const [addressInput, setAddressInput] = useState(student?.address ?? '');
  const [modeInput, setModeInput] = useState<LearningMode>(student?.learningMode ?? 'Online');
  const [profileSaved, setProfileSaved] = useState(false);

  const [submittingAssignmentId, setSubmittingAssignmentId] = useState<string | null>(null);
  const [submissionNotes, setSubmissionNotes] = useState('');
  const [submissionFile, setSubmissionFile] = useState('');

  React.useEffect(() => {
    if (student) {
      setPhoneInput(student.phone);
      setAddressInput(student.address);
      setModeInput(student.learningMode);
    }
  }, [student]);

  if (!student || !currentUser) return null;

  const enrolledCourses = state.courses.filter((c) =>
    student.enrolledCourseIds.includes(c.id)
  );
  const availableCourses = state.courses.filter(
    (c) => c.active && !student.enrolledCourseIds.includes(c.id)
  );

  const myClasses = state.classes.filter((cls) =>
    student.enrolledCourseIds.includes(cls.courseId)
  );
  const myOnlineClasses = myClasses.filter((cls) => cls.mode === 'Online');
  const myPhysicalClasses = myClasses.filter((cls) => cls.mode === 'Physical');

  const myMaterials = state.lessons.filter(
    (l) => l.type === 'material' && student.enrolledCourseIds.includes(l.courseId)
  );
  const myVideos = state.lessons.filter(
    (l) => l.type === 'video' && student.enrolledCourseIds.includes(l.courseId)
  );
  const myAssignments = state.assignments.filter((a) =>
    student.enrolledCourseIds.includes(a.courseId)
  );
  const myExams = state.exams.filter(
    (e) => e.published && student.enrolledCourseIds.includes(e.courseId)
  );
  const myResults = state.results.filter((r) => r.studentId === student.id);
  const myAttendance = state.attendance.filter((a) => a.studentId === student.id);
  const attendanceSummary = calculateAttendanceSummary(myAttendance);
  const myFees = state.fee_records.filter((f) => f.studentId === student.id);
  const feeSummary = calculateFeeSummary(myFees);
  const myCertificates = state.certificates.filter((c) => c.studentId === student.id);
  const myNotifications = state.notifications.filter(
    (n) =>
      n.targetRole === 'all' ||
      (n.targetRole === 'student' && (!n.targetUserId || n.targetUserId === currentUser.id))
  );
  const unreadCount = myNotifications.filter((n) => !n.read).length;

  const getCourseTitle = (courseId: string) =>
    state.courses.find((c) => c.id === courseId)?.title ?? courseId;
  const getTeacherName = (teacherId: string) =>
    state.teachers.find((t) => t.id === teacherId)?.fullName ?? 'Faculty';

  const navItems: NavItem[] = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'courses', label: 'Courses', icon: BookOpen, badge: enrolledCourses.length },
    { id: 'online-classes', label: 'Online Classes', icon: Laptop },
    { id: 'timetable', label: 'Physical Timetable', icon: Calendar },
    { id: 'materials', label: 'Study Materials', icon: FileText },
    { id: 'videos', label: 'Video Lessons', icon: Video },
    { id: 'assignments', label: 'Assignments', icon: ClipboardCheck },
    { id: 'exams', label: 'MCQ Tests', icon: GraduationCap },
    { id: 'results', label: 'Results', icon: Award },
    { id: 'attendance', label: 'Attendance', icon: CheckCircle2 },
    { id: 'fees', label: 'Fees', icon: CreditCard },
    { id: 'certificates', label: 'Certificates', icon: Award },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
  ];

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateStudentProfile(student.id, {
      phone: phoneInput,
      address: addressInput,
      learningMode: modeInput,
    });
    setProfileSaved(true);
    window.setTimeout(() => setProfileSaved(false), 2500);
  };

  const handleAssignmentSubmit = (e: React.FormEvent, assignmentId: string) => {
    e.preventDefault();
    submitAssignment(assignmentId, student.id, submissionNotes, submissionFile);
    setSubmittingAssignmentId(null);
    setSubmissionNotes('');
    setSubmissionFile('');
  };

  const previewCert = myCertificates.find((c) => c.id === previewCertificateId) ?? null;

  return (
    <DashboardShell
      roleLabel="Student Portal"
      userName={student.fullName}
      userRole="student"
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={(tab) => {
        setActiveTab(tab);
        setActiveExam(null);
      }}
      unreadNotifications={unreadCount}
      onOpenNotifications={() => setActiveTab('notifications')}
      onSignOut={signOut}
    >
      {/* Top KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white border border-[#102C54]/10 border-t-[3px] border-t-[#2563EB] rounded-2xl p-4 shadow-xs">
          <p className="text-xs text-[#102C54]/65">Enrolled Courses</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#2563EB] tabular-nums">
            {enrolledCourses.length}
          </p>
        </div>
        <div className="bg-white border border-[#102C54]/10 border-t-[3px] border-t-[#16A36A] rounded-2xl p-4 shadow-xs">
          <p className="text-xs text-[#102C54]/65">Attendance Rate</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#16A36A] tabular-nums">
            {attendanceSummary.percentage}%
          </p>
        </div>
        <div className="bg-white border border-[#102C54]/10 border-t-[3px] border-t-[#102C54] rounded-2xl p-4 shadow-xs">
          <p className="text-xs text-[#102C54]/65">Exams Completed</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#102C54] tabular-nums">
            {myResults.length}
          </p>
        </div>
        <div className="bg-white border border-[#102C54]/10 border-t-[3px] border-t-[#F5C542] rounded-2xl p-4 shadow-xs">
          <p className="text-xs text-[#102C54]/65">Pending Fee Balance</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#102C54] tabular-nums">
            {formatCurrencyPKR(feeSummary.totalPending)}
          </p>
        </div>
      </div>

      {/* 1. Profile */}
      {activeTab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white border border-[#102C54]/10 rounded-2xl p-6 space-y-4 shadow-xs">
            <div>
              <p className="font-mono text-xs font-semibold text-[#2563EB]">{student.rollNumber}</p>
              <h1 className="mt-1 font-display text-2xl font-bold text-[#102C54]">
                {student.fullName}
              </h1>
              <p className="text-xs text-[#102C54]/70 mt-1">
                Admission Status:{' '}
                <span
                  className={`font-bold uppercase ${
                    student.admissionStatus === 'approved' ? 'text-[#16A36A]' : 'text-[#102C54]'
                  }`}
                >
                  {student.admissionStatus}
                </span>
                {' · '}Joined {student.joinedAt}
              </p>
            </div>
            <dl className="pt-4 border-t border-[#102C54]/10 space-y-3 text-sm">
              <div>
                <dt className="text-xs text-[#102C54]/60">Guardian Name</dt>
                <dd className="font-semibold text-[#102C54]">{student.guardianName}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#102C54]/60">Email Address</dt>
                <dd className="font-medium text-[#102C54]">{student.email}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#102C54]/60">Date of Birth</dt>
                <dd className="font-mono text-[#102C54] tabular-nums">{student.dateOfBirth}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#102C54]/60">Learning Mode</dt>
                <dd className="font-semibold text-[#2563EB]">{student.learningMode}</dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-7 bg-white border border-[#102C54]/10 rounded-2xl p-6 shadow-xs">
            <h2 className="font-display text-lg font-bold text-[#102C54]">
              Update Contact &amp; Learning Preferences
            </h2>
            <form onSubmit={handleSaveProfile} className="mt-4 space-y-4">
              <div>
                <label htmlFor="stu-phone" className="block text-xs font-semibold text-[#102C54] mb-1.5">
                  Phone Number
                </label>
                <input
                  id="stu-phone"
                  type="tel"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#102C54]/15 bg-[#F5F8FC] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:bg-white"
                />
              </div>
              <div>
                <label htmlFor="stu-address" className="block text-xs font-semibold text-[#102C54] mb-1.5">
                  Residential Address
                </label>
                <input
                  id="stu-address"
                  type="text"
                  value={addressInput}
                  onChange={(e) => setAddressInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#102C54]/15 bg-[#F5F8FC] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:bg-white"
                />
              </div>
              <div>
                <label htmlFor="stu-mode" className="block text-xs font-semibold text-[#102C54] mb-1.5">
                  Preferred Mode
                </label>
                <select
                  id="stu-mode"
                  value={modeInput}
                  onChange={(e) => setModeInput(e.target.value as LearningMode)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#102C54]/15 bg-[#F5F8FC] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:bg-white"
                >
                  <option value="Online">Online</option>
                  <option value="Physical">Physical Campus</option>
                  <option value="Hybrid">Hybrid</option>
                </select>
              </div>
              <div className="flex items-center justify-between gap-3 pt-2">
                {profileSaved ? (
                  <span className="text-xs font-bold text-[#16A36A]">
                    Profile updated in local demo session.
                  </span>
                ) : (
                  <span className="text-xs text-[#102C54]/60">Demo changes persist locally.</span>
                )}
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#16A36A] text-white text-sm font-semibold rounded-xl shadow-xs hover:bg-[#138A59] cursor-pointer"
                >
                  Save Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Courses */}
      {activeTab === 'courses' && (
        <div className="space-y-6">
          <div className="bg-white border border-[#102C54]/10 rounded-2xl p-6 shadow-xs">
            <h1 className="font-display text-xl font-bold text-[#102C54]">My Enrolled Courses</h1>
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              {enrolledCourses.map((c, idx) => {
                const topBorder =
                  idx % 3 === 0
                    ? 'border-t-[3px] border-t-[#2563EB]'
                    : idx % 3 === 1
                      ? 'border-t-[3px] border-t-[#16A36A]'
                      : 'border-t-[3px] border-t-[#F5C542]';
                return (
                  <div key={c.id} className={`p-4 border border-[#102C54]/10 ${topBorder} rounded-xl bg-[#F5F8FC]`}>
                    <p className="font-mono text-xs text-[#2563EB] font-semibold">
                      {c.code} · {c.category}
                    </p>
                    <h2 className="mt-1 font-display text-base font-bold text-[#102C54]">
                      {c.title}
                    </h2>
                    <p className="mt-1 text-xs text-[#102C54]/70">
                      Instructor: {getTeacherName(c.teacherId)} · {c.duration}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white border border-[#102C54]/10 rounded-2xl p-6 shadow-xs">
            <h2 className="font-display text-lg font-bold text-[#102C54]">
              Enroll in Additional Academy Courses
            </h2>
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {availableCourses.map((c, idx) => {
                const topBorder =
                  idx % 3 === 0
                    ? 'border-t-[3px] border-t-[#2563EB]'
                    : idx % 3 === 1
                      ? 'border-t-[3px] border-t-[#16A36A]'
                      : 'border-t-[3px] border-t-[#F5C542]';
                return (
                  <div key={c.id} className={`p-4 border border-[#102C54]/10 ${topBorder} rounded-xl bg-[#F5F8FC] flex flex-col justify-between`}>
                    <div>
                      <p className="font-mono text-xs text-[#2563EB] font-semibold">{c.code}</p>
                      <h3 className="mt-1 font-display text-base font-bold text-[#102C54]">
                        {c.title}
                      </h3>
                      <p className="mt-1 text-xs text-[#102C54]/75">{c.description}</p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-[#102C54]/10 flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-[#102C54] tabular-nums">
                        {formatCurrencyPKR(c.monthlyFee)}/mo
                      </span>
                      <button
                        type="button"
                        onClick={() => enrollInCourse(student.id, c.id, student.learningMode)}
                        className="px-3.5 py-1.5 bg-[#16A36A] text-white text-xs font-semibold rounded-lg hover:bg-[#138A59] cursor-pointer"
                      >
                        Enroll
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 3. Online Classes */}
      {activeTab === 'online-classes' && (
        <div className="bg-white border border-[#102C54]/10 rounded-2xl p-6 shadow-xs">
          <h1 className="font-display text-xl font-bold text-[#102C54]">
            Online Live Classes
          </h1>
          <p className="mt-1 text-xs text-[#102C54]/65">
            Scheduled live digital sessions for your enrolled courses.
          </p>

          {liveClassNotice && (
            <div className="mt-4 p-3.5 bg-[#F5C542]/20 border border-[#F5C542] rounded-xl text-xs font-medium text-[#102C54]">
              {liveClassNotice}
            </div>
          )}

          {myOnlineClasses.length === 0 ? (
            <p className="mt-6 text-sm text-[#102C54]/70">
              No online sessions scheduled yet for your current courses.
            </p>
          ) : (
            <div className="mt-5 divide-y divide-[#102C54]/10">
              {myOnlineClasses.map((cls) => (
                <div
                  key={cls.id}
                  className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-xs text-[#2563EB] font-semibold">
                      {getCourseTitle(cls.courseId)} · {cls.dayOfWeek} ·{' '}
                      <span className="font-mono tabular-nums">
                        {cls.startTime}–{cls.endTime}
                      </span>
                    </p>
                    <h2 className="mt-1 font-display text-base font-bold text-[#102C54]">
                      {cls.title}
                    </h2>
                    <p className="text-xs text-[#102C54]/70 mt-0.5">
                      Instructor: {getTeacherName(cls.teacherId)} · Status:{' '}
                      <span className="font-bold uppercase text-[#16A36A]">{cls.status}</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setLiveClassNotice(
                        `Demo Live Room Opened: "${cls.title}" (${cls.roomOrLink}). Connect live conferencing link in production.`
                      )
                    }
                    className="px-4 py-2 bg-[#16A36A] text-white text-xs font-semibold rounded-xl shadow-xs hover:bg-[#138A59] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Join Online Class
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 4. Physical Timetable */}
      {activeTab === 'timetable' && (
        <div className="bg-white border border-[#102C54]/10 rounded-2xl p-6 shadow-xs">
          <h1 className="font-display text-xl font-bold text-[#102C54]">
            Physical Campus Timetable
          </h1>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#102C54]/10 text-xs text-[#102C54]/60">
                  <th className="py-3 pr-4">Course</th>
                  <th className="py-3 pr-4">Session</th>
                  <th className="py-3 pr-4">Days</th>
                  <th className="py-3 pr-4">Time</th>
                  <th className="py-3">Room / Hall</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#102C54]/10">
                {myPhysicalClasses.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-[#102C54]/65">
                      No physical campus classes assigned for your enrolled courses.
                    </td>
                  </tr>
                ) : (
                  myPhysicalClasses.map((cls) => (
                    <tr key={cls.id} className="hover:bg-[#F5F8FC]">
                      <td className="py-3 pr-4 font-semibold text-[#102C54]">
                        {getCourseTitle(cls.courseId)}
                      </td>
                      <td className="py-3 pr-4">{cls.title}</td>
                      <td className="py-3 pr-4 text-[#102C54]/70">{cls.dayOfWeek}</td>
                      <td className="py-3 pr-4 font-mono text-xs text-[#2563EB] font-semibold tabular-nums">
                        {cls.startTime}–{cls.endTime}
                      </td>
                      <td className="py-3 text-[#102C54]/80">{cls.roomOrLink}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5. Study Materials */}
      {activeTab === 'materials' && (
        <div className="bg-white border border-[#102C54]/10 rounded-2xl p-6 shadow-xs">
          <h1 className="font-display text-xl font-bold text-[#102C54]">Study Materials</h1>
          <div className="mt-4 divide-y divide-[#102C54]/10">
            {myMaterials.length === 0 ? (
              <p className="py-4 text-sm text-[#102C54]/70">No study materials posted for your current courses yet.</p>
            ) : (
              myMaterials.map((item) => (
                <div
                  key={item.id}
                  className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-xs font-semibold text-[#2563EB]">
                      {getCourseTitle(item.courseId)} · {item.durationOrSize} · Published {item.publishedAt}
                    </p>
                    <h2 className="mt-1 font-display text-base font-bold text-[#102C54]">
                      {item.title}
                    </h2>
                    <p className="text-xs text-[#102C54]/70 mt-1">{item.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPreviewLesson(item)}
                    className="px-4 py-2 border border-[#2563EB]/30 bg-[#F5F8FC] text-[#2563EB] text-xs font-semibold rounded-xl hover:bg-[#2563EB] hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Open Material
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* 6. Video Lessons */}
      {activeTab === 'videos' && (
        <div className="bg-white border border-[#102C54]/10 rounded-2xl p-6 shadow-xs">
          <h1 className="font-display text-xl font-bold text-[#102C54]">Video Lessons</h1>
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            {myVideos.length === 0 ? (
              <p className="text-sm text-[#102C54]/70">No video lessons uploaded for your current courses yet.</p>
            ) : (
              myVideos.map((vid) => (
                <div key={vid.id} className="p-5 border border-[#102C54]/10 border-t-[3px] border-t-[#2563EB] rounded-2xl bg-[#F5F8FC] flex flex-col justify-between">
                  <div>
                    <p className="text-xs font-semibold text-[#2563EB]">
                      {getCourseTitle(vid.courseId)} · {vid.durationOrSize}
                    </p>
                    <h2 className="mt-1 font-display text-base font-bold text-[#102C54]">
                      {vid.title}
                    </h2>
                    <p className="mt-2 text-xs text-[#102C54]/75">{vid.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPreviewLesson(vid)}
                    className="mt-4 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#2563EB] text-white text-xs font-semibold rounded-xl shadow-xs hover:bg-[#1D4ED8] cursor-pointer"
                  >
                    <PlayCircle className="w-4 h-4 text-[#F5C542]" />
                    <span>Watch Video Lesson</span>
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* 7. Assignments */}
      {activeTab === 'assignments' && (
        <div className="bg-white border border-[#102C54]/10 rounded-2xl p-6 space-y-4 shadow-xs">
          <h1 className="font-display text-xl font-bold text-[#102C54]">Assignments</h1>
          {myAssignments.length === 0 ? (
            <p className="text-sm text-[#102C54]/70">No assignments posted for your current courses yet.</p>
          ) : (
            myAssignments.map((asg) => {
              const mySub = asg.submissions.find((s) => s.studentId === student.id);
              const isSubmitting = submittingAssignmentId === asg.id;
              return (
                <div key={asg.id} className="p-5 border border-[#102C54]/10 rounded-xl bg-[#F5F8FC]">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-[#2563EB]">
                        {getCourseTitle(asg.courseId)} · Due {asg.dueDate} · Total {asg.totalMarks} marks
                      </p>
                      <h2 className="mt-1 font-display text-base font-bold text-[#102C54]">
                        {asg.title}
                      </h2>
                      <p className="mt-1 text-sm text-[#102C54]/75">{asg.instructions}</p>
                    </div>
                    <span
                      className={`text-xs font-bold whitespace-nowrap ${
                        mySub ? 'text-[#16A36A]' : 'text-[#102C54]'
                      }`}
                    >
                      {mySub
                        ? typeof mySub.marksObtained === 'number'
                          ? `Graded: ${mySub.marksObtained}/${asg.totalMarks}`
                          : 'Submitted'
                        : 'Pending Submission'}
                    </span>
                  </div>

                  {mySub && (
                    <div className="mt-4 p-3 bg-white border border-[#102C54]/10 rounded-xl text-xs text-[#102C54]/80">
                      <p>
                        Submitted file: <span className="font-mono font-semibold">{mySub.attachmentName}</span>
                      </p>
                      {mySub.feedback && <p className="mt-1">Teacher feedback: {mySub.feedback}</p>}
                    </div>
                  )}

                  {!mySub && !isSubmitting && (
                    <button
                      type="button"
                      onClick={() => setSubmittingAssignmentId(asg.id)}
                      className="mt-4 px-4 py-2 bg-[#16A36A] text-white text-xs font-semibold rounded-xl hover:bg-[#138A59] cursor-pointer"
                    >
                      Submit Assignment
                    </button>
                  )}

                  {isSubmitting && (
                    <form
                      onSubmit={(e) => handleAssignmentSubmit(e, asg.id)}
                      className="mt-4 p-4 bg-white border border-[#102C54]/10 rounded-xl space-y-3"
                    >
                      <div>
                        <label className="block text-xs font-semibold text-[#102C54] mb-1">
                          File Name / Reference (Demo)
                        </label>
                        <input
                          type="text"
                          required
                          value={submissionFile}
                          onChange={(e) => setSubmissionFile(e.target.value)}
                          placeholder="e.g. Assignment_Solution.pdf"
                          className="w-full px-3 py-2 text-sm border border-[#102C54]/15 rounded-xl bg-[#F5F8FC]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#102C54] mb-1">
                          Submission Notes
                        </label>
                        <textarea
                          rows={2}
                          value={submissionNotes}
                          onChange={(e) => setSubmissionNotes(e.target.value)}
                          placeholder="Add comments for your teacher..."
                          className="w-full px-3 py-2 text-sm border border-[#102C54]/15 rounded-xl bg-[#F5F8FC]"
                        />
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="submit"
                          className="px-4 py-2 bg-[#16A36A] text-white text-xs font-semibold rounded-xl cursor-pointer"
                        >
                          Upload Submission
                        </button>
                        <button
                          type="button"
                          onClick={() => setSubmittingAssignmentId(null)}
                          className="px-4 py-2 text-xs font-semibold text-[#102C54]/70 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* 8. MCQ Tests */}
      {activeTab === 'exams' && (
        <div>
          {activeExam ? (
            <McqExamRunner
              exam={activeExam}
              courseTitle={getCourseTitle(activeExam.courseId)}
              onCancel={() => setActiveExam(null)}
              onSubmit={(answers) => submitExamAttempt(activeExam.id, student.id, answers)}
            />
          ) : (
            <div className="bg-white border border-[#102C54]/10 rounded-2xl p-6 shadow-xs">
              <h1 className="font-display text-xl font-bold text-[#102C54]">
                Online MCQ Assessments
              </h1>
              <p className="mt-1 text-xs text-[#102C54]/65">
                Four-option MCQ tests with Next, Previous, Submit, and instant automatic grading.
              </p>

              <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                {myExams.length === 0 ? (
                  <div className="md:col-span-2 p-6 border border-[#102C54]/10 rounded-xl bg-[#F5F8FC] text-sm text-[#102C54]/75">
                    No MCQ tests are currently scheduled for your enrolled courses. Enroll in additional courses or check back once your teacher publishes a test.
                  </div>
                ) : (
                  myExams.map((exam) => (
                    <div
                      key={exam.id}
                      className="p-5 border border-[#102C54]/10 border-t-[3px] border-t-[#F5C542] rounded-2xl bg-[#F5F8FC] flex flex-col justify-between"
                    >
                      <div>
                        <p className="text-xs font-semibold text-[#2563EB]">
                          {getCourseTitle(exam.courseId)} · {exam.questions.length} MCQs ·{' '}
                          <span className="font-mono tabular-nums">{exam.durationMinutes} min</span>
                        </p>
                        <h2 className="mt-1 font-display text-lg font-bold text-[#102C54]">
                          {exam.title}
                        </h2>
                        <p className="mt-1 text-xs text-[#102C54]/70">
                          Passing score: {exam.passingPercentage}% · Scheduled {exam.scheduledDate}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveExam(exam)}
                        className="mt-4 px-4 py-2.5 bg-[#16A36A] text-white text-xs font-semibold rounded-xl shadow-xs hover:bg-[#138A59] self-start cursor-pointer"
                      >
                        Start MCQ Test
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 9. Results */}
      {activeTab === 'results' && (
        <div className="bg-white border border-[#102C54]/10 rounded-2xl p-6 shadow-xs">
          <h1 className="font-display text-xl font-bold text-[#102C54]">Exam Results</h1>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#102C54]/10 text-xs text-[#102C54]/60">
                  <th className="py-3 pr-4">Exam</th>
                  <th className="py-3 pr-4">Course</th>
                  <th className="py-3 pr-4">Marks</th>
                  <th className="py-3 pr-4">Percentage</th>
                  <th className="py-3 pr-4">Grade</th>
                  <th className="py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#102C54]/10">
                {myResults.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-6 text-[#102C54]/65">
                      Complete an MCQ test to view your automated marks here.
                    </td>
                  </tr>
                ) : (
                  myResults.map((res) => {
                    const exam = state.exams.find((e) => e.id === res.examId);
                    return (
                      <tr key={res.id} className="hover:bg-[#F5F8FC]">
                        <td className="py-3 pr-4 font-semibold text-[#102C54]">
                          {exam?.title ?? res.examId}
                        </td>
                        <td className="py-3 pr-4 text-[#102C54]/70">
                          {getCourseTitle(res.courseId)}
                        </td>
                        <td className="py-3 pr-4 font-mono tabular-nums">
                          {res.score} / {res.totalMarks}
                        </td>
                        <td className="py-3 pr-4 font-mono text-[#2563EB] font-semibold tabular-nums">
                          {res.percentage}%
                        </td>
                        <td className="py-3 pr-4 font-mono font-bold text-[#102C54]">
                          {res.grade}
                        </td>
                        <td
                          className={`py-3 text-xs font-bold ${
                            res.passed ? 'text-[#16A36A]' : 'text-[#102C54]'
                          }`}
                        >
                          {res.passed ? 'Passed' : 'Needs Improvement'}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 10. Attendance */}
      {activeTab === 'attendance' && (
        <div className="bg-white border border-[#102C54]/10 rounded-2xl p-6 space-y-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h1 className="font-display text-xl font-bold text-[#102C54]">Attendance Ledger</h1>
            <p className="font-mono text-sm font-bold text-[#16A36A] tabular-nums">
              Present: {attendanceSummary.present} · Late: {attendanceSummary.late} · Absent: {attendanceSummary.absent} ({attendanceSummary.percentage}%)
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#102C54]/10 text-xs text-[#102C54]/60">
                  <th className="py-3 pr-4">Date</th>
                  <th className="py-3 pr-4">Course</th>
                  <th className="py-3 pr-4">Mode</th>
                  <th className="py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#102C54]/10">
                {myAttendance.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 text-[#102C54]/65">
                      No attendance sessions recorded yet.
                    </td>
                  </tr>
                ) : (
                  myAttendance.map((att) => (
                    <tr key={att.id} className="hover:bg-[#F5F8FC]">
                      <td className="py-3 pr-4 font-mono text-xs tabular-nums">{att.date}</td>
                      <td className="py-3 pr-4 font-semibold text-[#102C54]">
                        {getCourseTitle(att.courseId)}
                      </td>
                      <td className="py-3 pr-4 text-[#102C54]/70">{att.mode}</td>
                      <td
                        className={`py-3 text-xs font-bold ${
                          att.status === 'Present'
                            ? 'text-[#16A36A]'
                            : att.status === 'Late'
                              ? 'text-[#2563EB]'
                              : 'text-[#102C54]'
                        }`}
                      >
                        {att.status}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 11. Fees */}
      {activeTab === 'fees' && (
        <div className="bg-white border border-[#102C54]/10 rounded-2xl p-6 space-y-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h1 className="font-display text-xl font-bold text-[#102C54]">Fee Records &amp; Challans</h1>
            <p className="font-mono text-sm font-bold text-[#102C54] tabular-nums">
              Paid: <span className="text-[#16A36A]">{formatCurrencyPKR(feeSummary.totalPaid)}</span> · Due: {formatCurrencyPKR(feeSummary.totalPending)}
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#102C54]/10 text-xs text-[#102C54]/60">
                  <th className="py-3 pr-4">Challan No</th>
                  <th className="py-3 pr-4">Course</th>
                  <th className="py-3 pr-4">Period</th>
                  <th className="py-3 pr-4">Due Date</th>
                  <th className="py-3 pr-4">Amount</th>
                  <th className="py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#102C54]/10">
                {myFees.map((fee) => (
                  <tr key={fee.id} className="hover:bg-[#F5F8FC]">
                    <td className="py-3 pr-4 font-mono text-xs">{fee.challanNo}</td>
                    <td className="py-3 pr-4 font-semibold text-[#102C54]">
                      {getCourseTitle(fee.courseId)}
                    </td>
                    <td className="py-3 pr-4 text-[#102C54]/70">{fee.monthLabel}</td>
                    <td className="py-3 pr-4 font-mono text-xs tabular-nums">{fee.dueDate}</td>
                    <td className="py-3 pr-4 font-mono font-bold tabular-nums">
                      {formatCurrencyPKR(fee.amount)}
                    </td>
                    <td
                      className={`py-3 text-xs font-bold ${
                        fee.status === 'Paid' ? 'text-[#16A36A]' : 'text-[#102C54]'
                      }`}
                    >
                      {fee.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 12. Certificates */}
      {activeTab === 'certificates' && (
        <div className="bg-white border border-[#102C54]/10 rounded-2xl p-6 shadow-xs">
          <h1 className="font-display text-xl font-bold text-[#102C54]">
            Earned Certificates
          </h1>
          {myCertificates.length === 0 ? (
            <p className="mt-4 text-sm text-[#102C54]/70">
              No certificates issued yet. Complete course exams to receive verified academy certificates.
            </p>
          ) : (
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              {myCertificates.map((cert) => (
                <div
                  key={cert.id}
                  className="p-5 border border-[#102C54]/10 border-t-[3px] border-t-[#F5C542] rounded-2xl bg-[#F5F8FC] flex flex-col justify-between"
                >
                  <div>
                    <p className="font-mono text-xs font-semibold text-[#2563EB]">{cert.certificateNumber}</p>
                    <h2 className="mt-1 font-display text-lg font-bold text-[#102C54]">
                      {getCourseTitle(cert.courseId)}
                    </h2>
                    <p className="mt-1 text-xs text-[#102C54]/70">
                      Issued {cert.issuedDate} · Grade {cert.grade} · {cert.mode}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPreviewCertificateId(cert.id)}
                    className="mt-4 px-4 py-2 bg-[#16A36A] text-white text-xs font-semibold rounded-xl self-start cursor-pointer"
                  >
                    View Certificate
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 13. Notifications */}
      {activeTab === 'notifications' && (
        <div className="bg-white border border-[#102C54]/10 rounded-2xl p-6 shadow-xs">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#102C54]/10">
            <h1 className="font-display text-xl font-bold text-[#102C54]">Notifications</h1>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={() => markAllNotificationsRead('student', currentUser.id)}
                className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
              >
                Mark all as read
              </button>
            )}
          </div>
          <div className="mt-4 space-y-3">
            {myNotifications.map((n) => (
              <div
                key={n.id}
                className={`p-4 border rounded-xl flex items-start justify-between gap-4 ${
                  n.read ? 'border-[#102C54]/10 bg-white' : 'border-[#F5C542] bg-[#F5C542]/15'
                }`}
              >
                <div>
                  <h2 className="text-sm font-bold text-[#102C54]">{n.title}</h2>
                  <p className="mt-1 text-xs text-[#102C54]/75">{n.message}</p>
                </div>
                {!n.read && (
                  <button
                    type="button"
                    onClick={() => markNotificationRead(n.id)}
                    className="text-xs font-bold text-[#2563EB] whitespace-nowrap shrink-0 hover:underline cursor-pointer"
                  >
                    Mark read
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Material / Video Modal */}
      {previewLesson && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#102C54]/60 flex items-center justify-center p-4"
        >
          <div className="bg-white border border-[#102C54]/15 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl">
            <p className="text-xs font-semibold text-[#2563EB]">
              {getCourseTitle(previewLesson.courseId)} · {previewLesson.durationOrSize}
            </p>
            <h2 className="font-display text-lg font-bold text-[#102C54]">
              {previewLesson.title}
            </h2>
            {previewLesson.type === 'video' ? (
              <div className="aspect-video rounded-xl bg-[#102C54] text-white flex flex-col items-center justify-center p-6 text-center">
                <PlayCircle className="w-10 h-10 mb-2 text-[#F5C542]" />
                <p className="text-sm font-semibold">Demo Video Lesson Player</p>
                <p className="text-xs text-white/75 mt-1">
                  Connect Firebase Storage to stream uploaded MP4/HLS course recordings.
                </p>
              </div>
            ) : (
              <div className="p-4 bg-[#F5F8FC] border border-[#102C54]/10 rounded-xl text-sm text-[#102C54]/80">
                <p>{previewLesson.description}</p>
                <p className="mt-3 text-xs text-[#102C54]/65">
                  Demo resource reference: <span className="font-mono">{previewLesson.resourceUrl}</span>
                </p>
              </div>
            )}
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setPreviewLesson(null)}
                className="px-4 py-2 bg-[#102C54] text-white text-xs font-semibold rounded-xl cursor-pointer"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Certificate Modal */}
      {previewCert && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#102C54]/60 flex items-center justify-center p-4"
        >
          <div className="bg-white border-4 border-[#102C54] rounded-2xl max-w-xl w-full p-8 text-center space-y-4 shadow-xl">
            <GraduationCap className="w-10 h-10 text-[#F5C542] mx-auto" />
            <p className="text-xs font-bold tracking-widest text-[#2563EB]">
              SANJA ACADEMY · Certificate of Completion
            </p>
            <h2 className="font-display text-2xl font-extrabold text-[#102C54]">
              {student.fullName}
            </h2>
            <p className="text-sm text-[#102C54]/75">
              has successfully completed the academic requirements for
            </p>
            <p className="font-display text-xl font-bold text-[#16A36A]">
              {getCourseTitle(previewCert.courseId)}
            </p>
            <p className="font-mono text-xs text-[#102C54]/65 pt-2">
              Certificate ID: {previewCert.certificateNumber} · Grade: {previewCert.grade} · Issued: {previewCert.issuedDate}
            </p>
            <div className="pt-4">
              <button
                type="button"
                onClick={() => setPreviewCertificateId(null)}
                className="px-5 py-2.5 bg-[#102C54] text-white text-xs font-semibold rounded-xl cursor-pointer"
              >
                Close Certificate
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
