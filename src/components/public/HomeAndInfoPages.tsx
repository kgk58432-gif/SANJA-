import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  GraduationCap,
  Laptop,
  Mail,
  MapPin,
  Megaphone,
  Phone,
  Search,
  Users,
} from 'lucide-react';
import { useAcademy } from '../../context/AcademyContext';
import type { CourseCategory, LearningMode } from '../../types/academy';
import { filterCourses, formatCurrencyPKR } from '../../utils/academyLogic';
import { ResilientImage } from '../BrandMark';
import type { PublicRoute } from '../PublicLayout';

interface PublicPageProps {
  onNavigate: (route: PublicRoute, preselectedCourseId?: string) => void;
}

function getCourseAccent(category: CourseCategory) {
  switch (category) {
    case 'School & University':
      return {
        topBar: 'border-t-[3px] border-t-[#2563EB]',
        iconBg: 'bg-[#2563EB]/10 text-[#2563EB]',
        labelColor: 'text-[#2563EB]',
      };
    case 'Languages':
      return {
        topBar: 'border-t-[3px] border-t-[#16A36A]',
        iconBg: 'bg-[#16A36A]/10 text-[#16A36A]',
        labelColor: 'text-[#16A36A]',
      };
    case 'Technology & AI':
      return {
        topBar: 'border-t-[3px] border-t-[#F5C542]',
        iconBg: 'bg-[#F5C542]/20 text-[#102C54]',
        labelColor: 'text-[#102C54]',
      };
    case 'Career & Test Prep':
    default:
      return {
        topBar: 'border-t-[3px] border-t-[#2563EB]',
        iconBg: 'bg-[#2563EB]/10 text-[#2563EB]',
        labelColor: 'text-[#2563EB]',
      };
  }
}

