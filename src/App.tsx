import React, { useState } from 'react';
import { AcademyProvider, useAcademy } from './context/AcademyContext';
import { PublicLayout, type PublicRoute } from './components/PublicLayout';
import {
  AboutPage,
  ContactPage,
  CoursesPage,
  EducationModesPage,
  HomePage,
} from './components/public/HomeAndInfoPages';
import { LoginPage, RegistrationPage } from './components/public/AuthPages';
import { StudentDashboard } from './components/dashboards/StudentDashboard';
import { TeacherDashboard } from './components/dashboards/TeacherDashboard';
import { AdminDashboard } from './components/dashboards/AdminDashboard';

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message || 'Unexpected rendering error.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F5F8FC] flex items-center justify-center p-6">
          <div className="bg-white border border-[#102C54]/10 rounded-2xl p-8 max-w-md w-full text-center space-y-4 shadow-sm">
            <h1 className="font-display text-xl font-bold text-[#102C54]">
              SANJA ACADEMY encountered an error
            </h1>
            <p className="text-sm text-[#102C54]/75">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-[#16A36A] text-white text-sm font-semibold rounded-xl shadow-xs hover:bg-[#138A59] cursor-pointer"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function SanjaAcademyRouter() {
  const { currentUser } = useAcademy();
  const [route, setRoute] = useState<PublicRoute>('home');
  const [preselectedCourseId, setPreselectedCourseId] = useState<string | undefined>(undefined);
  const wasLoggedInRef = React.useRef(false);

  React.useEffect(() => {
    if (wasLoggedInRef.current && !currentUser) {
      setRoute('login');
    }
    wasLoggedInRef.current = Boolean(currentUser);
  }, [currentUser]);

  const handleNavigate = (nextRoute: PublicRoute, courseId?: string) => {
    setRoute(nextRoute);
    if (courseId) {
      setPreselectedCourseId(courseId);
    }
  };

  if (currentUser) {
    if (currentUser.role === 'student') {
      return <StudentDashboard />;
    }
    if (currentUser.role === 'teacher') {
      return <TeacherDashboard />;
    }
    if (currentUser.role === 'admin') {
      return <AdminDashboard />;
    }
  }

  return (
    <PublicLayout currentRoute={route} onNavigate={(r) => handleNavigate(r)}>
      {route === 'home' && <HomePage onNavigate={handleNavigate} />}
      {route === 'about' && <AboutPage onNavigate={handleNavigate} />}
      {route === 'courses' && <CoursesPage onNavigate={handleNavigate} />}
      {route === 'online' && (
        <EducationModesPage initialMode="online" onNavigate={handleNavigate} />
      )}
      {route === 'physical' && (
        <EducationModesPage initialMode="physical" onNavigate={handleNavigate} />
      )}
      {route === 'contact' && <ContactPage />}
      {route === 'login' && <LoginPage onNavigate={handleNavigate} />}
      {route === 'register' && (
        <RegistrationPage
          onNavigate={handleNavigate}
          preselectedCourseId={preselectedCourseId}
        />
      )}
    </PublicLayout>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <AcademyProvider>
        <SanjaAcademyRouter />
      </AcademyProvider>
    </AppErrorBoundary>
  );
}
