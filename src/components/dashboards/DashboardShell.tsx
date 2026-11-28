import React, { useState } from 'react';
import { Bell, LogOut, Menu, X } from 'lucide-react';
import { BrandMark } from '../BrandMark';
import type { UserRole } from '../../types/academy';

export interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

interface DashboardShellProps {
  roleLabel: string;
  userName: string;
  userRole: UserRole;
  navItems: NavItem[];
  activeTab: string;
  onSelectTab: (tabId: string) => void;
  unreadNotifications: number;
  onOpenNotifications?: () => void;
  onSignOut: () => void;
  children: React.ReactNode;
}

export function DashboardShell({
  roleLabel,
  userName,
  navItems,
  activeTab,
  onSelectTab,
  unreadNotifications,
  onOpenNotifications,
  onSignOut,
  children,
}: DashboardShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const activeItem = navItems.find((item) => item.id === activeTab) ?? navItems[0];

  const handleNavClick = (id: string) => {
    onSelectTab(id);
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F5F8FC] text-[#102C54] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-[#102C54] text-white border-r border-white/10">
        <div className="h-16 px-5 flex items-center border-b border-white/15">
          <BrandMark light />
        </div>

        <div className="px-5 py-4 border-b border-white/15">
          <p className="text-xs font-semibold text-[#F5C542] tracking-wide">
            {roleLabel}
          </p>
          <p className="mt-0.5 text-sm font-bold text-white truncate">
            {userName}
          </p>
          <p className="mt-1 text-[11px] text-white/70">
            Demo Mode · Local Data
          </p>
        </div>

        <nav
          aria-label={`${roleLabel} sections`}
          className="flex-1 overflow-y-auto px-3 py-4 space-y-1"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.id === activeTab;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#2563EB] text-white font-semibold shadow-sm'
                    : 'text-white/85 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="inline-flex items-center gap-2.5 min-w-0">
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#F5C542]' : ''}`} />
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span
                    className={`font-mono text-xs px-1.5 py-0.5 rounded-md font-bold tabular-nums ${
                      isActive ? 'bg-[#F5C542] text-[#102C54]' : 'bg-white/15 text-white'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/15">
          <button
            type="button"
            onClick={onSignOut}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-white/85 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#102C54]/60"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] bg-[#102C54] text-white flex flex-col h-full z-10 shadow-xl">
            <div className="h-14 px-4 flex items-center justify-between border-b border-white/15">
              <BrandMark light />
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close portal menu"
                className="w-10 h-10 inline-flex items-center justify-center rounded-xl text-white/85 hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="px-4 py-3 border-b border-white/15">
              <p className="text-xs font-semibold text-[#F5C542] tracking-wide">{roleLabel}</p>
              <p className="text-sm font-bold text-white truncate">{userName}</p>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = item.id === activeTab;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`w-full min-h-[44px] flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-sm font-medium cursor-pointer ${
                      isActive ? 'bg-[#2563EB] text-white font-semibold' : 'text-white/85 hover:bg-white/10'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2.5 min-w-0">
                      <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#F5C542]' : ''}`} />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {typeof item.badge === 'number' && item.badge > 0 && (
                      <span className="font-mono text-xs tabular-nums">{item.badge}</span>
                    )}
                  </button>
                );
              })}
            </nav>
            <div className="p-3 border-t border-white/15">
              <button
                type="button"
                onClick={onSignOut}
                className="w-full min-h-[44px] flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-white/85 hover:bg-white/10 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Viewport */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-14 lg:h-16 bg-white border-b border-[#102C54]/10 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open portal navigation"
              className="lg:hidden w-10 h-10 inline-flex items-center justify-center rounded-xl border border-[#102C54]/15 bg-[#F5F8FC] text-[#102C54] hover:bg-[#2563EB] hover:text-white shrink-0 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="text-xs text-[#102C54]/65 truncate">
                SANJA ACADEMY / {roleLabel} / <span className="text-[#102C54] font-bold">{activeItem?.label}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden md:inline-block text-xs text-[#102C54]/70 font-medium whitespace-nowrap">
              Demo Mode · Firebase Not Connected
            </span>

            {onOpenNotifications && (
              <button
                type="button"
                onClick={onOpenNotifications}
                aria-label={`Notifications (${unreadNotifications} unread)`}
                className="relative w-10 h-10 inline-flex items-center justify-center rounded-xl border border-[#102C54]/15 bg-[#F5F8FC] text-[#102C54] hover:border-[#2563EB] cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {unreadNotifications > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#F5C542] text-[#102C54] font-mono text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadNotifications}
                  </span>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={onSignOut}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-[#102C54]/20 text-[#102C54] bg-white rounded-xl hover:bg-[#102C54] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
