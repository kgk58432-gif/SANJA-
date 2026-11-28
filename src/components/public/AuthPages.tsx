import React, { useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Info,
  KeyRound,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { useAcademy } from '../../context/AcademyContext';
import { DEMO_ACCOUNTS, DEMO_BANNER_TEXT } from '../../data/demoData';
import type { LearningMode, UserRole } from '../../types/academy';
import type { PublicRoute } from '../PublicLayout';

interface AuthPageProps {
  onNavigate: (route: PublicRoute) => void;
  preselectedCourseId?: string;
}

export function LoginPage({ onNavigate }: AuthPageProps) {
  const { signIn, signInAsDemo, requestPasswordReset, isLoading, actionError, clearError } =
    useAcademy();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState('');

  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetFeedback, setResetFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    setLocalError('');

    if (!email.trim() || !password) {
      setLocalError('Please enter both your email and password.');
      return;
    }

    const res = await signIn(email, password);
    if (!res.ok && res.error) {
      setLocalError(res.error);
    }
  };

  const handleQuickDemo = async (role: UserRole) => {
    clearError();
    setLocalError('');
    await signInAsDemo(role);
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await requestPasswordReset(resetEmail);
    setResetFeedback(res);
  };

  const displayError = localError || actionError;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="mb-6 p-4 bg-[#F5C542]/20 border border-[#F5C542] rounded-2xl flex items-start gap-3 text-xs sm:text-sm text-[#102C54]">
        <Info className="w-4 h-4 text-[#102C54] shrink-0 mt-0.5" />
        <span>{DEMO_BANNER_TEXT}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 bg-white border border-[#102C54]/10 border-t-[3px] border-t-[#102C54] rounded-2xl p-6 sm:p-8 shadow-xs">
          <div className="flex items-center gap-2.5 text-xs font-semibold text-[#2563EB] mb-2">
            <GraduationCap className="w-4 h-4 text-[#F5C542]" />
            <span>SANJA ACADEMY · Learn Today, Lead Tomorrow.</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#102C54]">
            Portal Sign In
          </h1>
          <p className="mt-1.5 text-sm text-[#102C54]/70">
            Sign in to your Student, Teacher, or Admin workspace.
          </p>

          {displayError && (
            <div
              role="alert"
              className="mt-5 p-3.5 bg-[#F5C542]/25 border border-[#F5C542] rounded-xl text-xs font-medium text-[#102C54]"
            >
              {displayError}
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-xs font-semibold text-[#102C54] mb-1.5">
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@sanjaacademy.demo"
                className="w-full min-h-[44px] px-3.5 py-2.5 text-sm border border-[#102C54]/15 bg-[#F5F8FC] text-[#102C54] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:bg-white"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="login-password" className="block text-xs font-semibold text-[#102C54]">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setForgotOpen(true);
                    setResetEmail(email);
                    setResetFeedback(null);
                  }}
                  className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full min-h-[44px] pl-3.5 pr-11 py-2.5 text-sm border border-[#102C54]/15 bg-[#F5F8FC] text-[#102C54] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:bg-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 inline-flex items-center justify-center text-[#102C54]/60 hover:text-[#2563EB] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full min-h-[46px] py-3 bg-[#16A36A] text-white text-sm font-semibold rounded-xl shadow-md shadow-[#16A36A]/20 hover:bg-[#138A59] disabled:opacity-60 transition-all cursor-pointer"
            >
              {isLoading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#102C54]/10 flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="text-[#102C54]/70">New student at SANJA ACADEMY?</span>
            <button
              type="button"
              onClick={() => onNavigate('register')}
              className="inline-flex items-center gap-1.5 font-semibold text-[#16A36A] hover:text-[#102C54] hover:underline cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>Create Student Account (Sign Up)</span>
            </button>
          </div>
        </div>

        {/* Clearly Marked Demo Role Switcher */}
        <div className="lg:col-span-5 bg-white border border-[#102C54]/10 border-t-[3px] border-t-[#2563EB] rounded-2xl p-6 shadow-xs">
          <div className="flex items-center gap-2 text-[#102C54]">
            <ShieldCheck className="w-5 h-5 text-[#2563EB]" />
            <h2 className="font-display text-lg font-bold">Demo Role Preview</h2>
          </div>
          <p className="mt-1.5 text-xs text-[#102C54]/70 leading-relaxed">
            Use these clearly marked local demo accounts to preview each role dashboard before connecting Firebase Auth.
          </p>

          <div className="mt-5 divide-y divide-[#102C54]/10">
            {(
              [
                {
                  role: 'student' as const,
                  title: 'Student Dashboard',
                  name: DEMO_ACCOUNTS.student.label,
                  email: DEMO_ACCOUNTS.student.email,
                  pass: DEMO_ACCOUNTS.student.password,
                  btnClass: 'bg-[#16A36A] hover:bg-[#138A59] text-white',
                },
                {
                  role: 'teacher' as const,
                  title: 'Teacher Panel',
                  name: DEMO_ACCOUNTS.teacher.label,
                  email: DEMO_ACCOUNTS.teacher.email,
                  pass: DEMO_ACCOUNTS.teacher.password,
                  btnClass: 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white',
                },
                {
                  role: 'admin' as const,
                  title: 'Admin Panel',
                  name: DEMO_ACCOUNTS.admin.label,
                  email: DEMO_ACCOUNTS.admin.email,
                  pass: DEMO_ACCOUNTS.admin.password,
                  btnClass: 'bg-[#102C54] hover:bg-[#183C70] text-white',
                },
              ]
            ).map((acc) => (
              <div key={acc.role} className="py-4 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-display text-sm font-bold text-[#102C54]">
                    {acc.title}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleQuickDemo(acc.role)}
                    disabled={isLoading}
                    className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg shadow-xs whitespace-nowrap shrink-0 cursor-pointer ${acc.btnClass}`}
                  >
                    Enter Demo
                  </button>
                </div>
                <p className="mt-1 text-xs text-[#102C54]/80 font-medium">{acc.name}</p>
                <div className="mt-0.5 font-mono text-[11px] text-[#102C54]/60 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                  <span>{acc.email}</span>
                  <span aria-hidden="true">·</span>
                  <span>{acc.pass}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {forgotOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="forgot-modal-title"
          className="fixed inset-0 z-50 bg-[#102C54]/60 flex items-center justify-center p-4"
        >
          <div className="bg-white border border-[#102C54]/15 rounded-2xl max-w-md w-full p-6 shadow-lg">
            <div className="flex items-center gap-2 text-[#102C54]">
              <KeyRound className="w-5 h-5 text-[#2563EB]" />
              <h2 id="forgot-modal-title" className="font-display text-lg font-bold">
                Reset Password
              </h2>
            </div>
            <p className="mt-2 text-xs text-[#102C54]/70">
              Enter your registered email address. In Demo Mode this simulates the reset flow until Firebase Authentication is connected.
            </p>

            <form onSubmit={handleResetSubmit} className="mt-4 space-y-4">
              <div>
                <label htmlFor="reset-email" className="block text-xs font-semibold text-[#102C54] mb-1.5">
                  Email Address
                </label>
                <input
                  id="reset-email"
                  type="email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="name@sanjaacademy.demo"
                  className="w-full px-3.5 py-2.5 text-sm border border-[#102C54]/15 bg-[#F5F8FC] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:bg-white"
                />
              </div>

              {resetFeedback && (
                <div
                  className={`p-3 rounded-xl text-xs border ${
                    resetFeedback.ok
                      ? 'bg-[#16A36A]/10 border-[#16A36A]/30 text-[#102C54]'
                      : 'bg-[#F5C542]/20 border-[#F5C542] text-[#102C54]'
                  }`}
                >
                  {resetFeedback.message}
                </div>
              )}

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setForgotOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-[#102C54]/70 hover:text-[#102C54] cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#16A36A] text-white text-xs font-semibold rounded-xl hover:bg-[#138A59] cursor-pointer"
                >
                  Send Reset Link
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export function RegistrationPage({ onNavigate, preselectedCourseId }: AuthPageProps) {
  const { state, registerStudent, isLoading } = useAcademy();

  const [fullName, setFullName] = useState('');
  const [guardianName, setGuardianName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [address, setAddress] = useState('');
  const [courseId, setCourseId] = useState(preselectedCourseId || state.courses[0]?.id || '');
  const [learningMode, setLearningMode] = useState<LearningMode>('Online');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');

  React.useEffect(() => {
    if (preselectedCourseId) {
      setCourseId(preselectedCourseId);
    }
  }, [preselectedCourseId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFieldErrors({});

    const res = await registerStudent({
      fullName,
      guardianName,
      phone,
      email,
      dateOfBirth,
      address,
      password,
      confirmPassword,
      courseId,
      learningMode,
    });

    if (!res.ok) {
      setFormError(res.error ?? 'Registration could not be completed.');
      if (res.fieldErrors) setFieldErrors(res.fieldErrors);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="mb-6 p-4 bg-[#F5C542]/20 border border-[#F5C542] rounded-2xl flex items-start gap-3 text-xs sm:text-sm text-[#102C54]">
        <Info className="w-4 h-4 text-[#102C54] shrink-0 mt-0.5" />
        <span>
          {DEMO_BANNER_TEXT} Submitted registrations create a local student session so you can preview the Student Dashboard and Admin Admissions queue immediately.
        </span>
      </div>

      <div className="bg-white border border-[#102C54]/10 border-t-[3px] border-t-[#16A36A] rounded-2xl p-6 sm:p-10 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#102C54]/10">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#16A36A] mb-1">
              <CheckCircle2 className="w-4 h-4" />
              <span>Online &amp; Physical Admissions</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#102C54]">
              Student Registration
            </h1>
            <p className="mt-1 text-sm text-[#102C54]/70">
              Apply for online or physical campus admission at SANJA ACADEMY.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('login')}
            className="text-xs font-semibold text-[#2563EB] hover:underline self-start sm:self-center cursor-pointer"
          >
            Already registered? Sign In
          </button>
        </div>

        {formError && (
          <div role="alert" className="mt-6 p-3.5 rounded-xl bg-[#F5C542]/25 border border-[#F5C542] text-xs font-medium text-[#102C54]">
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="reg-fullname" className="block text-xs font-semibold text-[#102C54] mb-1.5">
                Full Name
              </label>
              <input
                id="reg-fullname"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Ayesha Tariq"
                className="w-full min-h-[44px] px-3.5 py-2.5 text-sm border border-[#102C54]/15 bg-[#F5F8FC] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:bg-white"
              />
              {fieldErrors.fullName && (
                <p className="mt-1 text-xs text-[#102C54] font-semibold">{fieldErrors.fullName}</p>
              )}
            </div>

            <div>
              <label htmlFor="reg-guardian" className="block text-xs font-semibold text-[#102C54] mb-1.5">
                Guardian Name
              </label>
              <input
                id="reg-guardian"
                type="text"
                value={guardianName}
                onChange={(e) => setGuardianName(e.target.value)}
                placeholder="Parent or guardian full name"
                className="w-full min-h-[44px] px-3.5 py-2.5 text-sm border border-[#102C54]/15 bg-[#F5F8FC] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:bg-white"
              />
              {fieldErrors.guardianName && (
                <p className="mt-1 text-xs text-[#102C54] font-semibold">{fieldErrors.guardianName}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="reg-phone" className="block text-xs font-semibold text-[#102C54] mb-1.5">
                Phone Number
              </label>
              <input
                id="reg-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+92 300 1234567"
                className="w-full min-h-[44px] px-3.5 py-2.5 text-sm border border-[#102C54]/15 bg-[#F5F8FC] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:bg-white"
              />
              {fieldErrors.phone && (
                <p className="mt-1 text-xs text-[#102C54] font-semibold">{fieldErrors.phone}</p>
              )}
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-xs font-semibold text-[#102C54] mb-1.5">
                Email Address
              </label>
              <input
                id="reg-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@example.com"
                className="w-full min-h-[44px] px-3.5 py-2.5 text-sm border border-[#102C54]/15 bg-[#F5F8FC] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:bg-white"
              />
              {fieldErrors.email && (
                <p className="mt-1 text-xs text-[#102C54] font-semibold">{fieldErrors.email}</p>
              )}
            </div>

            <div>
              <label htmlFor="reg-dob" className="block text-xs font-semibold text-[#102C54] mb-1.5">
                Date of Birth
              </label>
              <input
                id="reg-dob"
                type="date"
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2.5 text-sm border border-[#102C54]/15 bg-[#F5F8FC] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:bg-white"
              />
              {fieldErrors.dateOfBirth && (
                <p className="mt-1 text-xs text-[#102C54] font-semibold">{fieldErrors.dateOfBirth}</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="reg-address" className="block text-xs font-semibold text-[#102C54] mb-1.5">
              Residential Address
            </label>
            <input
              id="reg-address"
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="House / Street / City"
              className="w-full min-h-[44px] px-3.5 py-2.5 text-sm border border-[#102C54]/15 bg-[#F5F8FC] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:bg-white"
            />
            {fieldErrors.address && (
              <p className="mt-1 text-xs text-[#102C54] font-semibold">{fieldErrors.address}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="reg-course" className="block text-xs font-semibold text-[#102C54] mb-1.5">
                Course Selection
              </label>
              <select
                id="reg-course"
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2.5 text-sm border border-[#102C54]/15 bg-[#F5F8FC] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:bg-white"
              >
                {state.courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title} ({c.category})
                  </option>
                ))}
              </select>
              {fieldErrors.courseId && (
                <p className="mt-1 text-xs text-[#102C54] font-semibold">{fieldErrors.courseId}</p>
              )}
            </div>

            <div>
              <label htmlFor="reg-mode" className="block text-xs font-semibold text-[#102C54] mb-1.5">
                Learning Mode
              </label>
              <select
                id="reg-mode"
                value={learningMode}
                onChange={(e) => setLearningMode(e.target.value as LearningMode)}
                className="w-full min-h-[44px] px-3.5 py-2.5 text-sm border border-[#102C54]/15 bg-[#F5F8FC] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:bg-white"
              >
                <option value="Online">Online</option>
                <option value="Physical">Physical Campus</option>
                <option value="Hybrid">Hybrid (Online + Physical)</option>
              </select>
              {fieldErrors.learningMode && (
                <p className="mt-1 text-xs text-[#102C54] font-semibold">{fieldErrors.learningMode}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="reg-password" className="block text-xs font-semibold text-[#102C54] mb-1.5">
                Password (min. 8 characters)
              </label>
              <div className="relative">
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a strong password"
                  className="w-full min-h-[44px] pl-3.5 pr-11 py-2.5 text-sm border border-[#102C54]/15 bg-[#F5F8FC] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:bg-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 inline-flex items-center justify-center text-[#102C54]/60 hover:text-[#2563EB] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="mt-1 text-xs text-[#102C54] font-semibold">{fieldErrors.password}</p>
              )}
            </div>

            <div>
              <label htmlFor="reg-confirm" className="block text-xs font-semibold text-[#102C54] mb-1.5">
                Confirm Password
              </label>
              <input
                id="reg-confirm"
                type={showPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="w-full min-h-[44px] px-3.5 py-2.5 text-sm border border-[#102C54]/15 bg-[#F5F8FC] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:bg-white"
              />
              {fieldErrors.confirmPassword && (
                <p className="mt-1 text-xs text-[#102C54] font-semibold">{fieldErrors.confirmPassword}</p>
              )}
            </div>
          </div>

          <div className="pt-3 flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs text-[#102C54]/65">
              Passwords are never displayed or stored in plain text records.
            </p>
            <button
              type="submit"
              disabled={isLoading}
              className="px-6 py-3 bg-[#16A36A] text-white text-sm font-semibold rounded-xl shadow-md shadow-[#16A36A]/20 hover:bg-[#138A59] disabled:opacity-60 transition-all cursor-pointer"
            >
              {isLoading ? 'Submitting Application...' : 'Complete Student Registration'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
