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
  const [selectedDates, setSelectedDates] = useState<Set<string>>(new Set([today]));
  const [assignment,    setAssignment]    = useState(DEFAULT_ASSIGNMENT);
  const [site,          setSite]          = useState(getSitesForAssignment(DEFAULT_ASSIGNMENT)[0]);
  const [workHoursType, setWorkHoursType] = useState('Standard');
  const [startTime,     setStartTime]     = useState('07:00');
  const [endTime,       setEndTime]       = useState('17:00');

  const weekDates = getCurrentWeekDates();

  const toggleDate = (val: string) => {
    setSelectedDates(prev => {
      const next = new Set(prev);
      if (next.has(val)) {
        if (next.size > 1) next.delete(val); // always keep at least one selected
      } else {
        next.add(val);
      }
      return next;
    });
  };

  const openDrawer = () => {
    setMounted(true);
    setSelectedDates(new Set([today]));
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
    const sortedDates = weekDates.filter(d => selectedDates.has(d.value)).map(d => d.value);
    sortedDates.forEach((dateVal, i) => {
      const newEntry: WorkEntry = {
        id:              `${Date.now()}-${i}`,
        date:            dateVal,
        weekOf:          getMondayOfWeek(new Date(dateVal.replace(/(\d+)\/(\d+)\/(\d+)/, '$3-$1-$2'))),
        rotation:        currentRotation,
        assignment:      getAssignmentLabel(assignment),
        checkInTime:     startTime,
        checkOutTime:    endTime,
        totalHours,
        submitted:       false,
        location:        site,
        shiftType:       workHoursType,
        checkOutNextDay: crossMidnight,
      };
      onAddEntry(newEntry);
    });
    const count = sortedDates.length;
    closeDrawer();
    toast.success(count > 1 ? `${count} entries added` : 'Entry added', {
      description: `${getAssignmentLabel(assignment)} · ${fmt12(startTime)}–${fmt12(endTime)} · ${totalHours.toFixed(1)}h${count > 1 ? ` × ${count} days` : ''}`,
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
          aria-label="Add entry"
        >
          <Plus className="w-4 h-4" />
          <span className="text-sm font-semibold tracking-tight">Add Entry</span>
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
                <h2 className="text-slate-900 text-base font-semibold">Add Entry</h2>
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

            {/* Instruction */}
            <p className="text-sm" style={{ color: '#6b7280' }}>
              You can select multiple days if the hours and assignment are the same. For different assignments or sites, create a separate entry.
            </p>

            {/* Date selector — multi-select */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-slate-700 text-sm font-medium">Date</label>
                {selectedDates.size > 1 && (
                  <span className="text-xs font-medium px-2 py-0.5 rounded-full" style={{ background: '#e0edf8', color: '#275a90' }}>
                    {selectedDates.size} days selected
                  </span>
                )}
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {weekDates.map(d => {
                  const entriesForDay = (workEntries ?? []).filter(e => e.date === d.value && !e.isDayOff);
                  const totalLogged   = entriesForDay.reduce((s, e) => s + (e.totalHours || 0), 0);
                  const isSelected    = selectedDates.has(d.value);
                  const [dayName, dayNum] = d.label.split(' ');
                  return (
                    <button
                      key={d.value}
                      onClick={() => toggleDate(d.value)}
                      className={`relative flex flex-col items-center py-3 rounded-lg text-xs font-medium transition-all border ${
                        isSelected
                          ? 'text-white border-transparent'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                      }`}
                      style={isSelected ? { background: '#1b3950', borderColor: '#1b3950' } : {}}
                    >
                      <span className="text-[10px] leading-none mb-0.5" style={{ opacity: isSelected ? 0.7 : 0.6 }}>{dayName}</span>
                      <span className="text-sm font-semibold leading-none">{dayNum}</span>
                      {entriesForDay.length > 0 && (
                        <span className={`mt-0.5 text-[9px] leading-tight font-medium ${isSelected ? 'text-blue-200' : 'text-emerald-600'}`}>
                          {totalLogged.toFixed(1)}h
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Notice: days with existing entries */}
              {(() => {
                const selectedList = weekDates.filter(d => selectedDates.has(d.value));
                const daysWithEntries = selectedList.filter(d =>
                  (workEntries ?? []).some(e => e.date === d.value && !e.isDayOff)
                );
                if (daysWithEntries.length === 0) return null;
                return (
                  <div className="mt-2 px-3 py-2 bg-amber-50 border border-amber-200 rounded-lg">
                    <p className="text-sm" style={{ color: '#92400e' }}>
                      {daysWithEntries.map(d => d.label.split(' ')[0]).join(', ')} already {daysWithEntries.length > 1 ? 'have' : 'has'} entries — this will add on top.
                    </p>
                  </div>
                );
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
            <div>
              <p className="text-sm mb-2" style={{ color: '#111827', fontWeight: 500 }}>Time</p>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <p className="text-sm mb-1.5" style={{ color: '#6b7280' }}>Start</p>
                  <TimeInput12 value={startTime} onChange={setStartTime} className="w-full" />
                </div>
                <div>
                  <p className="text-sm mb-1.5" style={{ color: '#6b7280' }}>End</p>
                  <TimeInput12 value={endTime} onChange={setEndTime} className="w-full" />
                </div>
              </div>
              {duration && (
                <div className="flex items-center justify-between mt-2">
                  <div className="flex items-center gap-1.5">
                    <svg className="w-3.5 h-3.5 shrink-0" style={{ color: '#9ca3af' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                    <span className="text-sm tabular-nums" style={{ color: '#6b7280' }}>
                      Duration: <span style={{ color: '#111827' }}>{duration}</span>
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0" style={{ cursor: 'default' }}>
                    <div
                      className="relative rounded-full"
                      style={{ width: 36, height: 20, background: crossMidnight ? '#275a90' : '#dfe2e2' }}
                    >
                      <div
                        className="absolute top-0.5 rounded-full transition-all"
                        style={{
                          width: 16, height: 16,
                          background: crossMidnight ? '#ffffff' : '#869597',
                          left: crossMidnight ? 18 : 2,
                        }}
                      />
                    </div>
                    <span className="text-sm" style={{ color: '#334041' }}>Next day</span>
                  </div>
                </div>
              )}
            </div>

            {/* ACGME compliance preview */}
            {(() => {
              const weekDateSet = new Set(weekDates.map(d => d.value));
              const weekEntries = (workEntries ?? []).filter(e => weekDateSet.has(e.date) && !e.isDayOff);
              const loggedTotal = weekEntries.reduce((s, e) => s + (e.totalHours ?? 0), 0);
              const daysWorked = new Set(weekEntries.map(e => e.date)).size;
              const daysOff = 7 - daysWorked;
              const maxShift = weekEntries.length ? Math.max(...weekEntries.map(e => e.totalHours ?? 0)) : 0;
              const sortedShifts = [...weekEntries].filter(e => e.checkOutTime).sort((a, b) => a.checkInTime.localeCompare(b.checkInTime));
              const longestBreak = (() => {
                let max = 0;
                for (let i = 1; i < sortedShifts.length; i++) {
                  const gap = calcHours(sortedShifts[i - 1].checkOutTime!, sortedShifts[i].checkInTime);
                  if (gap > 0) max = Math.max(max, gap);
                }
                return max;
              })();
              const minBreak = (() => {
                let min = Infinity;
                for (let i = 1; i < sortedShifts.length; i++) {
                  const gap = calcHours(sortedShifts[i - 1].checkOutTime!, sortedShifts[i].checkInTime);
                  if (gap > 0) min = Math.min(min, gap);
                }
                return min;
              })();

              const rules: { label: string; detail: string; status: 'pass' | 'warn' | 'fail' }[] = [
                (() => {
                  if (loggedTotal > 80) return { label: 'Max 80h/week avg', detail: `${loggedTotal.toFixed(1)}h worked this week`, status: 'fail' as const };
                  if (loggedTotal > 75) return { label: 'Max 80h/week avg', detail: `${loggedTotal.toFixed(1)}h worked this week`, status: 'warn' as const };
                  return { label: 'Max 80h/week avg', detail: loggedTotal > 0 ? `${loggedTotal.toFixed(1)}h worked this week` : 'No shifts added yet', status: 'pass' as const };
                })(),
                (() => {
                  if (daysOff < 1) return { label: '1 day off in 7', detail: '0 days off recorded', status: 'fail' as const };
                  return { label: '1 day off in 7', detail: `${daysOff} day${daysOff !== 1 ? 's' : ''} off recorded`, status: 'pass' as const };
                })(),
                (() => {
                  if (maxShift > 24) return { label: 'Max 24h continuous duty', detail: `${maxShift.toFixed(1)}h longest shift`, status: 'fail' as const };
                  if (maxShift > 20) return { label: 'Max 24h continuous duty', detail: `${maxShift.toFixed(1)}h longest shift`, status: 'warn' as const };
                  return { label: 'Max 24h continuous duty', detail: maxShift > 0 ? `${maxShift.toFixed(1)}h longest shift` : 'No shifts added yet', status: 'pass' as const };
                })(),
                (() => {
                  if (longestBreak > 0 && longestBreak < 14) return { label: '14h break after 24h call', detail: `${longestBreak.toFixed(1)}h shortest break`, status: 'fail' as const };
                  return { label: '14h break after 24h call', detail: longestBreak > 0 ? `${longestBreak.toFixed(1)}h shortest break` : 'No 24h calls', status: 'pass' as const };
                })(),
                (() => {
                  if (minBreak < Infinity && minBreak < 8) return { label: '8h break after work period', detail: `${minBreak.toFixed(1)}h shortest break`, status: 'fail' as const };
                  return { label: '8h break after work period', detail: minBreak < Infinity ? `${minBreak.toFixed(1)}h shortest break` : 'No consecutive shifts', status: 'pass' as const };
                })(),
              ];

              return (
                null
              );
            })()}
          </div>

          {/* Action buttons */}
          <div className="shrink-0 px-4 py-4 border-t border-slate-100 bg-white flex gap-3">
            <button
              onClick={closeDrawer}
              className="py-3.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 active:scale-[0.98] transition-all duration-150 border border-slate-200"
              style={{ color: '#374151', background: '#f8fafc', minWidth: 96 }}
            >
              Cancel
            </button>
            <button
              onClick={handleLogEntry}
              className="flex-1 py-3.5 text-white rounded-xl text-sm font-semibold flex items-center justify-center gap-2 active:scale-[0.98] transition-all duration-150"
              style={{ background: '#1b3950', boxShadow: '0 4px 14px rgba(27,57,80,0.35)' }}
            >
              <Check className="w-4 h-4" />
              {selectedDates.size > 1 ? `Add to ${selectedDates.size} Days` : 'Add Entry'}
            </button>
          </div>
        </div>
      )}
    </>
  );
}