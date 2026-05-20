import { useState, useEffect } from 'react';

function fmt12(t: string): string {
  const [h, m] = t.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}
import { Plus, Clock, X, Check } from 'lucide-react';
import {
  CheckInSelectionForm,
  getAssignmentLabel,
  getSitesForAssignment,
  SCHEDULE_ASSIGNMENTS,
} from './CheckInSelectionForm';
import { WorkEntry } from '../contexts/AppContext';
import { toast } from 'sonner@2.0.3';
import { TimeInput12 } from './TimeInput12';
import { useLayout } from '../contexts/LayoutContext';

type FloatingActionButtonProps = {
  onAddEntry: (entry: WorkEntry) => void;
  onUpdateEntry: (id: string, updates: Partial<WorkEntry>) => void;
  currentRotation: string;
  activeEntry?: WorkEntry;
  workEntries?: WorkEntry[];
};

const DEFAULT_ASSIGNMENT = SCHEDULE_ASSIGNMENTS[0].id;

function getMondayOfWeek(date: Date): string {
  const d = new Date(date);
  const day = d.getDay();
  d.setDate(d.getDate() - day + (day === 0 ? -6 : 1));
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

function calcHours(checkIn: string, checkOut: string): number {
  const [inH, inM]   = checkIn.split(':').map(Number);
  const [outH, outM] = checkOut.split(':').map(Number);
  let h = outH - inH, m = outM - inM;
  if (m < 0) { h -= 1; m += 60; }
  if (h < 0) h += 24;
  return h + m / 60;
}

/** Returns ISO date string (YYYY-MM-DD) for the 7 days of the current week */
function getCurrentWeekDates(): { label: string; value: string; iso: string }[] {
  const today = new Date();
  const dow = today.getDay();
  const monday = new Date(today);
  monday.setDate(today.getDate() - (dow === 0 ? 6 : dow - 1));
  monday.setHours(0, 0, 0, 0);
  const days = [];
  const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const localStr = d.toLocaleDateString();
    days.push({
      label: `${dayNames[i]} ${d.getDate()}`,
      value: localStr,
      iso: d.toISOString().slice(0, 10),
    });
  }
  return days;
}

