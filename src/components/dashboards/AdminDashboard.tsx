import React, { useState } from 'react';
import {
  AlertCircle,
  Award,
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle2,
  CreditCard,
  Download,
  GraduationCap,
  Laptop,
  LayoutDashboard,
  Settings,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { useAcademy } from '../../context/AcademyContext';
import type { CourseCategory, LearningMode } from '../../types/academy';
import { calculateFeeSummary, formatCurrencyPKR } from '../../utils/academyLogic';
import { DashboardShell, type NavItem } from './DashboardShell';

export function AdminDashboard() {
  const {
    state,
    currentUser,
    signOut,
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
  } = useAcademy();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [studentQuery, setStudentQuery] = useState('');
  const [adminToast, setAdminToast] = useState<string | null>(null);

  // Add Teacher Form
  const [tchName, setTchName] = useState('');
  const [tchEmail, setTchEmail] = useState('');
  const [tchPhone, setTchPhone] = useState('');
  const [tchQual, setTchQual] = useState('');
  const [tchSpec, setTchSpec] = useState('');
  const [tchMode, setTchMode] = useState<LearningMode>('Hybrid');

  // Add Course Form
  const [crsCode, setCrsCode] = useState('');
  const [crsTitle, setCrsTitle] = useState('');
  const [crsCat, setCrsCat] = useState<CourseCategory>('Technology & AI');
  const [crsFee, setCrsFee] = useState(5000);
  const [crsDuration, setCrsDuration] = useState('12 Weeks');
  const [crsTeacherId, setCrsTeacherId] = useState(state.teachers[0]?.id ?? '');

  // Issue Fee Challan
  const [feeStudentId, setFeeStudentId] = useState(state.students[0]?.id ?? '');
  const [feeCourseId, setFeeCourseId] = useState(state.courses[0]?.id ?? '');
  const [feeMonth, setFeeMonth] = useState('December 2026');
  const [feeAmount, setFeeAmount] = useState(5000);

  // Issue Certificate
  const [certStudentId, setCertStudentId] = useState(state.students[0]?.id ?? '');
  const [certCourseId, setCertCourseId] = useState(state.courses[0]?.id ?? '');
  const [certGrade, setCertGrade] = useState('A');

  if (!currentUser) return null;

  const pendingAdmissions = state.students.filter((s) => s.admissionStatus === 'pending');
  const feeSummary = calculateFeeSummary(state.fee_records);
  const unreadNotifs = state.notifications.filter(
    (n) => !n.read && (n.targetRole === 'admin' || n.targetRole === 'all')
  ).length;

  const showNotice = (msg: string) => {
    setAdminToast(msg);
    window.setTimeout(() => setAdminToast(null), 3500);
  };

  const getCourseTitle = (id: string) =>
    state.courses.find((c) => c.id === id)?.title ?? id;
  const getStudentName = (id: string) =>
    state.students.find((s) => s.id === id)?.fullName ?? id;
  const getTeacherName = (id: string) =>
    state.teachers.find((t) => t.id === id)?.fullName ?? 'Unassigned';

  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'students', label: 'Students', icon: Users, badge: state.students.length },
    { id: 'teachers', label: 'Teachers', icon: UserCheck, badge: state.teachers.length },
    { id: 'courses', label: 'Courses', icon: BookOpen, badge: state.courses.length },
    { id: 'admissions', label: 'Admissions', icon: UserPlus, badge: pendingAdmissions.length },
    { id: 'assignments-map', label: 'Teacher Assignments', icon: UserCheck },
    { id: 'classes', label: 'Online & Physical', icon: Laptop },
    { id: 'timetables', label: 'Timetables', icon: Calendar },
    { id: 'attendance', label: 'Attendance', icon: CheckCircle2 },
    { id: 'fees', label: 'Fees', icon: CreditCard },
    { id: 'exams', label: 'Exams', icon: GraduationCap },
    { id: 'certificates', label: 'Certificates', icon: Award },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const filteredStudents = state.students.filter(
    (s) =>
      s.fullName.toLowerCase().includes(studentQuery.toLowerCase()) ||
      s.rollNumber.toLowerCase().includes(studentQuery.toLowerCase()) ||
      s.email.toLowerCase().includes(studentQuery.toLowerCase())
  );

  const handleExportCsv = () => {
    const headers = ['RollNumber', 'FullName', 'Email', 'Mode', 'AdmissionStatus', 'CoursesCount'];
    const rows = state.students.map((s) => [
      s.rollNumber,
      `"${s.fullName}"`,
      s.email,
      s.learningMode,
      s.admissionStatus,
      String(s.enrolledCourseIds.length),
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'sanja-academy-students-report.csv';
    link.click();
    URL.revokeObjectURL(url);
    showNotice('Exported student report CSV.');
  };

  const inputClass =
    'w-full px-3.5 py-2.5 text-sm border border-[#102C54]/15 bg-[#F5F8FC] rounded-xl text-[#102C54] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:bg-white';

  return (
    <DashboardShell
      roleLabel="Admin Panel"
      userName={currentUser.fullName}
      userRole="admin"
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      unreadNotifications={unreadNotifs}
      onSignOut={signOut}
    >
      {adminToast && (
        <div
          role="status"
          className="mb-6 p-3.5 bg-[#16A36A]/10 border border-[#16A36A]/30 rounded-xl text-xs font-semibold text-[#102C54] flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 text-[#16A36A] shrink-0" />
          <span>{adminToast}</span>
        </div>
      )}

      {/* 1. Dashboard Overview */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-[#102C54]/10 border-t-[3px] border-t-[#2563EB] rounded-2xl p-5 shadow-xs">
              <p className="text-xs text-[#102C54]/65">Total Students</p>
              <p className="mt-1 font-mono text-2xl font-bold text-[#2563EB] tabular-nums">
                {state.students.length}
              </p>
            </div>
            <div className="bg-white border border-[#102C54]/10 border-t-[3px] border-t-[#F5C542] rounded-2xl p-5 shadow-xs">
              <p className="text-xs text-[#102C54]/65">Pending Admissions</p>
              <p className="mt-1 font-mono text-2xl font-bold text-[#102C54] tabular-nums">
                {pendingAdmissions.length}
              </p>
            </div>
            <div className="bg-white border border-[#102C54]/10 border-t-[3px] border-t-[#102C54] rounded-2xl p-5 shadow-xs">
              <p className="text-xs text-[#102C54]/65">Active Courses</p>
              <p className="mt-1 font-mono text-2xl font-bold text-[#102C54] tabular-nums">
                {state.courses.filter((c) => c.active).length}
              </p>
            </div>
            <div className="bg-white border border-[#102C54]/10 border-t-[3px] border-t-[#16A36A] rounded-2xl p-5 shadow-xs">
              <p className="text-xs text-[#102C54]/65">Fees Collected</p>
              <p className="mt-1 font-mono text-2xl font-bold text-[#16A36A] tabular-nums">
                {formatCurrencyPKR(feeSummary.totalPaid)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-[#102C54]/10 rounded-2xl p-6 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-lg font-bold text-[#102C54]">
                  Admissions Queue
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('admissions')}
                  className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
                >
                  Review All →
                </button>
              </div>
              {pendingAdmissions.length === 0 ? (
                <p className="text-sm text-[#102C54]/70">
                  All student applications have been reviewed.
                </p>
              ) : (
                <div className="divide-y divide-[#102C54]/10">
                  {pendingAdmissions.map((s) => (
                    <div
                      key={s.id}
                      className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-bold text-[#102C54]">{s.fullName}</p>
                        <p className="text-xs text-[#102C54]/65">
                          {s.learningMode} · {s.enrolledCourseIds.map(getCourseTitle).join(', ')}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          approveAdmission(s.id);
                          showNotice(`Approved admission for ${s.fullName}.`);
                        }}
                        className="px-3.5 py-1.5 bg-[#16A36A] text-white text-xs font-semibold rounded-xl shadow-xs hover:bg-[#138A59] cursor-pointer"
                      >
                        Approve
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white border border-[#102C54]/10 border-t-[3px] border-t-[#F5C542] rounded-2xl p-6 shadow-xs">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-[#F5C542] shrink-0" />
                <h2 className="font-display text-lg font-bold text-[#102C54]">
                  Backend Configuration Status
                </h2>
              </div>
              <p className="mt-2.5 text-sm text-[#102C54]/75 leading-relaxed">
                SANJA ACADEMY is currently running in <strong>Frontend Demo Mode</strong> with local state persistence. Firebase Authentication, Firestore, and Storage are not yet connected.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('settings')}
                className="mt-4 px-4 py-2 border border-[#2563EB] text-xs font-semibold text-[#2563EB] rounded-xl hover:bg-[#2563EB]/10 cursor-pointer"
              >
                Inspect Firebase Readiness Checklist
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Students */}
      {activeTab === 'students' && (
        <div className="bg-white border border-[#102C54]/10 rounded-2xl p-6 space-y-4 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h1 className="font-display text-xl font-bold text-[#102C54]">Student Directory</h1>
            <input
              type="search"
              value={studentQuery}
              onChange={(e) => setStudentQuery(e.target.value)}
              placeholder="Filter by name, roll no, or email..."
              className="px-3.5 py-2 text-sm border border-[#102C54]/15 bg-[#F5F8FC] rounded-xl text-[#102C54] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:bg-white sm:w-72"
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#102C54]/15 text-xs text-[#102C54]/65">
                  <th className="py-3 pr-4">Roll No</th>
                  <th className="py-3 pr-4">Student</th>
                  <th className="py-3 pr-4">Guardian</th>
                  <th className="py-3 pr-4">Mode</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3">Courses</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#102C54]/10">
                {filteredStudents.map((s) => (
                  <tr key={s.id}>
                    <td className="py-3 pr-4 font-mono text-xs font-semibold text-[#2563EB]">
                      {s.rollNumber}
                    </td>
                    <td className="py-3 pr-4">
                      <p className="font-semibold text-[#102C54]">{s.fullName}</p>
                      <p className="text-xs text-[#102C54]/65">{s.email}</p>
                    </td>
                    <td className="py-3 pr-4 text-[#102C54]/75">{s.guardianName}</td>
                    <td className="py-3 pr-4 text-[#102C54]/75">{s.learningMode}</td>
                    <td
                      className={`py-3 pr-4 text-xs font-bold uppercase ${
                        s.admissionStatus === 'approved' ? 'text-[#16A36A]' : 'text-[#102C54]'
                      }`}
                    >
                      {s.admissionStatus}
                    </td>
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

      {/* 3. Teachers */}
      {activeTab === 'teachers' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white border border-[#102C54]/10 rounded-2xl p-6 shadow-xs">
            <h1 className="font-display text-lg font-bold text-[#102C54]">Add Faculty Member</h1>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!tchName.trim() || !tchEmail.trim()) return;
                addTeacher({
                  fullName: tchName,
                  email: tchEmail,
                  phone: tchPhone || '+92 300 0000000',
                  qualification: tchQual || 'MS / MPhil',
                  specialization: tchSpec || 'General Studies',
                  mode: tchMode,
                });
                setTchName('');
                setTchEmail('');
                setTchPhone('');
                setTchQual('');
                setTchSpec('');
                showNotice('Teacher added to faculty roster.');
              }}
              className="mt-4 space-y-3"
            >
              <input
                type="text"
                required
                value={tchName}
                onChange={(e) => setTchName(e.target.value)}
                placeholder="Full Name (e.g. Ms. Fatima Noor)"
                className={inputClass}
              />
              <input
                type="email"
                required
                value={tchEmail}
                onChange={(e) => setTchEmail(e.target.value)}
                placeholder="Email"
                className={inputClass}
              />
              <input
                type="tel"
                value={tchPhone}
                onChange={(e) => setTchPhone(e.target.value)}
                placeholder="Phone"
                className={inputClass}
              />
              <input
                type="text"
                value={tchQual}
                onChange={(e) => setTchQual(e.target.value)}
                placeholder="Qualification"
                className={inputClass}
              />
              <input
                type="text"
                value={tchSpec}
                onChange={(e) => setTchSpec(e.target.value)}
                placeholder="Specialization"
                className={inputClass}
              />
              <select
                value={tchMode}
                onChange={(e) => setTchMode(e.target.value as LearningMode)}
                className={inputClass}
              >
                <option value="Online">Online</option>
                <option value="Physical">Physical</option>
                <option value="Hybrid">Hybrid</option>
              </select>
              <button
                type="submit"
                className="w-full py-2.5 bg-[#16A36A] text-white text-xs font-semibold rounded-xl shadow-xs hover:bg-[#138A59] cursor-pointer"
              >
                Add Teacher
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 bg-white border border-[#102C54]/10 rounded-2xl p-6 shadow-xs">
            <h2 className="font-display text-lg font-bold text-[#102C54]">Faculty Roster</h2>
            <div className="mt-4 divide-y divide-[#102C54]/10">
              {state.teachers.map((t) => (
                <div key={t.id} className="py-4 first:pt-0 last:pb-0">
                  <p className="font-mono text-xs font-semibold text-[#2563EB]">
                    {t.employeeCode} · {t.mode}
                  </p>
                  <h3 className="font-display text-base font-bold text-[#102C54]">{t.fullName}</h3>
                  <p className="text-xs text-[#102C54]/70 mt-1">
                    {t.qualification} · {t.specialization}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 4. Courses */}
      {activeTab === 'courses' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 bg-white border border-[#102C54]/10 rounded-2xl p-6 shadow-xs">
            <h1 className="font-display text-lg font-bold text-[#102C54]">Create Course</h1>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!crsTitle.trim() || !crsCode.trim()) return;
                addCourse({
                  code: crsCode.trim(),
                  title: crsTitle.trim(),
                  category: crsCat,
                  ageGroup: 'All Ages',
                  duration: crsDuration,
                  monthlyFee: crsFee,
                  modes: ['Online', 'Physical'],
                  description: 'Structured SANJA ACADEMY curriculum track.',
                  teacherId: crsTeacherId,
                });
                setCrsCode('');
                setCrsTitle('');
                showNotice('New course added to catalog.');
              }}
              className="mt-4 space-y-3"
            >
              <input
                type="text"
                required
                value={crsCode}
                onChange={(e) => setCrsCode(e.target.value)}
                placeholder="Course Code (e.g. SA-WEB15)"
                className={`${inputClass} font-mono`}
              />
              <input
                type="text"
                required
                value={crsTitle}
                onChange={(e) => setCrsTitle(e.target.value)}
                placeholder="Course Title"
                className={inputClass}
              />
              <select
                value={crsCat}
                onChange={(e) => setCrsCat(e.target.value as CourseCategory)}
                className={inputClass}
              >
                <option value="School & University">School &amp; University</option>
                <option value="Languages">Languages</option>
                <option value="Technology & AI">Technology &amp; AI</option>
                <option value="Career & Test Prep">Career &amp; Test Prep</option>
              </select>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  value={crsFee}
                  onChange={(e) => setCrsFee(Number(e.target.value))}
                  className={`${inputClass} font-mono`}
                />
                <input
                  type="text"
                  value={crsDuration}
                  onChange={(e) => setCrsDuration(e.target.value)}
                  className={inputClass}
                />
              </div>
              <select
                value={crsTeacherId}
                onChange={(e) => setCrsTeacherId(e.target.value)}
                className={inputClass}
              >
                {state.teachers.map((t) => (
                  <option key={t.id} value={t.id}>{t.fullName}</option>
                ))}
              </select>
              <button
                type="submit"
                className="w-full py-2.5 bg-[#16A36A] text-white text-xs font-semibold rounded-xl shadow-xs hover:bg-[#138A59] cursor-pointer"
              >
                Add Course
              </button>
            </form>
          </div>

          <div className="lg:col-span-8 bg-white border border-[#102C54]/10 rounded-2xl p-6 shadow-xs">
            <h2 className="font-display text-lg font-bold text-[#102C54]">
              Academy Courses ({state.courses.length})
            </h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#102C54]/15 text-xs text-[#102C54]/65">
                    <th className="py-3 pr-4">Code</th>
                    <th className="py-3 pr-4">Title</th>
                    <th className="py-3 pr-4">Fee</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#102C54]/10">
                  {state.courses.map((c) => (
                    <tr key={c.id}>
                      <td className="py-3 pr-4 font-mono text-xs font-semibold text-[#2563EB]">
                        {c.code}
                      </td>
                      <td className="py-3 pr-4 font-semibold text-[#102C54]">{c.title}</td>
                      <td className="py-3 pr-4 font-mono text-xs tabular-nums text-[#102C54]">
                        {formatCurrencyPKR(c.monthlyFee)}
                      </td>
                      <td
                        className={`py-3 pr-4 text-xs font-bold ${
                          c.active ? 'text-[#16A36A]' : 'text-[#102C54]/60'
                        }`}
                      >
                        {c.active ? 'Active' : 'Paused'}
                      </td>
                      <td className="py-3">
                        <button
                          type="button"
                          onClick={() => toggleCourseActive(c.id)}
                          className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
                        >
                          {c.active ? 'Pause' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 5. Admissions */}
      {activeTab === 'admissions' && (
        <div className="bg-white border border-[#102C54]/10 rounded-2xl p-6 shadow-xs">
          <h1 className="font-display text-xl font-bold text-[#102C54]">
            Student Admissions Review
          </h1>
          <div className="mt-4 divide-y divide-[#102C54]/10">
            {state.students.map((s) => (
              <div
                key={s.id}
                className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <p className="font-mono text-xs text-[#2563EB] font-semibold">
                    {s.rollNumber} · Joined {s.joinedAt} · {s.learningMode}
                  </p>
                  <h2 className="font-display text-base font-bold text-[#102C54]">
                    {s.fullName} (Guardian: {s.guardianName})
                  </h2>
                  <p className="text-xs text-[#102C54]/70 mt-0.5">
                    {s.email} · {s.phone} · Courses: {s.enrolledCourseIds.map(getCourseTitle).join(', ')}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`text-xs font-bold uppercase mr-2 ${
                      s.admissionStatus === 'approved' ? 'text-[#16A36A]' : 'text-[#102C54]'
                    }`}
                  >
                    {s.admissionStatus}
                  </span>
                  {s.admissionStatus !== 'approved' && (
                    <button
                      type="button"
                      onClick={() => {
                        approveAdmission(s.id);
                        showNotice(`Approved admission for ${s.fullName}.`);
                      }}
                      className="px-3.5 py-1.5 bg-[#16A36A] text-white text-xs font-semibold rounded-xl shadow-xs hover:bg-[#138A59] cursor-pointer"
                    >
                      Approve
                    </button>
                  )}
                  {s.admissionStatus === 'pending' && (
                    <button
                      type="button"
                      onClick={() => {
                        rejectAdmission(s.id);
                        showNotice(`Marked ${s.fullName} admission as rejected.`);
                      }}
                      className="px-3.5 py-1.5 bg-[#F5C542]/20 border border-[#F5C542] text-[#102C54] text-xs font-semibold rounded-xl hover:bg-[#F5C542]/35 cursor-pointer"
                    >
                      Reject
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. Teacher Assignments */}
      {activeTab === 'assignments-map' && (
        <div className="bg-white border border-[#102C54]/10 rounded-2xl p-6 shadow-xs">
          <h1 className="font-display text-xl font-bold text-[#102C54]">
            Course-to-Teacher Assignments
          </h1>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#102C54]/15 text-xs text-[#102C54]/65">
                  <th className="py-3 pr-4">Course</th>
                  <th className="py-3 pr-4">Current Teacher</th>
                  <th className="py-3">Assign Instructor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#102C54]/10">
                {state.courses.map((c) => (
                  <tr key={c.id}>
                    <td className="py-3 pr-4 font-semibold text-[#102C54]">{c.title}</td>
                    <td className="py-3 pr-4 text-[#102C54]/75">{getTeacherName(c.teacherId)}</td>
                    <td className="py-3">
                      <select
                        value={c.teacherId}
                        onChange={(e) => {
                          assignTeacherToCourse(c.id, e.target.value);
                          showNotice(`Updated instructor for ${c.title}.`);
                        }}
                        aria-label={`Assign teacher for ${c.title}`}
                        className="px-3 py-1.5 text-xs border border-[#102C54]/15 rounded-xl bg-[#F5F8FC] text-[#102C54]"
                      >
                        {state.teachers.map((t) => (
                          <option key={t.id} value={t.id}>{t.fullName}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 7. Online & Physical Classes */}
      {activeTab === 'classes' && (
        <div className="bg-white border border-[#102C54]/10 rounded-2xl p-6 shadow-xs">
          <h1 className="font-display text-xl font-bold text-[#102C54]">
            Online &amp; Physical Class Sessions
          </h1>
          <div className="mt-4 divide-y divide-[#102C54]/10">
            {state.classes.map((cls) => (
              <div key={cls.id} className="py-4 first:pt-0 last:pb-0 flex flex-wrap justify-between gap-2">
                <div>
                  <p className="text-xs text-[#2563EB] font-semibold">
                    {cls.mode} · {getCourseTitle(cls.courseId)} · {getTeacherName(cls.teacherId)}
                  </p>
                  <h2 className="font-display text-base font-bold text-[#102C54]">{cls.title}</h2>
                </div>
                <div className="text-right text-xs text-[#102C54]/75">
                  <p className="font-mono tabular-nums font-semibold text-[#102C54]">
                    {cls.dayOfWeek} · {cls.startTime}–{cls.endTime}
                  </p>
                  <p className="font-mono text-[#102C54]/60 mt-0.5">{cls.roomOrLink}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 8. Timetables */}
      {activeTab === 'timetables' && (
        <div className="bg-white border border-[#102C54]/10 rounded-2xl p-6 shadow-xs">
          <h1 className="font-display text-xl font-bold text-[#102C54]">Master Weekly Timetable</h1>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#102C54]/15 text-xs text-[#102C54]/65">
                  <th className="py-3 pr-4">Days</th>
                  <th className="py-3 pr-4">Time</th>
                  <th className="py-3 pr-4">Course</th>
                  <th className="py-3 pr-4">Mode</th>
                  <th className="py-3">Room / Link</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#102C54]/10">
                {state.classes.map((cls) => (
                  <tr key={cls.id}>
                    <td className="py-3 pr-4 font-medium text-[#102C54]">{cls.dayOfWeek}</td>
                    <td className="py-3 pr-4 font-mono text-xs tabular-nums text-[#2563EB] font-semibold">
                      {cls.startTime}–{cls.endTime}
                    </td>
                    <td className="py-3 pr-4 font-semibold text-[#102C54]">
                      {getCourseTitle(cls.courseId)}
                    </td>
                    <td className="py-3 pr-4 text-[#102C54]/75">{cls.mode}</td>
                    <td className="py-3 font-mono text-xs text-[#102C54]/70">{cls.roomOrLink}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 9. Attendance */}
      {activeTab === 'attendance' && (
        <div className="bg-white border border-[#102C54]/10 rounded-2xl p-6 shadow-xs">
          <h1 className="font-display text-xl font-bold text-[#102C54]">Institute Attendance Log</h1>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#102C54]/15 text-xs text-[#102C54]/65">
                  <th className="py-3 pr-4">Date</th>
                  <th className="py-3 pr-4">Student</th>
                  <th className="py-3 pr-4">Course</th>
                  <th className="py-3 pr-4">Mode</th>
                  <th className="py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#102C54]/10">
                {state.attendance.map((att) => (
                  <tr key={att.id}>
                    <td className="py-3 pr-4 font-mono text-xs tabular-nums text-[#2563EB] font-semibold">
                      {att.date}
                    </td>
                    <td className="py-3 pr-4 font-semibold text-[#102C54]">
                      {getStudentName(att.studentId)}
                    </td>
                    <td className="py-3 pr-4 text-[#102C54]/80">{getCourseTitle(att.courseId)}</td>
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
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 10. Fees */}
      {activeTab === 'fees' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 bg-white border border-[#102C54]/10 rounded-2xl p-6 shadow-xs">
            <h1 className="font-display text-lg font-bold text-[#102C54]">Issue Fee Challan</h1>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                issueFeeChallan(feeStudentId, feeCourseId, feeMonth, feeAmount, '2026-12-15');
                showNotice('New fee challan issued.');
              }}
              className="mt-4 space-y-3"
            >
              <select
                value={feeStudentId}
                onChange={(e) => setFeeStudentId(e.target.value)}
                className={inputClass}
              >
                {state.students.map((s) => (
                  <option key={s.id} value={s.id}>{s.fullName}</option>
                ))}
              </select>
              <select
                value={feeCourseId}
                onChange={(e) => setFeeCourseId(e.target.value)}
                className={inputClass}
              >
                {state.courses.map((c) => (
                  <option key={c.id} value={c.id}>{c.title}</option>
                ))}
              </select>
              <input
                type="text"
                value={feeMonth}
                onChange={(e) => setFeeMonth(e.target.value)}
                className={inputClass}
              />
              <input
                type="number"
                value={feeAmount}
                onChange={(e) => setFeeAmount(Number(e.target.value))}
                className={`${inputClass} font-mono`}
              />
              <button
                type="submit"
                className="w-full py-2.5 bg-[#16A36A] text-white text-xs font-semibold rounded-xl shadow-xs hover:bg-[#138A59] cursor-pointer"
              >
                Generate Challan
              </button>
            </form>
          </div>

          <div className="lg:col-span-8 bg-white border border-[#102C54]/10 rounded-2xl p-6 shadow-xs">
            <h2 className="font-display text-lg font-bold text-[#102C54]">Fee Records</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#102C54]/15 text-xs text-[#102C54]/65">
                    <th className="py-3 pr-4">Challan</th>
                    <th className="py-3 pr-4">Student</th>
                    <th className="py-3 pr-4">Amount</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#102C54]/10">
                  {state.fee_records.map((f) => (
                    <tr key={f.id}>
                      <td className="py-3 pr-4 font-mono text-xs font-semibold text-[#2563EB]">
                        {f.challanNo}
                      </td>
                      <td className="py-3 pr-4 font-semibold text-[#102C54]">
                        {getStudentName(f.studentId)}
                      </td>
                      <td className="py-3 pr-4 font-mono tabular-nums text-[#102C54]">
                        {formatCurrencyPKR(f.amount)}
                      </td>
                      <td
                        className={`py-3 pr-4 text-xs font-bold ${
                          f.status === 'Paid' ? 'text-[#16A36A]' : 'text-[#102C54]'
                        }`}
                      >
                        {f.status}
                      </td>
                      <td className="py-3">
                        {f.status !== 'Paid' && (
                          <button
                            type="button"
                            onClick={() => {
                              recordFeePayment(f.id);
                              showNotice(`Marked ${f.challanNo} as Paid.`);
                            }}
                            className="px-3.5 py-1.5 bg-[#16A36A] text-white text-xs font-semibold rounded-xl shadow-xs hover:bg-[#138A59] cursor-pointer"
                          >
                            Mark Paid
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 11. Exams */}
      {activeTab === 'exams' && (
        <div className="bg-white border border-[#102C54]/10 rounded-2xl p-6 shadow-xs">
          <h1 className="font-display text-xl font-bold text-[#102C54]">
            Academy MCQ Exams Overview
          </h1>
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            {state.exams.map((ex, idx) => {
              const accent =
                idx % 3 === 0
                  ? 'border-t-[3px] border-t-[#2563EB]'
                  : idx % 3 === 1
                    ? 'border-t-[3px] border-t-[#16A36A]'
                    : 'border-t-[3px] border-t-[#F5C542]';
              return (
                <div
                  key={ex.id}
                  className={`p-4 border border-[#102C54]/10 ${accent} rounded-xl bg-[#F5F8FC]`}
                >
                  <p className="text-xs font-semibold text-[#2563EB]">
                    {getCourseTitle(ex.courseId)} · {ex.questions.length} MCQs · {ex.durationMinutes} min
                  </p>
                  <h2 className="mt-1 font-display text-base font-bold text-[#102C54]">{ex.title}</h2>
                  <p className="mt-1 text-xs text-[#102C54]/70">
                    Scheduled: {ex.scheduledDate} · Pass: {ex.passingPercentage}%
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 12. Certificates */}
      {activeTab === 'certificates' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 bg-white border border-[#102C54]/10 rounded-2xl p-6 shadow-xs">
            <h1 className="font-display text-lg font-bold text-[#102C54]">Issue Certificate</h1>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                issueCertificate(certStudentId, certCourseId, certGrade);
                showNotice('Certificate issued.');
              }}
              className="mt-4 space-y-3"
            >
              <select
                value={certStudentId}
                onChange={(e) => setCertStudentId(e.target.value)}
                className={inputClass}
              >
                {state.students.map((s) => (
                  <option key={s.id} value={s.id}>{s.fullName}</option>
                ))}
              </select>
              <select
                value={certCourseId}
                onChange={(e) => setCertCourseId(e.target.value)}
                className={inputClass}
              >
                {state.courses.map((c) => (
                  <option key={c.id} value={c.id}>{c.title}</option>
                ))}
              </select>
              <select
                value={certGrade}
                onChange={(e) => setCertGrade(e.target.value)}
                className={inputClass}
              >
                <option value="A+">Grade A+</option>
                <option value="A">Grade A</option>
                <option value="B">Grade B</option>
              </select>
              <button
                type="submit"
                className="w-full py-2.5 bg-[#16A36A] text-white text-xs font-semibold rounded-xl shadow-xs hover:bg-[#138A59] cursor-pointer"
              >
                Issue Certificate
              </button>
            </form>
          </div>

          <div className="lg:col-span-8 bg-white border border-[#102C54]/10 rounded-2xl p-6 shadow-xs">
            <h2 className="font-display text-lg font-bold text-[#102C54]">Issued Certificates</h2>
            <div className="mt-4 divide-y divide-[#102C54]/10">
              {state.certificates.map((cert) => (
                <div
                  key={cert.id}
                  className="py-4 first:pt-0 last:pb-0 flex flex-wrap justify-between gap-2"
                >
                  <div>
                    <p className="font-mono text-xs font-semibold text-[#2563EB]">
                      {cert.certificateNumber}
                    </p>
                    <h3 className="font-display text-base font-bold text-[#102C54]">
                      {getStudentName(cert.studentId)} — {getCourseTitle(cert.courseId)}
                    </h3>
                  </div>
                  <p className="text-xs font-semibold text-[#16A36A]">
                    Grade {cert.grade} · Issued {cert.issuedDate}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 13. Reports */}
      {activeTab === 'reports' && (
        <div className="bg-white border border-[#102C54]/10 rounded-2xl p-6 space-y-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-xl font-bold text-[#102C54]">
                Academic &amp; Financial Reports
              </h1>
              <p className="text-xs text-[#102C54]/65 mt-1">
                Live summary generated from demo collections
              </p>
            </div>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#16A36A] text-white text-xs font-semibold rounded-xl shadow-xs hover:bg-[#138A59] cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download Students CSV</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 border border-[#102C54]/10 border-t-[3px] border-t-[#2563EB] rounded-xl bg-[#F5F8FC]">
              <p className="text-xs text-[#102C54]/65">Total Billed Fees</p>
              <p className="mt-1 font-mono text-xl font-bold text-[#102C54] tabular-nums">
                {formatCurrencyPKR(feeSummary.totalBilled)}
              </p>
            </div>
            <div className="p-4 border border-[#102C54]/10 border-t-[3px] border-t-[#16A36A] rounded-xl bg-[#F5F8FC]">
              <p className="text-xs text-[#102C54]/65">Collected Revenue</p>
              <p className="mt-1 font-mono text-xl font-bold text-[#16A36A] tabular-nums">
                {formatCurrencyPKR(feeSummary.totalPaid)}
              </p>
            </div>
            <div className="p-4 border border-[#102C54]/10 border-t-[3px] border-t-[#F5C542] rounded-xl bg-[#F5F8FC]">
              <p className="text-xs text-[#102C54]/65">Outstanding Receivables</p>
              <p className="mt-1 font-mono text-xl font-bold text-[#102C54] tabular-nums">
                {formatCurrencyPKR(feeSummary.totalPending)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 14. Settings & Firebase Readiness */}
      {activeTab === 'settings' && (
        <div className="space-y-6 max-w-3xl">
          <div className="bg-white border border-[#102C54]/10 rounded-2xl p-6 space-y-4 shadow-xs">
            <h1 className="font-display text-xl font-bold text-[#102C54]">
              Academy Settings &amp; Firebase Backend Status
            </h1>
            <div className="p-4 bg-[#F5C542]/15 border border-[#F5C542] rounded-xl text-sm text-[#102C54] space-y-2">
              <p className="font-bold text-[#102C54]">
                Firebase Status: Not Configured (Running Local Demo Mode)
              </p>
              <p className="text-xs leading-relaxed text-[#102C54]/85">
                Per your development plan, no fake Firebase connection is simulated. All 14 data collections (users, students, teachers, courses, enrollments, classes, attendance, lessons, assignments, exams, results, fee_records, certificates, notifications) are currently modeled in local state so you can verify the complete frontend first.
              </p>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  resetDemoData();
                }}
                className="px-4 py-2.5 bg-[#F5C542]/20 border border-[#F5C542] text-[#102C54] text-xs font-semibold rounded-xl hover:bg-[#F5C542]/35 cursor-pointer"
              >
                Reset Local Demo Data
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
