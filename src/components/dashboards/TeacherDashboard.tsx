import React, { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  GraduationCap,
  Plus,
  User,
  Users,
  Video,
} from 'lucide-react';
import { useAcademy } from '../../context/AcademyContext';
import type { AttendanceStatus, McqQuestion } from '../../types/academy';
import { DashboardShell, type NavItem } from './DashboardShell';

export function TeacherDashboard() {
  const {
    state,
    currentUser,
    signOut,
    addClassSession,
    markAttendance,
    publishLessonMaterial,
    createAssignment,
    gradeAssignmentSubmission,
    createMcqExam,
  } = useAcademy();

  const [activeTab, setActiveTab] = useState('courses');
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  const teacher = useMemo(
    () => state.teachers.find((t) => t.userId === currentUser?.id) ?? state.teachers[0],
    [state.teachers, currentUser]
  );

  // Local form states
  const assignedCourses = state.courses.filter((c) => c.teacherId === teacher?.id);
  const defaultCourseId = assignedCourses[0]?.id ?? state.courses[0]?.id ?? '';

  const [clsCourseId, setClsCourseId] = useState(defaultCourseId);
  const [clsTitle, setClsTitle] = useState('');
  const [clsMode, setClsMode] = useState<'Online' | 'Physical'>('Online');
  const [clsDays, setClsDays] = useState('Mon / Wed');
  const [clsStart, setClsStart] = useState('17:00');
  const [clsEnd, setClsEnd] = useState('18:30');
  const [clsRoom, setClsRoom] = useState('');

  const [attCourseId, setAttCourseId] = useState(defaultCourseId);
  const [attDate, setAttDate] = useState(new Date().toISOString().slice(0, 10));
  const [attMode, setAttMode] = useState<'Online' | 'Physical'>('Online');

  const [matCourseId, setMatCourseId] = useState(defaultCourseId);
  const [matTitle, setMatTitle] = useState('');
  const [matDesc, setMatDesc] = useState('');
  const [matSize, setMatSize] = useState('PDF · 1.5 MB');

  const [vidCourseId, setVidCourseId] = useState(defaultCourseId);
  const [vidTitle, setVidTitle] = useState('');
  const [vidDesc, setVidDesc] = useState('');
  const [vidDuration, setVidDuration] = useState('35 min · HD');

  const [asgCourseId, setAsgCourseId] = useState(defaultCourseId);
  const [asgTitle, setAsgTitle] = useState('');
  const [asgInstructions, setAsgInstructions] = useState('');
  const [asgDueDate, setAsgDueDate] = useState('2026-12-10');
  const [asgMarks, setAsgMarks] = useState(25);

  // Create MCQ Test builder
  const [examCourseId, setExamCourseId] = useState(defaultCourseId);
  const [examTitle, setExamTitle] = useState('');
  const [examDuration, setExamDuration] = useState(15);
  const [examPassing, setExamPassing] = useState(60);
  const [questionsDraft, setQuestionsDraft] = useState<McqQuestion[]>([
    {
      id: `q-draft-1`,
      prompt: '',
      options: ['', '', '', ''],
      correctIndex: 0,
    },
  ]);

  if (!teacher || !currentUser) return null;

  const assignedCourseIds = assignedCourses.map((c) => c.id);
  const myStudents = state.students.filter((s) =>
    s.enrolledCourseIds.some((cid) => assignedCourseIds.includes(cid))
  );
  const myClasses = state.classes.filter((cls) => cls.teacherId === teacher.id);
  const myMaterials = state.lessons.filter(
    (l) => l.type === 'material' && l.teacherId === teacher.id
  );
  const myVideos = state.lessons.filter(
    (l) => l.type === 'video' && l.teacherId === teacher.id
  );
  const myAssignments = state.assignments.filter((a) => a.teacherId === teacher.id);
  const myExams = state.exams.filter((e) => e.teacherId === teacher.id);
  const myResults = state.results.filter((r) =>
    assignedCourseIds.includes(r.courseId)
  );
  const unreadNotifs = state.notifications.filter(
    (n) => !n.read && (n.targetRole === 'teacher' || n.targetRole === 'all')
  ).length;

  const getCourseTitle = (id: string) =>
    state.courses.find((c) => c.id === id)?.title ?? id;

  const notifyAction = (msg: string) => {
    setFeedbackBanner(msg);
    window.setTimeout(() => setFeedbackBanner(null), 3500);
  };

  const navItems: NavItem[] = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'courses', label: 'Assigned Courses', icon: BookOpen, badge: assignedCourses.length },
    { id: 'classes', label: 'Classes', icon: Calendar },
    { id: 'students', label: 'Students', icon: Users, badge: myStudents.length },
    { id: 'attendance', label: 'Attendance', icon: CheckCircle2 },
    { id: 'materials', label: 'Upload Materials', icon: FileText },
    { id: 'videos', label: 'Video Lessons', icon: Video },
    { id: 'tests', label: 'Create Tests', icon: GraduationCap },
    { id: 'assignments', label: 'Assignments', icon: ClipboardCheck },
    { id: 'results', label: 'Results', icon: Award },
  ];

  const handleAddClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clsTitle.trim() || !clsRoom.trim()) return;
    addClassSession({
      courseId: clsCourseId,
      teacherId: teacher.id,
      title: clsTitle.trim(),
      mode: clsMode,
      dayOfWeek: clsDays,
      startTime: clsStart,
      endTime: clsEnd,
      roomOrLink: clsRoom.trim(),
    });
    setClsTitle('');
    setClsRoom('');
    notifyAction('Class schedule added to student timetables.');
  };

  const handlePublishMaterial = (e: React.FormEvent) => {
    e.preventDefault();
    if (!matTitle.trim()) return;
    publishLessonMaterial({
      courseId: matCourseId,
      teacherId: teacher.id,
      type: 'material',
      title: matTitle.trim(),
      description: matDesc.trim() || 'Uploaded study notes.',
      durationOrSize: matSize,
      resourceUrl: `#material-${Date.now()}`,
    });
    setMatTitle('');
    setMatDesc('');
    notifyAction('Study material published to student portals.');
  };

  const handlePublishVideo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vidTitle.trim()) return;
    publishLessonMaterial({
      courseId: vidCourseId,
      teacherId: teacher.id,
      type: 'video',
      title: vidTitle.trim(),
      description: vidDesc.trim() || 'Recorded lecture lesson.',
      durationOrSize: vidDuration,
      resourceUrl: `#video-${Date.now()}`,
    });
    setVidTitle('');
    setVidDesc('');
    notifyAction('Video lesson published to student portals.');
  };

  const handleCreateAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!asgTitle.trim()) return;
    createAssignment({
      courseId: asgCourseId,
      teacherId: teacher.id,
      title: asgTitle.trim(),
      instructions: asgInstructions.trim() || 'Complete and submit by the due date.',
      dueDate: asgDueDate,
      totalMarks: asgMarks,
    });
    setAsgTitle('');
    setAsgInstructions('');
    notifyAction('Assignment published for enrolled students.');
  };

  const handleAddQuestionRow = () => {
    setQuestionsDraft((prev) => [
      ...prev,
      {
        id: `q-draft-${Date.now()}-${prev.length + 1}`,
        prompt: '',
        options: ['', '', '', ''],
        correctIndex: 0,
      },
    ]);
  };

  const handleCreateExam = (e: React.FormEvent) => {
    e.preventDefault();
    const validQuestions = questionsDraft.filter(
      (q) => q.prompt.trim() && q.options.every((o) => o.trim().length > 0)
    );
    if (!examTitle.trim() || validQuestions.length === 0) return;

    const titleSnapshot = examTitle.trim();
    createMcqExam({
      courseId: examCourseId,
      teacherId: teacher.id,
      title: titleSnapshot,
      durationMinutes: examDuration,
      passingPercentage: examPassing,
      questions: validQuestions,
      published: true,
      scheduledDate: new Date().toISOString().slice(0, 10),
    });

    setExamTitle('');
    setQuestionsDraft([
      {
        id: `q-draft-${Date.now()}`,
        prompt: '',
        options: ['', '', '', ''],
        correctIndex: 0,
      },
    ]);
    notifyAction(`MCQ Test "${titleSnapshot}" published with ${validQuestions.length} question(s).`);
  };

  const inputClass =
    'w-full px-3.5 py-2.5 text-sm border border-[#102C54]/15 bg-[#F5F8FC] rounded-xl text-[#102C54] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:bg-white';

  return (
    <DashboardShell
      roleLabel="Teacher Panel"
      userName={teacher.fullName}
      userRole="teacher"
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      unreadNotifications={unreadNotifs}
      onSignOut={signOut}
    >
      {/* Top KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white border border-[#102C54]/10 border-t-[3px] border-t-[#2563EB] rounded-2xl p-4 shadow-xs">
          <p className="text-xs text-[#102C54]/65">Assigned Courses</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#2563EB] tabular-nums">
            {assignedCourses.length}
          </p>
        </div>
        <div className="bg-white border border-[#102C54]/10 border-t-[3px] border-t-[#16A36A] rounded-2xl p-4 shadow-xs">
          <p className="text-xs text-[#102C54]/65">Active Students</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#16A36A] tabular-nums">
            {myStudents.length}
          </p>
        </div>
        <div className="bg-white border border-[#102C54]/10 border-t-[3px] border-t-[#102C54] rounded-2xl p-4 shadow-xs">
          <p className="text-xs text-[#102C54]/65">Scheduled Classes</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#102C54] tabular-nums">
            {myClasses.length}
          </p>
        </div>
        <div className="bg-white border border-[#102C54]/10 border-t-[3px] border-t-[#F5C542] rounded-2xl p-4 shadow-xs">
          <p className="text-xs text-[#102C54]/65">Published Exams</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#102C54] tabular-nums">
            {myExams.length}
          </p>
        </div>
      </div>

      {feedbackBanner && (
        <div
          role="status"
          className="mb-6 p-3.5 bg-[#16A36A]/10 border border-[#16A36A]/30 rounded-xl text-xs font-semibold text-[#102C54] flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 text-[#16A36A] shrink-0" />
          <span>{feedbackBanner}</span>
        </div>
      )}

      {/* 1. Profile */}
      {activeTab === 'profile' && (
        <div className="bg-white border border-[#102C54]/10 border-t-[3px] border-t-[#2563EB] rounded-2xl p-6 max-w-2xl shadow-xs">
          <p className="font-mono text-xs font-semibold text-[#2563EB]">{teacher.employeeCode}</p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#102C54]">
            {teacher.fullName}
          </h1>
          <dl className="mt-5 pt-5 border-t border-[#102C54]/10 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-xs text-[#102C54]/60">Qualification</dt>
              <dd className="font-semibold text-[#102C54]">{teacher.qualification}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#102C54]/60">Specialization</dt>
              <dd className="font-semibold text-[#102C54]">{teacher.specialization}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#102C54]/60">Email</dt>
              <dd className="font-medium text-[#102C54]">{teacher.email}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#102C54]/60">Phone</dt>
              <dd className="font-mono text-[#102C54] tabular-nums">{teacher.phone}</dd>
            </div>
          </dl>
        </div>
      )}

      {/* 2. Assigned Courses */}
      {activeTab === 'courses' && (
        <div className="bg-white border border-[#102C54]/10 rounded-2xl p-6 shadow-xs">
          <h1 className="font-display text-xl font-bold text-[#102C54]">Assigned Courses</h1>
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            {assignedCourses.map((c, idx) => {
              const accent =
                idx % 3 === 0
                  ? 'border-t-[3px] border-t-[#2563EB]'
                  : idx % 3 === 1
                    ? 'border-t-[3px] border-t-[#16A36A]'
                    : 'border-t-[3px] border-t-[#F5C542]';
              return (
                <div
                  key={c.id}
                  className={`p-5 border border-[#102C54]/10 ${accent} rounded-xl bg-[#F5F8FC]`}
                >
                  <p className="font-mono text-xs font-semibold text-[#2563EB]">
                    {c.code} · {c.category}
                  </p>
                  <h2 className="mt-1 font-display text-lg font-bold text-[#102C54]">{c.title}</h2>
                  <p className="mt-2 text-xs text-[#102C54]/75 leading-relaxed">{c.description}</p>
                  <p className="mt-3 text-xs font-semibold text-[#16A36A] tabular-nums">
                    {c.enrolledCount} enrolled students · {c.modes.join(' / ')}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. Classes */}
      {activeTab === 'classes' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white border border-[#102C54]/10 rounded-2xl p-6 shadow-xs">
            <h1 className="font-display text-lg font-bold text-[#102C54]">Schedule New Class</h1>
            <form onSubmit={handleAddClass} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#102C54] mb-1">Course</label>
                <select
                  value={clsCourseId}
                  onChange={(e) => setClsCourseId(e.target.value)}
                  className={inputClass}
                >
                  {assignedCourses.map((c) => (
                    <option key={c.id} value={c.id}>{c.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#102C54] mb-1">Session Topic</label>
                <input
                  type="text"
                  required
                  value={clsTitle}
                  onChange={(e) => setClsTitle(e.target.value)}
                  placeholder="e.g. Async TypeScript Lab"
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#102C54] mb-1">Mode</label>
                  <select
                    value={clsMode}
                    onChange={(e) => setClsMode(e.target.value as 'Online' | 'Physical')}
                    className={inputClass}
                  >
                    <option value="Online">Online</option>
                    <option value="Physical">Physical</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#102C54] mb-1">Days</label>
                  <input
                    type="text"
                    value={clsDays}
                    onChange={(e) => setClsDays(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#102C54] mb-1">Start</label>
                  <input
                    type="time"
                    value={clsStart}
                    onChange={(e) => setClsStart(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#102C54] mb-1">End</label>
                  <input
                    type="time"
                    value={clsEnd}
                    onChange={(e) => setClsEnd(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#102C54] mb-1">
                  {clsMode === 'Online' ? 'Meeting Link' : 'Campus Room'}
                </label>
                <input
                  type="text"
                  required
                  value={clsRoom}
                  onChange={(e) => setClsRoom(e.target.value)}
                  placeholder={clsMode === 'Online' ? 'https://meet.sanjaacademy.demo/...' : 'Room A-03'}
                  className={inputClass}
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-[#16A36A] text-white text-xs font-semibold rounded-xl shadow-xs hover:bg-[#138A59] cursor-pointer"
              >
                Add Class Session
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 bg-white border border-[#102C54]/10 rounded-2xl p-6 shadow-xs">
            <h2 className="font-display text-lg font-bold text-[#102C54]">My Scheduled Classes</h2>
            <div className="mt-4 divide-y divide-[#102C54]/10">
              {myClasses.map((cls) => (
                <div key={cls.id} className="py-4 first:pt-0 last:pb-0">
                  <p className="text-xs text-[#2563EB] font-semibold">
                    {getCourseTitle(cls.courseId)} · {cls.mode} · {cls.dayOfWeek} · {cls.startTime}–{cls.endTime}
                  </p>
                  <h3 className="mt-1 font-display text-base font-bold text-[#102C54]">{cls.title}</h3>
                  <p className="mt-1 font-mono text-xs text-[#102C54]/70">{cls.roomOrLink}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 4. Students */}
      {activeTab === 'students' && (
        <div className="bg-white border border-[#102C54]/10 rounded-2xl p-6 shadow-xs">
          <h1 className="font-display text-xl font-bold text-[#102C54]">Assigned Course Students</h1>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#102C54]/15 text-xs text-[#102C54]/65">
                  <th className="py-3 pr-4">Roll No</th>
                  <th className="py-3 pr-4">Name</th>
                  <th className="py-3 pr-4">Mode</th>
                  <th className="py-3 pr-4">Phone</th>
                  <th className="py-3">Enrolled Courses</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#102C54]/10">
                {myStudents.map((s) => (
                  <tr key={s.id}>
                    <td className="py-3 pr-4 font-mono text-xs font-semibold text-[#2563EB]">{s.rollNumber}</td>
                    <td className="py-3 pr-4 font-semibold text-[#102C54]">{s.fullName}</td>
                    <td className="py-3 pr-4 text-[#102C54]/75">{s.learningMode}</td>
                    <td className="py-3 pr-4 font-mono text-xs tabular-nums text-[#102C54]/80">{s.phone}</td>
                    <td className="py-3 text-xs text-[#102C54]/75">
                      {s.enrolledCourseIds.map(getCourseTitle).join(', ')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5. Attendance */}
      {activeTab === 'attendance' && (
        <div className="bg-white border border-[#102C54]/10 rounded-2xl p-6 space-y-5 shadow-xs">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h1 className="font-display text-xl font-bold text-[#102C54]">Mark Class Attendance</h1>
            <div className="flex flex-wrap gap-3">
              <select
                value={attCourseId}
                onChange={(e) => setAttCourseId(e.target.value)}
                aria-label="Select course for attendance"
                className="px-3 py-2 text-xs border border-[#102C54]/15 rounded-xl bg-[#F5F8FC] text-[#102C54]"
              >
                {assignedCourses.map((c) => (
                  <option key={c.id} value={c.id}>{c.title}</option>
                ))}
              </select>
              <input
                type="date"
                value={attDate}
                onChange={(e) => setAttDate(e.target.value)}
                aria-label="Attendance date"
                className="px-3 py-2 text-xs border border-[#102C54]/15 rounded-xl bg-[#F5F8FC] text-[#102C54]"
              />
              <select
                value={attMode}
                onChange={(e) => setAttMode(e.target.value as 'Online' | 'Physical')}
                aria-label="Session mode"
                className="px-3 py-2 text-xs border border-[#102C54]/15 rounded-xl bg-[#F5F8FC] text-[#102C54]"
              >
                <option value="Online">Online</option>
                <option value="Physical">Physical</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#102C54]/15 text-xs text-[#102C54]/65">
                  <th className="py-3 pr-4">Roll No</th>
                  <th className="py-3 pr-4">Student</th>
                  <th className="py-3 pr-4">Current Status ({attDate})</th>
                  <th className="py-3">Mark Attendance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#102C54]/10">
                {state.students
                  .filter((s) => s.enrolledCourseIds.includes(attCourseId))
                  .map((s) => {
                    const existing = state.attendance.find(
                      (a) =>
                        a.studentId === s.id &&
                        a.courseId === attCourseId &&
                        a.date === attDate
                    );
                    return (
                      <tr key={s.id}>
                        <td className="py-3 pr-4 font-mono text-xs text-[#2563EB] font-semibold">
                          {s.rollNumber}
                        </td>
                        <td className="py-3 pr-4 font-semibold text-[#102C54]">{s.fullName}</td>
                        <td
                          className={`py-3 pr-4 text-xs font-bold ${
                            existing?.status === 'Present'
                              ? 'text-[#16A36A]'
                              : existing?.status === 'Late'
                                ? 'text-[#2563EB]'
                                : 'text-[#102C54]/70'
                          }`}
                        >
                          {existing?.status ?? 'Not Marked'}
                        </td>
                        <td className="py-3 flex flex-wrap gap-2">
                          {(['Present', 'Late', 'Absent'] as AttendanceStatus[]).map((st) => {
                            const isSelected = existing?.status === st;
                            const activeStyle =
                              st === 'Present'
                                ? 'bg-[#16A36A] text-white border-[#16A36A]'
                                : st === 'Late'
                                  ? 'bg-[#2563EB] text-white border-[#2563EB]'
                                  : 'bg-[#102C54] text-white border-[#102C54]';
                            return (
                              <button
                                key={st}
                                type="button"
                                onClick={() => {
                                  markAttendance({
                                    studentId: s.id,
                                    courseId: attCourseId,
                                    date: attDate,
                                    status: st,
                                    mode: attMode,
                                    teacherId: teacher.id,
                                  });
                                  notifyAction(`Marked ${s.fullName} as ${st} on ${attDate}.`);
                                }}
                                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer transition-colors ${
                                  isSelected
                                    ? activeStyle
                                    : 'bg-white text-[#102C54] border-[#102C54]/20 hover:bg-[#F5F8FC]'
                                }`}
                              >
                                {st}
                              </button>
                            );
                          })}
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 6. Upload Materials */}
      {activeTab === 'materials' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white border border-[#102C54]/10 rounded-2xl p-6 shadow-xs">
            <h1 className="font-display text-lg font-bold text-[#102C54]">Upload Study Material</h1>
            <form onSubmit={handlePublishMaterial} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#102C54] mb-1">Course</label>
                <select
                  value={matCourseId}
                  onChange={(e) => setMatCourseId(e.target.value)}
                  className={inputClass}
                >
                  {assignedCourses.map((c) => (
                    <option key={c.id} value={c.id}>{c.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#102C54] mb-1">Material Title</label>
                <input
                  type="text"
                  required
                  value={matTitle}
                  onChange={(e) => setMatTitle(e.target.value)}
                  placeholder="e.g. Week 7 Practice Packet"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#102C54] mb-1">Summary</label>
                <textarea
                  rows={3}
                  value={matDesc}
                  onChange={(e) => setMatDesc(e.target.value)}
                  placeholder="Topic summary and reading instructions..."
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#102C54] mb-1">Format / Size</label>
                <input
                  type="text"
                  value={matSize}
                  onChange={(e) => setMatSize(e.target.value)}
                  className={inputClass}
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-[#16A36A] text-white text-xs font-semibold rounded-xl shadow-xs hover:bg-[#138A59] cursor-pointer"
              >
                Publish Material
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 bg-white border border-[#102C54]/10 rounded-2xl p-6 shadow-xs">
            <h2 className="font-display text-lg font-bold text-[#102C54]">Uploaded Materials</h2>
            <div className="mt-4 divide-y divide-[#102C54]/10">
              {myMaterials.map((m) => (
                <div key={m.id} className="py-4 first:pt-0 last:pb-0">
                  <p className="text-xs text-[#2563EB] font-semibold">
                    {getCourseTitle(m.courseId)} · {m.durationOrSize} · {m.publishedAt}
                  </p>
                  <h3 className="mt-1 font-display text-base font-bold text-[#102C54]">{m.title}</h3>
                  <p className="mt-1 text-xs text-[#102C54]/70">{m.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 7. Video Lessons */}
      {activeTab === 'videos' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white border border-[#102C54]/10 rounded-2xl p-6 shadow-xs">
            <h1 className="font-display text-lg font-bold text-[#102C54]">Publish Video Lesson</h1>
            <form onSubmit={handlePublishVideo} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#102C54] mb-1">Course</label>
                <select
                  value={vidCourseId}
                  onChange={(e) => setVidCourseId(e.target.value)}
                  className={inputClass}
                >
                  {assignedCourses.map((c) => (
                    <option key={c.id} value={c.id}>{c.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#102C54] mb-1">Lesson Title</label>
                <input
                  type="text"
                  required
                  value={vidTitle}
                  onChange={(e) => setVidTitle(e.target.value)}
                  placeholder="e.g. Lesson 13: API Integration Patterns"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#102C54] mb-1">Description</label>
                <textarea
                  rows={3}
                  value={vidDesc}
                  onChange={(e) => setVidDesc(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#102C54] mb-1">Duration &amp; Quality</label>
                <input
                  type="text"
                  value={vidDuration}
                  onChange={(e) => setVidDuration(e.target.value)}
                  className={inputClass}
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-[#16A36A] text-white text-xs font-semibold rounded-xl shadow-xs hover:bg-[#138A59] cursor-pointer"
              >
                Publish Video Lesson
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 bg-white border border-[#102C54]/10 rounded-2xl p-6 shadow-xs">
            <h2 className="font-display text-lg font-bold text-[#102C54]">Published Video Lessons</h2>
            <div className="mt-4 divide-y divide-[#102C54]/10">
              {myVideos.map((v) => (
                <div key={v.id} className="py-4 first:pt-0 last:pb-0">
                  <p className="text-xs text-[#2563EB] font-semibold">
                    {getCourseTitle(v.courseId)} · {v.durationOrSize} · {v.publishedAt}
                  </p>
                  <h3 className="mt-1 font-display text-base font-bold text-[#102C54]">{v.title}</h3>
                  <p className="mt-1 text-xs text-[#102C54]/70">{v.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 8. Create Tests (4-option MCQs) */}
      {activeTab === 'tests' && (
        <div className="space-y-6">
          <div className="bg-white border border-[#102C54]/10 rounded-2xl p-6 shadow-xs">
            <h1 className="font-display text-xl font-bold text-[#102C54]">Create MCQ Test</h1>
            <form onSubmit={handleCreateExam} className="mt-4 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#102C54] mb-1">Test Title</label>
                  <input
                    type="text"
                    required
                    value={examTitle}
                    onChange={(e) => setExamTitle(e.target.value)}
                    placeholder="e.g. Python Functions Unit Quiz"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#102C54] mb-1">Course</label>
                  <select
                    value={examCourseId}
                    onChange={(e) => setExamCourseId(e.target.value)}
                    className={inputClass}
                  >
                    {assignedCourses.map((c) => (
                      <option key={c.id} value={c.id}>{c.title}</option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#102C54] mb-1">Mins</label>
                    <input
                      type="number"
                      min={5}
                      max={180}
                      value={examDuration}
                      onChange={(e) => setExamDuration(Number(e.target.value))}
                      className={`${inputClass} font-mono`}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#102C54] mb-1">Pass %</label>
                    <input
                      type="number"
                      min={40}
                      max={90}
                      value={examPassing}
                      onChange={(e) => setExamPassing(Number(e.target.value))}
                      className={`${inputClass} font-mono`}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                {questionsDraft.map((q, qIdx) => (
                  <div
                    key={q.id}
                    className="p-4 border border-[#102C54]/10 border-t-[3px] border-t-[#2563EB] rounded-xl bg-[#F5F8FC] space-y-3"
                  >
                    <label className="block text-xs font-bold text-[#102C54]">
                      Question {qIdx + 1}
                    </label>
                    <input
                      type="text"
                      required
                      value={q.prompt}
                      onChange={(e) => {
                        const val = e.target.value;
                        setQuestionsDraft((prev) =>
                          prev.map((item, idx) => (idx === qIdx ? { ...item, prompt: val } : item))
                        );
                      }}
                      placeholder="Enter MCQ question stem..."
                      className="w-full px-3.5 py-2 text-sm border border-[#102C54]/15 rounded-xl bg-white text-[#102C54] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {q.options.map((opt, optIdx) => (
                        <div key={optIdx} className="flex items-center gap-2">
                          <input
                            type="radio"
                            name={`correct-${q.id}`}
                            checked={q.correctIndex === optIdx}
                            onChange={() =>
                              setQuestionsDraft((prev) =>
                                prev.map((item, idx) =>
                                  idx === qIdx ? { ...item, correctIndex: optIdx } : item
                                )
                              )
                            }
                            aria-label={`Mark option ${optIdx + 1} as correct`}
                            className="accent-[#16A36A]"
                          />
                          <input
                            type="text"
                            required
                            value={opt}
                            onChange={(e) => {
                              const val = e.target.value;
                              setQuestionsDraft((prev) =>
                                prev.map((item, idx) => {
                                  if (idx !== qIdx) return item;
                                  const nextOpts = [...item.options] as [string, string, string, string];
                                  nextOpts[optIdx] = val;
                                  return { ...item, options: nextOpts };
                                })
                              );
                            }}
                            placeholder={`Option ${String.fromCharCode(65 + optIdx)}`}
                            className="w-full px-3 py-1.5 text-xs border border-[#102C54]/15 rounded-lg bg-white text-[#102C54] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleAddQuestionRow}
                  className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#2563EB] text-xs font-semibold text-[#2563EB] rounded-xl hover:bg-[#2563EB]/10 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Question</span>
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#16A36A] text-white text-xs font-semibold rounded-xl shadow-xs hover:bg-[#138A59] cursor-pointer"
                >
                  Publish MCQ Test
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 9. Assignments */}
      {activeTab === 'assignments' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white border border-[#102C54]/10 rounded-2xl p-6 shadow-xs">
            <h1 className="font-display text-lg font-bold text-[#102C54]">Create Assignment</h1>
            <form onSubmit={handleCreateAssignment} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#102C54] mb-1">Course</label>
                <select
                  value={asgCourseId}
                  onChange={(e) => setAsgCourseId(e.target.value)}
                  className={inputClass}
                >
                  {assignedCourses.map((c) => (
                    <option key={c.id} value={c.id}>{c.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#102C54] mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={asgTitle}
                  onChange={(e) => setAsgTitle(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#102C54] mb-1">Instructions</label>
                <textarea
                  rows={3}
                  value={asgInstructions}
                  onChange={(e) => setAsgInstructions(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#102C54] mb-1">Due Date</label>
                  <input
                    type="date"
                    value={asgDueDate}
                    onChange={(e) => setAsgDueDate(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#102C54] mb-1">Total Marks</label>
                  <input
                    type="number"
                    min={5}
                    max={100}
                    value={asgMarks}
                    onChange={(e) => setAsgMarks(Number(e.target.value))}
                    className={`${inputClass} font-mono`}
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-[#16A36A] text-white text-xs font-semibold rounded-xl shadow-xs hover:bg-[#138A59] cursor-pointer"
              >
                Publish Assignment
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 bg-white border border-[#102C54]/10 rounded-2xl p-6 space-y-4 shadow-xs">
            <h2 className="font-display text-lg font-bold text-[#102C54]">
              Assignments &amp; Student Submissions
            </h2>
            <div className="divide-y divide-[#102C54]/10">
              {myAssignments.map((asg) => (
                <div key={asg.id} className="py-4 first:pt-0 last:pb-0 space-y-3">
                  <div>
                    <p className="text-xs text-[#2563EB] font-semibold">
                      {getCourseTitle(asg.courseId)} · Due {asg.dueDate} · {asg.totalMarks} marks
                    </p>
                    <h3 className="font-display text-base font-bold text-[#102C54]">{asg.title}</h3>
                  </div>
                  {asg.submissions.length === 0 ? (
                    <p className="text-xs text-[#102C54]/60">No student submissions yet.</p>
                  ) : (
                    <div className="space-y-2">
                      {asg.submissions.map((sub) => {
                        const stu = state.students.find((s) => s.id === sub.studentId);
                        return (
                          <div
                            key={sub.studentId}
                            className="p-3 bg-[#F5F8FC] rounded-xl flex flex-wrap items-center justify-between gap-2 text-xs"
                          >
                            <div>
                              <p className="font-semibold text-[#102C54]">
                                {stu?.fullName ?? sub.studentId} ·{' '}
                                <span className="font-mono text-[#2563EB]">{sub.attachmentName}</span>
                              </p>
                              <p className="text-[#102C54]/70">{sub.notes}</p>
                            </div>
                            {typeof sub.marksObtained === 'number' ? (
                              <span className="font-mono font-bold text-[#16A36A]">
                                {sub.marksObtained}/{asg.totalMarks}
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  gradeAssignmentSubmission(
                                    asg.id,
                                    sub.studentId,
                                    Math.round(asg.totalMarks * 0.9),
                                    'Good structured submission.'
                                  );
                                  notifyAction(`Graded submission for ${stu?.fullName ?? 'student'}.`);
                                }}
                                className="px-3 py-1.5 bg-[#16A36A] text-white rounded-lg text-xs font-semibold shadow-xs hover:bg-[#138A59] cursor-pointer"
                              >
                                Award 90% Marks
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 10. Results */}
      {activeTab === 'results' && (
        <div className="bg-white border border-[#102C54]/10 rounded-2xl p-6 shadow-xs">
          <h1 className="font-display text-xl font-bold text-[#102C54]">Student MCQ Results</h1>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#102C54]/15 text-xs text-[#102C54]/65">
                  <th className="py-3 pr-4">Student</th>
                  <th className="py-3 pr-4">Course</th>
                  <th className="py-3 pr-4">Exam</th>
                  <th className="py-3 pr-4">Score</th>
                  <th className="py-3 pr-4">Percentage</th>
                  <th className="py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#102C54]/10">
                {myResults.map((r) => {
                  const stu = state.students.find((s) => s.id === r.studentId);
                  const exam = state.exams.find((e) => e.id === r.examId);
                  return (
                    <tr key={r.id}>
                      <td className="py-3 pr-4 font-semibold text-[#102C54]">
                        {stu?.fullName ?? r.studentId}
                      </td>
                      <td className="py-3 pr-4 text-[#102C54]/75">{getCourseTitle(r.courseId)}</td>
                      <td className="py-3 pr-4 text-[#102C54]">{exam?.title ?? r.examId}</td>
                      <td className="py-3 pr-4 font-mono tabular-nums text-[#102C54]">
                        {r.score}/{r.totalMarks}
                      </td>
                      <td className="py-3 pr-4 font-mono tabular-nums text-[#2563EB] font-semibold">
                        {r.percentage}%
                      </td>
                      <td
                        className={`py-3 text-xs font-bold ${
                          r.passed ? 'text-[#16A36A]' : 'text-[#102C54]'
                        }`}
                      >
                        {r.passed ? `Passed (${r.grade})` : 'Needs Review'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