export function FloatingActionButton({
  onAddEntry,
  onUpdateEntry,
  currentRotation,
  activeEntry,
  workEntries,
  hideFloatingButton = false,
}: FloatingActionButtonProps & { hideFloatingButton?: boolean }) {
  const { isMobileView } = useLayout();

  const [showDrawer, setShowDrawer] = useState(false);
  const [mounted,    setMounted]    = useState(false);

  const today = new Date().toLocaleDateString();
  const [selectedDate,  setSelectedDate]  = useState(today);
  const [assignment,    setAssignment]    = useState(DEFAULT_ASSIGNMENT);
  const [site,          setSite]          = useState(getSitesForAssignment(DEFAULT_ASSIGNMENT)[0]);
  const [workHoursType, setWorkHoursType] = useState('Standard');
  const [startTime,     setStartTime]     = useState('07:00');
  const [endTime,       setEndTime]       = useState('17:00');

  const weekDates = getCurrentWeekDates();

  const openDrawer = () => {
    setMounted(true);
    setSelectedDate(today);
    setAssignment(DEFAULT_ASSIGNMENT);
    setSite(getSitesForAssignment(DEFAULT_ASSIGNMENT)[0]);
    setWorkHoursType('Standard');
    setStartTime('07:00');
    setEndTime('17:00');
    requestAnimationFrame(() => requestAnimationFrame(() => setShowDrawer(true)));
  };

  const closeDrawer = () => {
    setShowDrawer(false);
    setTimeout(() => setMounted(false), 320);
  };

  // Listen for inline trigger dispatched by WeeklySubmit's Log Time button
  useEffect(() => {
    const handler = () => openDrawer();
    window.addEventListener('open-log-time-fab', handler);
    return () => window.removeEventListener('open-log-time-fab', handler);
  }, []);

  const handleLogEntry = () => {
    if (!startTime || !endTime) {
      toast.error('Please enter both start and end times');
      return;
    }
    const totalHours = calcHours(startTime, endTime);
    const newEntry: WorkEntry = {
      id:           Date.now().toString(),
      date:         selectedDate,
      weekOf:       getMondayOfWeek(new Date(selectedDate.replace(/(\d+)\/(\d+)\/(\d+)/, '$3-$1-$2'))),
      rotation:     currentRotation,
      assignment:   getAssignmentLabel(assignment),
      checkInTime:  startTime,
      checkOutTime: endTime,
      totalHours,
      submitted:    false,
      location:     site,
      shiftType:    workHoursType,
    };
    onAddEntry(newEntry);
    closeDrawer();
    toast.success('Time logged', {
      description: `${getAssignmentLabel(assignment)} · ${fmt12(startTime)}–${fmt12(endTime)} · ${totalHours.toFixed(1)} hrs`,
    });
  };

  // Duration preview
  const duration = (() => {
    if (!startTime || !endTime) return null;
    const h   = calcHours(startTime, endTime);
    const hrs = Math.floor(h);
    const min = Math.round((h - hrs) * 60);
    return hrs > 0 ? `${hrs}h${min > 0 ? ` ${min}m` : ''}` : `${min}m`;
  })();

  const crossMidnight = (() => {
    if (!startTime || !endTime) return false;
    const [inH, inM]   = startTime.split(':').map(Number);
    const [outH, outM] = endTime.split(':').map(Number);
    return outH < inH || (outH === inH && outM <= inM);
  })();

  // Positioning: mobile frame = absolute above bottom nav; desktop = fixed bottom-right
  const fabPosition = isMobileView
    ? 'absolute bottom-[84px] right-3 z-[100]'
    : 'fixed bottom-8 right-8 z-[100]';

  const backdropBase = isMobileView
    ? 'absolute inset-0 z-[110]'
    : 'fixed inset-0 z-[110]';

  const sheetBase = isMobileView
    ? 'absolute bottom-0 left-0 right-0 z-[120] bg-white rounded-t-2xl flex flex-col transition-transform duration-300 ease-out'
    : 'fixed bottom-0 right-0 z-[120] bg-white rounded-tl-2xl flex flex-col transition-transform duration-300 ease-out shadow-2xl';

  const sheetWidth = isMobileView ? '' : 'w-[420px]';

  return (
    <>
      {/* ── FAB Pill — hidden when inline button is used in WeeklySubmit ── */}
      {!showDrawer && !hideFloatingButton && (
        <button
          onClick={openDrawer}
          className={`${fabPosition} h-11 px-4 rounded-full flex items-center gap-2 shadow-md active:scale-95 transition-all duration-200 border`}
          style={{ background: '#ffffff', borderColor: '#275a90', color: '#00548b', boxShadow: '0 2px 10px rgba(39,90,144,0.18)' }}
          aria-label="Log time entry"
        >
          <Plus className="w-4 h-4" />
          <span className="text-sm font-semibold tracking-tight">Log Time</span>
        </button>
      )}

      {/* ── Backdrop ─────────────────────────────────────────────────── */}
      {mounted && (
        <div
          className={`${backdropBase} transition-opacity duration-300`}
          style={{ backgroundColor: showDrawer ? 'rgba(0,0,0,0.4)' : 'rgba(0,0,0,0)' }}
          onClick={closeDrawer}
        />
      )}

      {/* ── Bottom Sheet ──────────────────────────────────────────────── */}
      {mounted && (
        <div
          className={`${sheetBase} ${sheetWidth}`}
          style={{ transform: showDrawer ? 'translateY(0)' : 'translateY(100%)', maxHeight: '88%' }}
          onClick={e => e.stopPropagation()}
        >
          {/* Drag handle */}
          <div className="flex justify-center pt-3 pb-1 shrink-0">
            <div className="w-10 h-1 bg-slate-200 rounded-full" />
          </div>

          {/* Sheet header */}
          <div className="flex items-center justify-between px-4 pt-2 pb-3 border-b border-slate-100 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-[#1b3950]/10">
                <Clock className="w-4 h-4 text-[#1b3950]" />
              </div>
              <div>
                <h2 className="text-slate-900 text-base font-semibold">Log Time</h2>
                <p className="text-slate-400 text-sm">Enter your work hours directly</p>
              </div>
            </div>
            <button
              onClick={closeDrawer}
              className="w-11 h-11 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Form body */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">

            {/* Date selector */}
            <div>
              <label className="block text-slate-700 text-sm font-medium mb-1.5">Date</label>
              <div className="flex gap-1.5 flex-wrap">
                {weekDates.map(d => {
                  const entriesForDay = (workEntries ?? []).filter(e => e.date === d.value && !e.isDayOff);
                  const dayOffLogged  = (workEntries ?? []).some(e => e.date === d.value && e.isDayOff);
                  const totalLogged   = entriesForDay.reduce((s, e) => s + (e.totalHours || 0), 0);
                  const isSelected    = selectedDate === d.value;
                  return (
                    <button
                      key={d.value}
                      onClick={() => setSelectedDate(d.value)}
                      className={`relative flex flex-col items-center px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                        isSelected
                          ? 'text-white border-transparent'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                      }`}
                      style={isSelected ? { background: '#1b3950', borderColor: '#1b3950' } : {}}
                    >
                      <span>{d.label}</span>
                      {(entriesForDay.length > 0 || dayOffLogged) && (
                        <span className={`mt-0.5 text-xs leading-tight font-medium ${isSelected ? 'text-blue-200' : dayOffLogged ? 'text-slate-500' : 'text-emerald-600'}`}>
                          {dayOffLogged ? 'N/S' : `${totalLogged.toFixed(1)}h`}
                        </span>
                      )}
                      {!isSelected && entriesForDay.length > 0 && (
                        <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-400 border border-white" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Already-logged notice for selected date */}
              {(() => {
                const entriesForSelected = (workEntries ?? []).filter(e => e.date === selectedDate && !e.isDayOff);
                const dayOffSelected     = (workEntries ?? []).some(e => e.date === selectedDate && e.isDayOff);
                if (dayOffSelected) return (
                  <div className="mt-2 flex items-center gap-2 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0" />
                    <p className="text-slate-700 text-sm">Marked as No Shift Scheduled — you can still add a work entry if needed.</p>
                  </div>
                );
                if (entriesForSelected.length > 0) return (
                  <div className="mt-2 px-3 py-2 bg-white border border-slate-200 rounded-lg">
                    <p className="text-sm font-medium mb-1" style={{ color: '#000000' }}>
                      {entriesForSelected.length} entr{entriesForSelected.length > 1 ? 'ies' : 'y'} already logged · {entriesForSelected.reduce((s, e) => s + (e.totalHours || 0), 0).toFixed(1)} hrs total
                    </p>
                    <div className="space-y-0.5">
                      {entriesForSelected.map(e => (
                        <p key={e.id} className="text-sm font-mono" style={{ color: '#000000' }}>
                          {fmt12(e.checkInTime)}–{e.checkOutTime ? fmt12(e.checkOutTime) : '…'} · {e.assignment || e.rotation}
                        </p>
                      ))}
                    </div>
                    <p className="text-sm mt-1" style={{ color: '#000000' }}>Logging here will add another entry for this day.</p>
                  </div>
                );
                return null;
              })()}
            </div>

            {/* Assignment / Site / Type */}
            <CheckInSelectionForm
              assignment={assignment}
              site={site}
              workHoursType={workHoursType}
              onAssignmentChange={val => { setAssignment(val); setSite(getSitesForAssignment(val)[0]); }}
              onSiteChange={setSite}
              onWorkHoursTypeChange={setWorkHoursType}
              size="sm"
            />

            {/* Start / End time */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-700 text-sm font-medium mb-1.5">Start Time</label>
                <TimeInput12
                  value={startTime}
                  onChange={setStartTime}
                  className="w-full"
                />
              </div>
              <div>
                <label className="block text-slate-700 text-sm font-medium mb-1.5">
                  End Time
                  {crossMidnight && (
                    <span className="ml-1.5 inline-flex items-center px-1.5 py-0.5 rounded text-xs font-semibold bg-amber-100 text-amber-600 border border-amber-200 leading-tight">+1 day</span>
                  )}
                </label>
                <div className="relative">
                  <TimeInput12
                    value={endTime}
                    onChange={setEndTime}
                    className="w-full"
                  />
                  {crossMidnight && (
                    <span className="absolute -top-2 -right-1.5 text-xs bg-amber-100 text-amber-600 px-1.5 py-0.5 rounded font-semibold leading-tight border border-amber-200">+1</span>
                  )}
                </div>
              </div>
            </div>

            {/* Duration preview */}
            {duration && (
              <div className="bg-[#1b3950]/5 border border-[#1b3950]/12 rounded-xl px-4 py-3 flex items-center justify-between">
                <span className="text-slate-700 text-sm">Total duration</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-[#1b3950] text-sm font-semibold">{duration}</span>
                  {crossMidnight && (
                    <span className="text-xs bg-slate-100 text-slate-600 border border-slate-200 px-1.5 py-0.5 rounded font-semibold leading-tight">crosses midnight</span>
                  )}
                </div>
              </div>
            )}

            {/* ACGME compliance preview */}
            {(() => {
              const weekDateSet = new Set(weekDates.map(d => d.value));
              const weekEntries = (workEntries ?? []).filter(e => weekDateSet.has(e.date) && !e.isDayOff);
              const loggedTotal = weekEntries.reduce((s, e) => s + (e.totalHours ?? 0), 0);
              const daysWorked = new Set(weekEntries.map(e => e.date)).size;
              const daysOff = 7 - daysWorked;
              const maxShift = weekEntries.length ? Math.max(...weekEntries.map(e => e.totalHours ?? 0)) : 0;
              const longestBreak = (() => {
                const sorted = [...weekEntries].filter(e => e.checkOutTime).sort((a, b) => a.checkInTime.localeCompare(b.checkInTime));
                let max = 0;
                for (let i = 1; i < sorted.length; i++) {
                  const gap = calcHours(sorted[i - 1].checkOutTime!, sorted[i].checkInTime);
                  if (gap > 0) max = Math.max(max, gap);
                }
                return max;
              })();

              const rules: { label: string; detail: string; status: 'pass' | 'warn' | 'fail' }[] = [
                (() => {
                  if (loggedTotal > 80) return { label: 'Max 80 hours/week (4-week rolling average)', detail: `${loggedTotal.toFixed(1)} hrs — potential violation`, status: 'fail' as const };
                  if (loggedTotal > 75) return { label: 'Max 80 hours/week (4-week rolling average)', detail: `${loggedTotal.toFixed(1)} hrs — approaching limit`, status: 'warn' as const };
                  return { label: 'Max 80 hours/week (4-week rolling average)', detail: `${loggedTotal.toFixed(1)} hrs this week`, status: 'pass' as const };
                })(),
                (() => {
                  if (daysOff < 1) return { label: '1 day off in 7', detail: 'No day off logged this week', status: 'fail' as const };
                  return { label: '1 day off in 7', detail: `${daysOff} day${daysOff !== 1 ? 's' : ''} off this week`, status: 'pass' as const };
                })(),
                (() => {
                  if (maxShift > 24) return { label: 'Max 24-hour continuous duty', detail: `${maxShift.toFixed(1)} hrs — exceeds limit`, status: 'fail' as const };
                  if (maxShift > 20) return { label: 'Max 24-hour continuous duty', detail: `${maxShift.toFixed(1)} hrs — approaching limit`, status: 'warn' as const };
                  return { label: 'Max 24-hour continuous duty', detail: `${maxShift.toFixed(1)} hrs max shift`, status: 'pass' as const };
                })(),
                (() => {
                  if (longestBreak > 0 && longestBreak < 14) return { label: '14-hour break after 24-hour call', detail: `${longestBreak.toFixed(1)} hr break logged (need ≥14)`, status: 'fail' as const };
                  return { label: '14-hour break after 24-hour call', detail: '', status: 'pass' as const };
                })(),
                (() => {
                  if (maxShift > 28) return { label: 'Max 28-hour shift (with 4-hour handoff)', detail: `${maxShift.toFixed(1)} hrs — exceeds limit`, status: 'fail' as const };
                  return { label: 'Max 28-hour shift (with 4-hour handoff)', detail: '', status: 'pass' as const };
                })(),
              ];

              return (
                <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                  <p className="text-xs uppercase tracking-wider px-3 pt-3 pb-2" style={{ color: '#6b7280', fontWeight: 600 }}>ACGME · This Week</p>
                  <div className="divide-y divide-slate-100">
                    {rules.map((rule, i) => (
                      <div key={i} className="flex items-start gap-2.5 px-3 py-2.5">
                        <div className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                          style={{ background: rule.status === 'fail' ? '#dc2626' : rule.status === 'warn' ? '#b45309' : '#15803d' }}>
                          {rule.status === 'pass'
                            ? <svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M2 5l2 2 4-4" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                            : <span style={{ color: 'white', fontSize: '11px', fontWeight: 700, lineHeight: 1 }}>!</span>
                          }
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm" style={{ color: '#000000', fontWeight: rule.status !== 'pass' ? 600 : 400 }}>{rule.label}</p>
                          {rule.detail && rule.status !== 'pass' && <p className="text-sm mt-0.5" style={{ color: '#475569' }}>{rule.detail}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Confirm button */}
          <div className="shrink-0 px-4 py-4 border-t border-slate-100 bg-white">
            <button
              onClick={handleLogEntry}
              className="w-full py-3.5 text-white rounded-xl text-sm font-semibold flex items-center justify-center gap-2 active:scale-[0.98] transition-all duration-150"
              style={{ background: '#1b3950', boxShadow: '0 4px 14px rgba(27,57,80,0.35)' }}
            >
              <Check className="w-4 h-4" />
              Log Entry
            </button>
          </div>
        </div>
      )}
    </>
  );
}