export function HomePage({ onNavigate }: PublicPageProps) {
  const { state } = useAcademy();
  const featuredCourses = state.courses.slice(0, 6);

  return (
    <div className="bg-[#F5F8FC]">
      {/* Admissions Highlight Bar */}
      <div className="bg-[#F5C542] text-[#102C54] border-b border-[#102C54]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm font-medium">
          <div className="flex items-center gap-2">
            <Megaphone className="w-4 h-4 shrink-0 text-[#102C54]" />
            <span>
              <strong>New Term Admissions Open:</strong> Morning &amp; evening batches available for Online and Physical Campus modes.
            </span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('register')}
            className="font-bold text-[#102C54] underline underline-offset-4 hover:text-[#2563EB] whitespace-nowrap cursor-pointer"
          >
            Apply Online →
          </button>
        </div>
      </div>

      {/* Hero Section */}
      <section className="bg-white border-b border-[#102C54]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-[#2563EB] mb-3">
                <GraduationCap className="w-4 h-4 text-[#F5C542]" />
                <span>Online &amp; Physical Education · All Age Groups</span>
              </div>
              <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[#102C54] leading-[1.1] [text-wrap:balance]">
                Learn Today, Lead Tomorrow.
              </h1>
              <p className="mt-5 text-base sm:text-lg text-[#102C54]/75 leading-relaxed max-w-xl">
                SANJA ACADEMY unites disciplined classroom instruction with live online portals across Class 1–12, University studies, English, Technology, AI, and Test Preparation.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('register')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#16A36A] text-white font-semibold text-sm rounded-xl shadow-md shadow-[#16A36A]/20 hover:bg-[#138A59] transition-all cursor-pointer"
                >
                  <span>Enroll as Student</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('courses')}
                  className="inline-flex items-center gap-2 px-5 py-3.5 border border-[#2563EB]/30 bg-[#F5F8FC] text-[#2563EB] font-semibold text-sm rounded-xl hover:bg-[#2563EB] hover:text-white transition-all cursor-pointer"
                >
                  <span>Browse 14 Courses</span>
                </button>
              </div>

              <div className="mt-8 pt-6 border-t border-[#102C54]/10 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-[#102C54]/80">
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <CheckCircle2 className="w-4 h-4 text-[#16A36A]" />
                  Live Online Classrooms
                </span>
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <CheckCircle2 className="w-4 h-4 text-[#16A36A]" />
                  In-Person Campus Batches
                </span>
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <CheckCircle2 className="w-4 h-4 text-[#16A36A]" />
                  Automated MCQ Exams
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[280px] lg:min-h-[400px] rounded-2xl overflow-hidden border border-[#102C54]/10 shadow-sm bg-[#F5F8FC]">
                <ResilientImage
                  src="/src/assets/images/hero_academy_campus_1795858408972.jpg"
                  alt="Students studying together in SANJA ACADEMY learning hall"
                  className="w-full h-full object-cover"
                  fallbackTitle="SANJA ACADEMY Campus"
                />
              </div>
            </div>
          </div>

          {/* 4-Column KPI Strip below hero split */}
          <div className="mt-12 pt-8 border-t border-[#102C54]/10 grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-4 rounded-xl bg-[#F5F8FC] border border-[#102C54]/10">
              <p className="font-mono text-2xl sm:text-3xl font-bold text-[#2563EB] tabular-nums">
                {state.courses.length}
              </p>
              <p className="mt-1 text-sm text-[#102C54]/75">
                Structured Academic &amp; Skill Courses
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#F5F8FC] border border-[#102C54]/10">
              <p className="font-mono text-2xl sm:text-3xl font-bold text-[#102C54] tabular-nums">
                3 Modes
              </p>
              <p className="mt-1 text-sm text-[#102C54]/75">
                Online, Physical Campus &amp; Hybrid
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#F5F8FC] border border-[#102C54]/10">
              <p className="font-mono text-2xl sm:text-3xl font-bold text-[#16A36A] tabular-nums">
                100%
              </p>
              <p className="mt-1 text-sm text-[#102C54]/75">
                Instant MCQ Grading &amp; Progress Tracking
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#F5F8FC] border border-[#102C54]/10">
              <p className="font-mono text-2xl sm:text-3xl font-bold text-[#102C54] tabular-nums">
                Ages 6–60
              </p>
              <p className="mt-1 text-sm text-[#102C54]/75">
                School, University &amp; Career Programs
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Online & Physical Education Split */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#102C54]">
              Two Learning Formats, One Unified Portal
            </h2>
            <p className="mt-2 text-[#102C54]/75 max-w-2xl">
              Every learner receives the same curriculum standards, study materials, video archive, and exam evaluation whether attending remotely or on campus.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('online')}
            className="text-sm font-semibold text-[#2563EB] hover:text-[#102C54] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Compare Learning Modes</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white border border-[#102C54]/10 border-t-[3px] border-t-[#2563EB] rounded-2xl overflow-hidden flex flex-col shadow-xs">
            <div className="aspect-[4/3] bg-[#F5F8FC] overflow-hidden">
              <ResilientImage
                src="/src/assets/images/online_education_class_1795858410588.jpg"
                alt="Student attending live online class on laptop"
                className="w-full h-full object-cover"
                fallbackTitle="Online Education"
              />
            </div>
            <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-[#2563EB]">
                  <Laptop className="w-4 h-4 text-[#2563EB]" />
                  <span>01. Online Education</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#102C54]/60">Live &amp; Recorded</span>
                </div>
                <h3 className="mt-2 font-display text-xl font-bold text-[#102C54]">
                  Interactive Live Online Classrooms
                </h3>
                <p className="mt-2 text-sm text-[#102C54]/75 leading-relaxed">
                  Join scheduled live sessions from desktop or Android phone, download PDF study notes, replay HD video lessons, and take timed MCQ tests online.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-[#102C54]/10">
                <button
                  type="button"
                  onClick={() => onNavigate('online')}
                  className="text-sm font-semibold text-[#2563EB] hover:text-[#102C54] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Explore Online Education</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#102C54]/10 border-t-[3px] border-t-[#16A36A] rounded-2xl overflow-hidden flex flex-col shadow-xs">
            <div className="aspect-[4/3] bg-[#F5F8FC] overflow-hidden">
              <ResilientImage
                src="/src/assets/images/physical_classroom_1795858409898.jpg"
                alt="Teacher instructing students inside physical classroom"
                className="w-full h-full object-cover"
                fallbackTitle="Physical Classes"
              />
            </div>
            <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-[#16A36A]">
                  <Users className="w-4 h-4 text-[#16A36A]" />
                  <span>02. Physical Classes</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#102C54]/60">Main Campus</span>
                </div>
                <h3 className="mt-2 font-display text-xl font-bold text-[#102C54]">
                  Supervised On-Campus Classrooms &amp; Labs
                </h3>
                <p className="mt-2 text-sm text-[#102C54]/75 leading-relaxed">
                  Structured daily timetables, computer and design labs, direct faculty mentorship, and tracked attendance synced to your student portal.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-[#102C54]/10">
                <button
                  type="button"
                  onClick={() => onNavigate('physical')}
                  className="text-sm font-semibold text-[#16A36A] hover:text-[#102C54] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Explore Physical Classes</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Courses Preview */}
      <section className="bg-white border-y border-[#102C54]/10 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#102C54]">
                Core Academic &amp; Technology Programs
              </h2>
              <p className="mt-2 text-[#102C54]/75">
                14 specialized tracks designed for school students, university undergraduates, and skill learners.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('courses')}
              className="px-5 py-2.5 text-sm font-semibold text-[#2563EB] bg-[#F5F8FC] border border-[#2563EB]/25 rounded-xl hover:bg-[#2563EB] hover:text-white transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              View All 14 Courses
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredCourses.map((course) => {
              const accent = getCourseAccent(course.category);
              return (
                <article
                  key={course.id}
                  className={`border border-[#102C54]/10 ${accent.topBar} rounded-2xl p-6 bg-[#F5F8FC] flex flex-col justify-between hover:bg-white hover:shadow-sm transition-all`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-semibold text-[#102C54]/60">{course.code}</span>
                      <span className={`font-semibold ${accent.labelColor}`}>{course.category}</span>
                    </div>
                    <h3 className="mt-2 font-display text-lg font-bold text-[#102C54]">
                      {course.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#102C54]/75 leading-relaxed">
                      {course.description}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#102C54]/10 flex items-center justify-between gap-3">
                    <div className="text-xs text-[#102C54]/70">
                      <span className="font-mono font-bold text-[#102C54] tabular-nums">
                        {formatCurrencyPKR(course.monthlyFee)}/mo
                      </span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span>{course.modes.join(' / ')}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate('register', course.id)}
                      className="px-3.5 py-1.5 bg-[#16A36A] text-white text-xs font-semibold rounded-lg shadow-xs hover:bg-[#138A59] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Enroll →
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Role Portals & Outcome CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-[#102C54] text-white rounded-2xl p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-md">
          <div className="lg:col-span-8">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#F5C542] mb-2">
              <GraduationCap className="w-4 h-4" />
              <span>Desktop &amp; Android Ready</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold [text-wrap:balance]">
              Role-Based Portals for Students, Teachers, and Administration
            </h2>
            <p className="mt-3 text-white/80 text-sm sm:text-base max-w-2xl leading-relaxed">
              Access timetables, recorded video lessons, attendance logs, fee challans, MCQ exams, and verified certificates in one responsive system built for desktop and Android.
            </p>
          </div>
          <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="px-5 py-3 bg-[#2563EB] text-white font-semibold text-sm rounded-xl shadow-sm hover:bg-[#1D4ED8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Open Portal Login
            </button>
            <button
              type="button"
              onClick={() => onNavigate('register')}
              className="px-5 py-3 bg-[#16A36A] text-white font-semibold text-sm rounded-xl shadow-sm hover:bg-[#138A59] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Student Registration
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

export function AboutPage({ onNavigate }: PublicPageProps) {
  const { state } = useAcademy();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-14">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center">
          <p className="text-xs font-semibold tracking-wide text-[#2563EB]">
            About SANJA ACADEMY
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold text-[#102C54] [text-wrap:balance]">
            Structured Learning Built Around Real Outcomes
          </h1>
          <p className="mt-4 text-[#102C54]/75 leading-relaxed">
            SANJA ACADEMY was established to bridge rigorous physical classroom teaching with flexible online learning tools. From foundational Class 1–12 tutoring to Artificial Intelligence, Programming, and competitive Test Preparation, our curriculum emphasizes measurable mastery.
          </p>
          <div className="mt-6 grid grid-cols-2 gap-6 pt-6 border-t border-[#102C54]/10">
            <div className="p-4 bg-white rounded-xl border border-[#102C54]/10">
              <p className="font-mono text-2xl font-bold text-[#2563EB] tabular-nums">
                {state.teachers.length}+
              </p>
              <p className="text-xs text-[#102C54]/70 mt-1">Department Faculty Leads</p>
            </div>
            <div className="p-4 bg-white rounded-xl border border-[#102C54]/10">
              <p className="font-mono text-2xl font-bold text-[#16A36A] tabular-nums">
                {state.courses.length}
              </p>
              <p className="text-xs text-[#102C54]/70 mt-1">Active Curriculum Tracks</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="h-full min-h-[280px] rounded-2xl overflow-hidden border border-[#102C54]/10 shadow-sm">
            <ResilientImage
              src="/src/assets/images/academy_library_study_1795858412366.jpg"
              alt="SANJA ACADEMY library and reading center"
              className="w-full h-full object-cover"
              fallbackTitle="SANJA ACADEMY Library"
            />
          </div>
        </div>
      </div>

      <div className="bg-white border border-[#102C54]/10 rounded-2xl p-6 sm:p-8 shadow-xs">
        <h2 className="font-display text-2xl font-bold text-[#102C54]">
          Academic Pillars &amp; Teaching Faculty
        </h2>
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          {state.teachers.map((teacher, idx) => {
            const topBorder =
              idx === 0
                ? 'border-t-[3px] border-t-[#2563EB]'
                : idx === 1
                  ? 'border-t-[3px] border-t-[#16A36A]'
                  : 'border-t-[3px] border-t-[#F5C542]';
            return (
              <div
                key={teacher.id}
                className={`border border-[#102C54]/10 ${topBorder} rounded-xl p-5 bg-[#F5F8FC]`}
              >
                <p className="font-mono text-xs text-[#2563EB] font-semibold">
                  {teacher.employeeCode} · {teacher.mode}
                </p>
                <h3 className="mt-1 font-display text-lg font-bold text-[#102C54]">
                  {teacher.fullName}
                </h3>
                <p className="text-sm font-medium text-[#102C54]/80 mt-1">
                  {teacher.qualification}
                </p>
                <p className="text-xs text-[#102C54]/65 mt-2">
                  Focus: {teacher.specialization}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-8 pt-6 border-t border-[#102C54]/10 flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-[#102C54]/75">
            Ready to start your academic or technology track?
          </p>
          <button
            type="button"
            onClick={() => onNavigate('register')}
            className="px-6 py-3 bg-[#16A36A] text-white text-sm font-semibold rounded-xl shadow-sm hover:bg-[#138A59] cursor-pointer"
          >
            Apply for Admission
          </button>
        </div>
      </div>
    </div>
  );
}

export function CoursesPage({ onNavigate }: PublicPageProps) {
  const { state } = useAcademy();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CourseCategory | 'All'>('All');
  const [mode, setMode] = useState<LearningMode | 'All'>('All');

  const categories: (CourseCategory | 'All')[] = [
    'All',
    'School & University',
    'Languages',
    'Technology & AI',
    'Career & Test Prep',
  ];

  const modes: (LearningMode | 'All')[] = ['All', 'Online', 'Physical', 'Hybrid'];

  const filtered = useMemo(
    () => filterCourses(state.courses, { query, category, mode }),
    [state.courses, query, category, mode]
  );

  const getTeacherName = (teacherId: string) =>
    state.teachers.find((t) => t.id === teacherId)?.fullName ?? 'SANJA Faculty';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold text-[#2563EB] mb-2">
          14 Academic &amp; Skill Tracks
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#102C54]">
          Complete Course Catalog
        </h1>
        <p className="mt-3 text-[#102C54]/75">
          Explore all 14 academic, language, computer, AI, and test preparation courses offered online and on campus.
        </p>
      </div>

      {/* Filters Toolbar */}
      <div className="mt-8 bg-white border border-[#102C54]/10 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-6 relative">
            <Search className="w-4 h-4 text-[#102C54]/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search courses (e.g. AI, Class 1-12, English, MS Office)..."
              aria-label="Search courses"
              className="w-full pl-10 pr-4 py-2.5 text-sm border border-[#102C54]/15 rounded-xl bg-[#F5F8FC] text-[#102C54] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:bg-white"
            />
          </div>

          <div className="md:col-span-6 flex flex-wrap items-center gap-2">
            {modes.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  mode === m
                    ? 'bg-[#102C54] text-white shadow-xs'
                    : 'bg-[#F5F8FC] text-[#102C54]/80 hover:bg-[#2563EB]/10 hover:text-[#2563EB]'
                }`}
              >
                {m === 'All' ? 'All Modes' : m}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#102C54]/10">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                category === cat
                  ? 'bg-[#2563EB] text-white'
                  : 'text-[#102C54]/75 hover:bg-[#F5F8FC]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Results Count */}
      <p className="mt-6 text-xs text-[#102C54]/70 font-semibold tabular-nums">
        Showing {filtered.length} of {state.courses.length} courses
      </p>

      {filtered.length === 0 ? (
        <div className="mt-6 bg-white border border-[#102C54]/10 rounded-2xl p-10 text-center">
          <BookOpen className="w-8 h-8 text-[#2563EB] mx-auto" />
          <h2 className="mt-3 font-display text-lg font-bold text-[#102C54]">
            No courses match your filters
          </h2>
          <p className="mt-1 text-sm text-[#102C54]/70">
            Clear your search query or switch back to all categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('All');
              setMode('All');
            }}
            className="mt-4 px-5 py-2.5 text-sm font-semibold text-white bg-[#2563EB] rounded-xl cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((course) => {
            const accent = getCourseAccent(course.category);
            return (
              <article
                key={course.id}
                className={`bg-white border border-[#102C54]/10 ${accent.topBar} rounded-2xl p-6 flex flex-col justify-between shadow-xs hover:shadow-md transition-all`}
              >
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-semibold text-[#102C54]/60">{course.code}</span>
                    <span className={`font-semibold ${accent.labelColor}`}>{course.ageGroup}</span>
                  </div>
                  <h2 className="mt-2 font-display text-xl font-bold text-[#102C54]">
                    {course.title}
                  </h2>
                  <p className="mt-1 text-xs text-[#102C54]/65">
                    {course.category} · {course.duration} · {getTeacherName(course.teacherId)}
                  </p>
                  <p className="mt-3 text-sm text-[#102C54]/80 leading-relaxed">
                    {course.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#102C54]/10 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-mono text-base font-bold text-[#102C54] tabular-nums">
                      {formatCurrencyPKR(course.monthlyFee)}
                      <span className="text-xs font-normal text-[#102C54]/60">/month</span>
                    </p>
                    <p className="text-xs text-[#102C54]/65 mt-0.5">
                      {course.modes.join(' · ')}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('register', course.id)}
                    className="px-4 py-2 bg-[#16A36A] text-white text-xs font-semibold rounded-xl shadow-xs hover:bg-[#138A59] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Enroll Now
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function EducationModesPage({
  initialMode,
  onNavigate,
}: PublicPageProps & { initialMode: 'online' | 'physical' }) {
  const { state } = useAcademy();
  const [tab, setTab] = useState<'online' | 'physical'>(initialMode);

  React.useEffect(() => {
    setTab(initialMode);
  }, [initialMode]);

  const relevantClasses = state.classes.filter((c) =>
    tab === 'online' ? c.mode === 'Online' : c.mode === 'Physical'
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 border-b border-[#102C54]/10">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-[#102C54]">
            {tab === 'online' ? 'Online Education Portal' : 'Physical Campus Classes'}
          </h1>
          <p className="mt-2 text-[#102C54]/75">
            {tab === 'online'
              ? 'Live interactive classes, recorded HD lectures, and digital MCQ exams from anywhere.'
              : 'Dedicated classrooms, computer labs, and daily faculty supervision on campus.'}
          </p>
        </div>

        <div className="inline-flex p-1 bg-white border border-[#102C54]/15 rounded-xl self-start">
          <button
            type="button"
            onClick={() => {
              setTab('online');
              onNavigate('online');
            }}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tab === 'online' ? 'bg-[#2563EB] text-white shadow-xs' : 'text-[#102C54]/75 hover:text-[#102C54]'
            }`}
          >
            Online Education
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('physical');
              onNavigate('physical');
            }}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tab === 'physical' ? 'bg-[#16A36A] text-white shadow-xs' : 'text-[#102C54]/75 hover:text-[#102C54]'
            }`}
          >
            Physical Classes
          </button>
        </div>
      </div>

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-6">
          <div className="h-full min-h-[280px] rounded-2xl overflow-hidden border border-[#102C54]/10 shadow-sm">
            <ResilientImage
              src={
                tab === 'online'
                  ? '/src/assets/images/online_education_class_1795858410588.jpg'
                  : '/src/assets/images/physical_classroom_1795858409898.jpg'
              }
              alt={tab === 'online' ? 'Online live learning setup' : 'Physical classroom teaching'}
              className="w-full h-full object-cover"
              fallbackTitle={tab === 'online' ? 'Online Education' : 'Physical Classes'}
            />
          </div>
        </div>

        <div className="lg:col-span-6 bg-white border border-[#102C54]/10 rounded-2xl p-6 sm:p-8 flex flex-col justify-between shadow-xs">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#102C54]">
              {tab === 'online'
                ? 'Designed for Mobile & Desktop Learners'
                : 'Structured Campus Discipline & Lab Access'}
            </h2>
            <ul className="mt-5 space-y-3 text-sm text-[#102C54]/80">
              {(tab === 'online'
                ? [
                    'Live interactive sessions with direct teacher Q&A',
                    'On-demand HD video lesson library for revision',
                    'Downloadable PDF study guides & worksheet packets',
                    'Timed online MCQ tests with automatic instant grading',
                  ]
                : [
                    'Morning & afternoon batches for Class 1–12 and University students',
                    'Hands-on computer & AI lab workstations for practical IT tracks',
                    'Printed practice tests, weekly assessments, and parent progress updates',
                    'Direct attendance and physical timetable tracking in your portal',
                  ]
              ).map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#16A36A] mt-0.5 shrink-0" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8 pt-6 border-t border-[#102C54]/10 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('register')}
              className="px-5 py-2.5 bg-[#16A36A] text-white text-sm font-semibold rounded-xl shadow-sm hover:bg-[#138A59] cursor-pointer"
            >
              Register for {tab === 'online' ? 'Online' : 'Physical'} Mode
            </button>
            <button
              type="button"
              onClick={() => onNavigate('courses')}
              className="px-5 py-2.5 border border-[#2563EB]/30 text-[#2563EB] bg-[#F5F8FC] text-sm font-semibold rounded-xl hover:bg-[#2563EB] hover:text-white transition-colors cursor-pointer"
            >
              View Course Fees
            </button>
          </div>
        </div>
      </div>

      {/* Live Demo Timetable Preview */}
      <div className="mt-12 bg-white border border-[#102C54]/10 rounded-2xl p-6 sm:p-8 shadow-xs">
        <div className="flex items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="font-display text-xl font-bold text-[#102C54]">
              Sample {tab === 'online' ? 'Online' : 'Physical Campus'} Class Schedule
            </h2>
            <p className="text-xs text-[#102C54]/60 mt-1">
              Preview timetable from demo batch records
            </p>
          </div>
          <Calendar className="w-5 h-5 text-[#2563EB]" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#102C54]/10 text-xs text-[#102C54]/60">
                <th className="py-3 pr-4 font-semibold">Course</th>
                <th className="py-3 pr-4 font-semibold">Session Topic</th>
                <th className="py-3 pr-4 font-semibold">Days</th>
                <th className="py-3 pr-4 font-semibold">Time</th>
                <th className="py-3 font-semibold">{tab === 'online' ? 'Portal Link' : 'Classroom'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#102C54]/10">
              {relevantClasses.map((cls) => {
                const course = state.courses.find((c) => c.id === cls.courseId);
                return (
                  <tr key={cls.id} className="hover:bg-[#F5F8FC]">
                    <td className="py-3.5 pr-4 font-semibold text-[#102C54]">
                      {course?.title ?? cls.courseId}
                    </td>
                    <td className="py-3.5 pr-4 text-[#102C54]/80">{cls.title}</td>
                    <td className="py-3.5 pr-4 text-[#102C54]/70">{cls.dayOfWeek}</td>
                    <td className="py-3.5 pr-4 font-mono text-xs text-[#2563EB] font-semibold tabular-nums">
                      {cls.startTime} – {cls.endTime}
                    </td>
                    <td className="py-3.5 text-xs text-[#102C54]/75">
                      {tab === 'online' ? 'SANJA Live Classroom' : cls.roomOrLink}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || !message.trim()) {
      setError('Please enter your name, a valid email address, and your inquiry message.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#102C54]">
          Contact Admissions &amp; Campus Desk
        </h1>
        <p className="mt-3 text-[#102C54]/75">
          Have questions about Class 1–12 batches, online timings, or IT &amp; AI courses? Reach our academic advisors directly.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#102C54]/10 rounded-2xl p-6 space-y-5 shadow-xs">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" />
              <div>
                <h2 className="font-display text-sm font-bold text-[#102C54]">Main Campus</h2>
                <p className="text-sm text-[#102C54]/75 mt-1">
                  Academic Block B, Main Boulevard, Gulberg III, Lahore
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-[#16A36A] shrink-0 mt-0.5" />
              <div>
                <h2 className="font-display text-sm font-bold text-[#102C54]">Admissions Phone</h2>
                <p className="font-mono text-sm text-[#102C54]/75 mt-1 tabular-nums">
                  +92 300 000 4120
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" />
              <div>
                <h2 className="font-display text-sm font-bold text-[#102C54]">Admissions Email</h2>
                <p className="text-sm text-[#102C54]/75 mt-1">
                  admissions@sanjaacademy.demo
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-[#F5C542] shrink-0 mt-0.5" />
              <div>
                <h2 className="font-display text-sm font-bold text-[#102C54]">Office Hours</h2>
                <p className="text-sm text-[#102C54]/75 mt-1">
                  Monday – Saturday · 09:00 AM – 08:00 PM
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl overflow-hidden border border-[#102C54]/10 shadow-xs">
            <ResilientImage
              src="/src/assets/images/course_tech_ai_1795858411015.jpg"
              alt="SANJA ACADEMY technology lab"
              className="w-full aspect-[4/3] object-cover"
              fallbackTitle="SANJA ACADEMY Labs"
            />
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#102C54]/10 rounded-2xl p-6 sm:p-8 shadow-xs">
          <h2 className="font-display text-xl font-bold text-[#102C54]">
            Send an Inquiry
          </h2>

          {submitted ? (
            <div className="mt-6 p-6 bg-[#16A36A]/10 border border-[#16A36A]/30 rounded-xl">
              <div className="flex items-center gap-2 text-[#16A36A] font-bold">
                <CheckCircle2 className="w-5 h-5" />
                <span>Inquiry Recorded (Demo Mode)</span>
              </div>
              <p className="mt-2 text-sm text-[#102C54]/80">
                Thank you, {name}. Your message has been captured locally for preview. Connect Firebase in the backend setup phase to route inquiries directly to Firestore.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setName('');
                  setEmail('');
                  setPhone('');
                  setMessage('');
                }}
                className="mt-4 px-5 py-2.5 text-xs font-semibold text-white bg-[#16A36A] rounded-xl hover:bg-[#138A59] cursor-pointer"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {error && (
                <div role="alert" className="p-3.5 rounded-xl bg-[#F5C542]/20 border border-[#F5C542] text-xs font-medium text-[#102C54]">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-semibold text-[#102C54] mb-1.5">
                    Full Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full px-3.5 py-2.5 text-sm border border-[#102C54]/15 bg-[#F5F8FC] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:bg-white"
                  />
                </div>
                <div>
                  <label htmlFor="contact-phone" className="block text-xs font-semibold text-[#102C54] mb-1.5">
                    Phone Number
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+92 300 0000000"
                    className="w-full px-3.5 py-2.5 text-sm border border-[#102C54]/15 bg-[#F5F8FC] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-email" className="block text-xs font-semibold text-[#102C54] mb-1.5">
                  Email Address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 text-sm border border-[#102C54]/15 bg-[#F5F8FC] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:bg-white"
                />
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs font-semibold text-[#102C54] mb-1.5">
                  Course or Admission Question
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us which course and learning mode (Online or Physical) you are interested in..."
                  className="w-full px-3.5 py-2.5 text-sm border border-[#102C54]/15 bg-[#F5F8FC] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:bg-white"
                />
              </div>

              <button
                type="submit"
                className="px-6 py-3 bg-[#16A36A] text-white text-sm font-semibold rounded-xl shadow-sm shadow-[#16A36A]/20 hover:bg-[#138A59] transition-all cursor-pointer"
              >
                Submit Inquiry
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
