import { ReactNode, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { Calendar, Clock, CheckSquare, Activity, MoreHorizontal, Monitor, Smartphone, Bell } from 'lucide-react';
import medHubLogo from 'figma:asset/134a897004faa87e949c881b0f7a58093546049a.png';
import { Helmet } from 'react-helmet-async';
import { FloatingActionButton } from './FloatingActionButton';
import { PhoneNotificationBanner } from './PhoneNotificationBanner';
import { FrameToaster } from './FrameToast';
import { useApp } from '../contexts/AppContext';
import { LayoutContext } from '../contexts/LayoutContext';

// ── MedHub logo inside a white pill ──────────────────────────────────────
function MedHubLogo({ height = 22 }: { height?: number }) {
  return (
    <div className="flex items-center justify-center bg-white rounded-lg" style={{ padding: '4px 10px' }}>
      <img src={medHubLogo} alt="MedHub" style={{ height, width: 'auto', display: 'block' }} />
    </div>
  );
}

interface LayoutProps {
  children: ReactNode;
  title?: string;
}

const PAGE_TITLES: Record<string, string> = {
  '/':           'Calendar',
  '/work-hours': 'Work Hours',
  '/task':       'Tasks',
  '/procedures': 'Procedures',
  '/more':       'More',
};

// Helper to get Monday ISO of current week
function getMondayISO(): string {
  const d = new Date();
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  const m = new Date(d);
  m.setDate(diff);
  m.setHours(0, 0, 0, 0);
  return m.toISOString().slice(0, 10);
}

export function Layout({ children, title = 'Time Tracker' }: LayoutProps) {
  const location = useLocation();
  const [isMobileView, setIsMobileView] = useState(true);
  const [notifTrigger, setNotifTrigger] = useState(0);
  const { workEntries, currentRotation, addWorkEntry, updateWorkEntry } = useApp();

  const activeEntry = workEntries.find(e => !e.checkOutTime);

  // Compute current-week stats for the notification banner
  const mondayISO = getMondayISO();
  const weekEntries = workEntries.filter(
    e => e.weekOf?.slice(0, 10) === mondayISO && !e.isDayOff,
  );
  const hoursLogged = weekEntries.reduce((s, e) => s + (e.totalHours ?? 0), 0);
  const daysLogged  = new Set(weekEntries.map(e => e.date)).size;

  const navItems = [
    { path: '/',           label: 'Calendar',   icon: Calendar },
    { path: '/work-hours', label: 'Work Hours', icon: Clock },
    { path: '/task',       label: 'Task',        icon: CheckSquare },
    { path: '/procedures', label: 'Procedures', icon: Activity },
    { path: '/more',       label: 'More',        icon: MoreHorizontal },
  ];

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const currentPageTitle =
    Object.entries(PAGE_TITLES).find(([path]) =>
      path === '/' ? location.pathname === '/' : location.pathname.startsWith(path),
    )?.[1] ?? title;

  return (
    <LayoutContext.Provider value={{ isMobileView }}>
      <Helmet>
        <title>{title} - MedHub</title>
        <meta name="description" content="Medical resident work hours submission and tracking application" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </Helmet>

      {/* ── View toggle (always visible, floats top-right) ─────────── */}
      <div className="fixed top-4 right-4 z-[9999] flex items-center gap-1 bg-white/90 backdrop-blur shadow-lg rounded-full p-1 border border-slate-200">
        <button
          onClick={() => setIsMobileView(false)}
          className={`px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-2 transition-all ${
            !isMobileView ? 'bg-[#1b3950] text-white shadow-md' : 'text-[#58595b] hover:bg-slate-100'
          }`}
        >
          <Monitor className="w-3.5 h-3.5" />
          Desktop
        </button>
        <button
          onClick={() => setIsMobileView(true)}
          className={`px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-2 transition-all ${
            isMobileView ? 'bg-[#1b3950] text-white shadow-md' : 'text-[#58595b] hover:bg-slate-100'
          }`}
        >
          <Smartphone className="w-3.5 h-3.5" />
          Mobile
        </button>
      </div>

      {/* ── Outer wrapper ───────────────────────────────────────────── */}
      <div
        className={`min-h-screen transition-all duration-300 ${
          isMobileView
            ? 'bg-slate-300 flex flex-col justify-center items-center py-8 gap-4'
            : 'bg-[#F0F4F8] flex'
        }`}
      >
        {/* ── Frame / desktop shell ───────────────────────────────── */}
        <div
          id="mobile-frame-container"
          className={`transition-all duration-300 relative ${
            isMobileView
              ? 'w-[375px] h-[812px] bg-[#F0F4F8] shadow-2xl rounded-[3rem] border-[8px] border-[#1b3950] overflow-hidden flex flex-col isolate'
              : 'flex flex-1 min-h-screen'
          }`}
        >
          {/* ── Desktop sidebar ──────────────────────────────────── */}
          {!isMobileView && (
            <aside
              className="hidden md:flex flex-col w-64 shrink-0 sticky top-0 h-screen"
              style={{ background: '#1b3950' }}
            >
              <div className="p-6 border-b border-white/10">
                <MedHubLogo height={28} />
              </div>

              <nav className="flex-1 p-4 overflow-y-auto">
                <div className="space-y-1">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.path);
                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                          active
                            ? 'bg-white/15 text-white'
                            : 'text-white/60 hover:bg-white/10 hover:text-white/90'
                        }`}
                      >
                        <Icon className="w-5 h-5 shrink-0" />
                        <span className="text-sm">{item.label}</span>
                        {active && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-[#2c84c1]" />}
                      </Link>
                    );
                  })}
                </div>
              </nav>

              <div className="p-4 border-t border-white/10">
                <div className="bg-white/8 rounded-xl p-4 border border-white/10">
                  <p className="text-white/80 text-sm">💡 Quick Tip</p>
                  <p className="text-white/60 text-sm mt-1.5 leading-relaxed">
                    Check in/out daily, then submit your week on Friday
                  </p>
                </div>
              </div>
            </aside>
          )}

          {/* ── Main content column ──────────────────────────────── */}
          <div
            className={`flex flex-col ${
              isMobileView ? 'flex-1 h-full overflow-hidden' : 'flex-1 min-h-screen'
            }`}
          >
            {/* Mobile header */}
            {isMobileView && (
              <header
                className="shrink-0 shadow-sm z-10 border-b border-white/60"
                style={{ background: '#1b3950' }}
              >
                <div className="px-4 py-3.5 flex items-center justify-center">
                  <MedHubLogo height={24} />
                </div>
              </header>
            )}

            {/* Desktop page header */}
            {!isMobileView && (
              <header className="shrink-0 sticky top-0 z-20 border-b border-slate-200/80 bg-white shadow-sm px-6 py-4 flex items-center gap-4">
                <div>
                  <h1
                    className="text-[#1b3950] text-lg"
                    style={{ fontFamily: 'Roboto, sans-serif', fontWeight: 600 }}
                  >
                    {currentPageTitle}
                  </h1>
                  <p className="text-slate-600 text-sm mt-0.5">MedHub Resident Time Tracker</p>
                </div>
              </header>
            )}

            {/* Page content */}
            <main
              className={`flex-1 ${
                isMobileView
                  ? 'overflow-y-auto pb-28 scrollbar-hide'
                  : 'overflow-y-auto'
              }`}
            >
              {children}
            </main>

            {isMobileView && <FrameToaster />}

            {/* Mobile bottom navigation */}
            {isMobileView && (
              <nav
                className="shrink-0 bg-white border-t absolute bottom-0 left-0 right-0 z-20"
                style={{ borderColor: '#e1e0dd' }}
              >
                <div className="grid grid-cols-5 gap-0.5 px-1.5 py-2">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.path);
                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        className={`flex flex-col items-center py-1.5 px-1 rounded-xl transition-all duration-200 ${
                          active ? 'bg-[#e3f0fd]' : 'hover:bg-slate-50'
                        }`}
                      >
                        <Icon
                          className="w-5 h-5 mb-0.5 shrink-0"
                          style={{ color: active ? '#1b3950' : '#58595b' }}
                        />
                        <span
                          className="text-xs leading-tight text-center tracking-tight"
                          style={{
                            color: active ? '#1b3950' : '#58595b',
                            fontWeight: active ? 500 : 400,
                          }}
                        >
                          {item.label}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </nav>
            )}
          </div>

          {/* FAB — Work Hours tab only; floating pill hidden (inline button in WeeklySubmit) */}
          {isActive('/work-hours') && (
            <FloatingActionButton
              onAddEntry={addWorkEntry}
              onUpdateEntry={updateWorkEntry}
              currentRotation={currentRotation}
              activeEntry={activeEntry}
              workEntries={workEntries}
              hideFloatingButton={true}
            />
          )}

          {/* ── Phone notification banner (mobile only) ──────────── */}
          {isMobileView && (
            <PhoneNotificationBanner
              hoursLogged={hoursLogged}
              daysLogged={daysLogged}
              triggerKey={notifTrigger}
            />
          )}
        </div>

        {/* ── Demo replay button — shown below phone in mobile view ── */}
        {isMobileView && (
          <button
            onClick={() => setNotifTrigger(k => k + 1)}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/80 backdrop-blur border border-slate-300 shadow text-sm text-slate-600 hover:bg-white transition-all"
          >
            <Bell className="w-3.5 h-3.5 text-[#00548B]" />
            Preview notification
          </button>
        )}
      </div>
    </LayoutContext.Provider>
  );
}
