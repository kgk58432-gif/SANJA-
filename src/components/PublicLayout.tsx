import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { BrandMark } from '../components/BrandMark';

export type PublicRoute =
  | 'home'
  | 'about'
  | 'courses'
  | 'online'
  | 'physical'
  | 'contact'
  | 'login'
  | 'register';

interface PublicLayoutProps {
  currentRoute: PublicRoute;
  onNavigate: (route: PublicRoute) => void;
  children: React.ReactNode;
}

export function PublicLayout({
  currentRoute,
  onNavigate,
  children,
}: PublicLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (route: PublicRoute) => {
    onNavigate(route);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navItems: { route: PublicRoute; label: string }[] = [
    { route: 'home', label: 'Home' },
    { route: 'about', label: 'About' },
    { route: 'courses', label: 'Courses' },
    { route: 'online', label: 'Online' },
    { route: 'physical', label: 'Physical' },
    { route: 'contact', label: 'Contact' },
  ];

  const isModesActive = currentRoute === 'online' || currentRoute === 'physical';

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F8FC] text-[#102C54]">
      <header className="sticky top-0 z-40 bg-[#102C54] text-white border-b border-white/15 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5C542] rounded-md cursor-pointer"
            aria-label="SANJA ACADEMY Home"
          >
            <BrandMark light />
          </button>

          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-7 text-sm font-medium"
          >
            {[
              { route: 'home' as const, label: 'Home', active: currentRoute === 'home' },
              { route: 'about' as const, label: 'About', active: currentRoute === 'about' },
              { route: 'courses' as const, label: 'Courses', active: currentRoute === 'courses' },
              {
                route: 'online' as const,
                label: 'Classes',
                active: isModesActive,
              },
              { route: 'contact' as const, label: 'Contact', active: currentRoute === 'contact' },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`whitespace-nowrap shrink-0 py-1.5 border-b-2 transition-colors cursor-pointer ${
                  item.active
                    ? 'border-[#F5C542] text-[#F5C542] font-semibold'
                    : 'border-transparent text-white/85 hover:text-white hover:border-[#2563EB]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleNav('login')}
              className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-white bg-[#16A36A] rounded-xl shadow-sm shadow-[#16A36A]/25 hover:bg-[#138A59] transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              Portal Login
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl border border-white/25 text-white hover:bg-white/10 cursor-pointer"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-white/15 bg-[#102C54] px-4 py-4">
            <nav aria-label="Mobile navigation" className="grid grid-cols-2 gap-2">
              {navItems.map((item) => (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleNav(item.route)}
                  className={`min-h-[44px] px-3.5 py-2 rounded-xl text-left text-sm font-medium transition-colors cursor-pointer ${
                    currentRoute === item.route
                      ? 'bg-[#2563EB] text-white font-semibold'
                      : 'text-white/90 hover:bg-white/10'
                  }`}
                >
                  {item.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => handleNav('login')}
                className={`min-h-[44px] px-3.5 py-2 rounded-xl text-left text-sm font-semibold transition-colors cursor-pointer ${
                  currentRoute === 'login'
                    ? 'bg-[#F5C542] text-[#102C54]'
                    : 'bg-white text-[#102C54] hover:bg-[#F5F8FC]'
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => handleNav('register')}
                className="min-h-[44px] px-3.5 py-2 rounded-xl text-left text-sm font-semibold bg-[#16A36A] text-white hover:bg-[#138A59] transition-colors cursor-pointer"
              >
                Register
              </button>
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="bg-[#102C54] text-white border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-white/15">
            <div className="md:col-span-2">
              <BrandMark light />
              <p className="mt-3 text-sm text-white/80 max-w-md leading-relaxed">
                <span className="text-[#F5C542] font-semibold">Learn Today, Lead Tomorrow.</span>{' '}
                SANJA ACADEMY delivers structured online and physical education for school learners, university students, and career professionals.
              </p>
              <p className="mt-4 text-xs text-white/65">
                Preview Environment · Demo data active until Firebase Auth, Firestore, and Storage are configured.
              </p>
            </div>

            <div>
              <h2 className="font-display text-sm font-semibold text-[#F5C542] mb-3">
                Academy Pages
              </h2>
              <ul className="space-y-2 text-sm text-white/85">
                <li>
                  <button type="button" onClick={() => handleNav('about')} className="hover:text-[#F5C542] transition-colors cursor-pointer">
                    About Us
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleNav('courses')} className="hover:text-[#F5C542] transition-colors cursor-pointer">
                    All 14 Courses
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleNav('online')} className="hover:text-[#F5C542] transition-colors cursor-pointer">
                    Online Education
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleNav('physical')} className="hover:text-[#F5C542] transition-colors cursor-pointer">
                    Physical Classes
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="font-display text-sm font-semibold text-[#F5C542] mb-3">
                Admissions & Portals
              </h2>
              <ul className="space-y-2 text-sm text-white/85">
                <li>
                  <button type="button" onClick={() => handleNav('register')} className="hover:text-[#F5C542] transition-colors cursor-pointer">
                    Student Registration
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleNav('login')} className="hover:text-[#F5C542] transition-colors cursor-pointer">
                    Student / Teacher / Admin Login
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleNav('contact')} className="hover:text-[#F5C542] transition-colors cursor-pointer">
                    Contact Campus
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-white/70">
            <p>© {new Date().getFullYear()} SANJA ACADEMY. All rights reserved.</p>
            <p>Main Campus · Online Live Portal · Hybrid Timetable</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
