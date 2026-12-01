import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { WorkEntry } from '../contexts/AppContext';
import { useLayout } from '../contexts/LayoutContext';
import { TimeInput12 } from './TimeInput12';
import {
  CheckCircle, AlertCircle, HelpCircle, Check, Clock, Send,
  ChevronLeft, ChevronRight, Plus, X, MapPin, Moon,
  ChevronDown, ChevronUp, Pencil, Trash2, MessageSquare,
  AlertTriangle, Info, ArrowRight, Sunrise, Umbrella, HeartPulse, BookOpen, Coffee, Plane, BedDouble, CalendarX,
} from 'lucide-react';
import { frameToast } from './FrameToast';
import { ReviewPeriodView } from './ReviewPeriodView';
import { IconCheck, IconAlert, IconQuestion } from './StatusIcons';
import {
  CheckInSelectionForm,
  getAssignmentLabel,
  getSitesForAssignment,
  getWorkHoursTypesForAssignment,
  SCHEDULE_ASSIGNMENTS,
} from './CheckInSelectionForm';

// ── Types ───────────────────────────────────────────────────────────────��─────
type WeeklySubmitProps = {
  workEntries: WorkEntry[];
  onSubmitWeek: (weekOf: string, note?: string, violationNotes?: { message: string; reason: string; comment: string }[]) => void;
  onAddEntry: (entry: WorkEntry) => void;
  onUpdateEntry: (id: string, updates: Partial<WorkEntry>) => void;
  onDeleteEntry: (id: string) => void;
  currentRotation: string;
  initialDate?: string;
};
type Violation = { message: string; severity: 'high' | 'notice' };

// ── Defaults ──────────────────────────────────────────────────────────────────
const DEFAULT_ASSIGNMENT = SCHEDULE_ASSIGNMENTS[0].id;
const DEFAULT_SITE       = getSitesForAssignment(DEFAULT_ASSIGNMENT)[0];
const DEFAULT_HOURS_TYPE = 'Standard';

type ScheduleTemplate = {
  checkInTime: string; checkOutTime: string;
  assignmentId: string; location: string; shiftType: string;
};

// ── Daily suggestions (supports multiple per day) ─────────────────────────────
// Thursday (day 4) has TWO suggested activities to demonstrate the scenario
const DAILY_SUGGESTIONS: Record<number, ScheduleTemplate[]> = {
  1: [{ checkInTime: '07:00', checkOutTime: '17:00', assignmentId: 'service-nicu',     location: 'Main Hospital',            shiftType: 'Standard' }],
  2: [{ checkInTime: '07:00', checkOutTime: '17:00', assignmentId: 'service-nicu',     location: 'Main Hospital',            shiftType: 'Standard' }],
  3: [{ checkInTime: '07:00', checkOutTime: '17:00', assignmentId: 'service-nicu',     location: 'Main Hospital',            shiftType: 'Standard' }],
  4: [
    { checkInTime: '07:00', checkOutTime: '13:00', assignmentId: 'service-nicu',     location: 'Main Hospital',            shiftType: 'Standard' },
    { checkInTime: '13:00', checkOutTime: '17:00', assignmentId: 'clinic-afternoon', location: 'Johnson Community Clinic', shiftType: 'Standard' },
  ],
  5: [{ checkInTime: '13:00', checkOutTime: '17:00', assignmentId: 'clinic-afternoon', location: 'Johnson Community Clinic', shiftType: 'Standard' }],
  // 6 (Sat) and 0 (Sun) intentionally absent — no suggestions for weekends
};

// ── Time overlap detection ────────────────────────────────────────────────────
function timeToMinutes(t: string): number {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + (m || 0);
}
function detectOverlap(
  newStart: string, newEnd: string,
  existing: WorkEntry[],
  excludeId?: string,
): WorkEntry | null {
  let ns = timeToMinutes(newStart);
  let ne = timeToMinutes(newEnd);
  if (ne <= ns) ne += 24 * 60;
  for (const e of existing) {
    if (excludeId && e.id === excludeId) continue;
    if (!e.checkInTime || !e.checkOutTime) continue;
    let es = timeToMinutes(e.checkInTime);
    let ee = timeToMinutes(e.checkOutTime);
    if (ee <= es) ee += 24 * 60;
    if (ns < ee && ne > es) return e;
  }
  return null;
}

// ── Last-used times per assignment (persisted to localStorage) ───────────────
const LAST_USED_KEY = 'medhub_last_used_times';
function getLastUsedTimes(assignmentId: string): { checkIn: string; checkOut: string } | null {
  try {
    const raw = localStorage.getItem(LAST_USED_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, { checkIn: string; checkOut: string }>;
    return map[assignmentId] ?? null;
  } catch { return null; }
}
function saveLastUsedTimes(assignmentId: string, checkIn: string, checkOut: string) {
  try {
    const raw = localStorage.getItem(LAST_USED_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, { checkIn: string; checkOut: string }>) : {};
    map[assignmentId] = { checkIn, checkOut };
    localStorage.setItem(LAST_USED_KEY, JSON.stringify(map));
  } catch { /* ignore */ }
}

// ── Helpers ────────────────────────────────────────────────────────────────────
function getMondayOfWeek(date: Date): string {
  const d = new Date(date); const day = d.getDay();
  d.setDate(d.getDate() - day + (day === 0 ? -6 : 1));
  d.setHours(0, 0, 0, 0); return d.toISOString();
}
// Two distinct periods can share the same calendar-week Monday (e.g. a Mon-start
// partial tail vs. the new Thu-start period). Key submission state by Monday +
// period-start so submitting one does not flip the other's status.
function submitKey(mondayISO: string, periodStart: number): string {
  return `${mondayISO}#${periodStart}`;
}
function calculateTotalHours(ci: string, co: string): number {
  const [ih, im] = ci.split(':').map(Number);
  const [oh, om] = co.split(':').map(Number);
  let h = oh - ih, m = om - im;
  if (m < 0) { h--; m += 60; }
  if (h < 0) h += 24;
  return h + m / 60;
}
function formatHours(h: number): string {
  const hrs = Math.floor(h); const min = Math.round((h - hrs) * 60);
  return hrs > 0 ? `${hrs}h${min > 0 ? ` ${min}m` : ''}` : `${min}m`;
}
function fmt12(t: string): string {
  const [h, m] = t.split(':').map(Number);
  const ampm = h < 12 ? 'AM' : 'PM';
  const hour = h % 12 || 12;
  return `${hour}:${String(m).padStart(2, '0')} ${ampm}`;
}
function formatWeekRange(mondayISO: string, periodStartDayIndex = 0): string {
  const monday = new Date(mondayISO);
  const start  = new Date(monday); start.setDate(monday.getDate() + periodStartDayIndex);
  const end    = new Date(start);  end.setDate(start.getDate() + 6);
  return `${start.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} – ${end.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}`;
}
function generateWeekDays(mondayISO: string, entries: WorkEntry[], periodStartDayIndex = 0, inactiveDays: number[] = []) {
  const monday = new Date(mondayISO);
  const start = new Date(monday);
  start.setDate(monday.getDate() + periodStartDayIndex);
  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(start); date.setDate(start.getDate() + i);
    const dateString = date.toLocaleDateString();
    const dayEntries = entries.filter(e => e.date === dateString && !e.isDayOff);
    const absenceEntry = entries.find(e => e.date === dateString && e.isDayOff) ?? null;
    return {
      date, dateString,
      dayName:    date.toLocaleDateString('en-US', { weekday: 'short' }),
      dayNumber:  date.getDate(),
      entries:    dayEntries,
      totalHours: dayEntries.reduce((s, e) => s + (e.totalHours || 0), 0),
      absenceEntry,
      isInactive: inactiveDays.includes(i),
    };
  });
}
function isCrossMidnight(ci: string, co: string): boolean {
  if (!ci || !co) return false;
  const [ih, im] = ci.split(':').map(Number);
  const [oh, om] = co.split(':').map(Number);
  return (oh * 60 + om) < (ih * 60 + im);
}
function isOvernight(e: { checkInTime?: string; checkOutTime?: string; checkOutNextDay?: boolean; totalHours?: number }): boolean {
  if (e.checkOutNextDay) return true;
  if (!e.checkInTime || !e.checkOutTime) return false;
  if (isCrossMidnight(e.checkInTime, e.checkOutTime)) return true;
  // Manual +1 day: totalHours far exceeds same-day window (e.g. 7AM→1PM stored as 30h)
  const sameDayH = calculateTotalHours(e.checkInTime, e.checkOutTime);
  return (e.totalHours ?? 0) > sameDayH + 12;
}
// Returns part-1 hours (checkIn→midnight) and part-2 hours (midnight→checkOut)
function crossMidnightSplit(ci: string, co: string) {
  const [ih, im] = ci.split(':').map(Number);
  const [oh, om] = co.split(':').map(Number);
  const part1 = 24 - ih - im / 60;
  const part2 = oh + om / 60;
  return { part1, part2 };
}

// ── AssignmentDropdown ────────────────────────────────────────────────────────
const ASSIGN_BLUE   = '#2563eb';
const ASSIGN_RADIUS = 10;

function AssignmentDropdownItem({ assignment, selected, onSelect }: {
  assignment: typeof SCHEDULE_ASSIGNMENTS[0];
  selected: boolean;
  onSelect: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const sublabel =
    assignment.type === 'shift_call' ? 'Shift / call' :
    assignment.type === 'clinic'     ? 'Clinic' :
    assignment.type === 'service'    ? (assignment.sites.length === 1 ? `Service · ${assignment.sites[0]}` : `Service · ${assignment.sites.length} sites`) :
    assignment.type === 'other'      ? 'Moonlighting, release, etc.' :
    undefined;
  return (
    <button
      type="button"
      onClick={onSelect}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 10,
        width: '100%', minHeight: 44,
        padding: sublabel ? '8px 14px' : '0 14px',
        background: selected ? 'rgba(37,99,235,0.07)' : hovered ? '#f9fafb' : 'transparent',
        cursor: 'pointer', textAlign: 'left', border: 'none',
        transition: 'background 0.08s', boxSizing: 'border-box',
      }}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontSize: 13, color: '#111827', fontWeight: selected ? 600 : 400, margin: 0, lineHeight: 1.35 }}>
          {assignment.label}
        </p>
        {sublabel && (
          <p style={{ fontSize: 12, color: '#6b7280', margin: '2px 0 0', lineHeight: 1.3 }}>{sublabel}</p>
        )}
      </div>
      {selected && <Check style={{ width: 13, height: 13, color: ASSIGN_BLUE, flexShrink: 0 }} />}
    </button>
  );
}

function AssignmentDropdownGroup({ heading, items, selectedId, onSelect, divider = false }: {
  heading: string;
  items: typeof SCHEDULE_ASSIGNMENTS;
  selectedId: string;
  onSelect: (id: string) => void;
  divider?: boolean;
}) {
  if (items.length === 0) return null;
  return (
    <div>
      {divider && <div style={{ height: 1, background: '#f3f4f6', margin: '0 12px' }} />}
      <div style={{ padding: '8px 14px 3px', fontSize: 12, fontWeight: 600, textTransform: 'uppercase' as const, letterSpacing: '0.07em', color: '#6b7280' }}>
        {heading}
      </div>
      {items.map(a => (
        <AssignmentDropdownItem key={a.id} assignment={a} selected={selectedId === a.id} onSelect={() => onSelect(a.id)} />
      ))}
    </div>
  );
}

function AssignmentDropdown({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const [open,    setOpen]    = useState(false);
  const [showAll, setShowAll] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', h, true);
    return () => document.removeEventListener('mousedown', h, true);
  }, [open]);

  useEffect(() => { if (!open) setShowAll(false); }, [open]);

  const selected        = SCHEDULE_ASSIGNMENTS.find(a => a.id === value);
  const scheduledToday  = SCHEDULE_ASSIGNMENTS.filter(a => a.isCurrent && (a.type === 'shift_call' || a.type === 'clinic'));
  const currentServices = SCHEDULE_ASSIGNMENTS.filter(a => a.type === 'service');
  const otherGroup      = SCHEDULE_ASSIGNMENTS.filter(a => a.type === 'conference' || a.type === 'other');
  const allShiftCalls   = SCHEDULE_ASSIGNMENTS.filter(a => a.type === 'shift_call');
  const allClinics      = SCHEDULE_ASSIGNMENTS.filter(a => a.type === 'clinic');
  const allServices     = SCHEDULE_ASSIGNMENTS.filter(a => a.type === 'service');

  const handleSelect = (id: string) => { onChange(id); setOpen(false); };

  return (
    <div ref={ref} style={{ position: 'relative', flex: 1, minWidth: 0 }}>
      {/* Trigger */}
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        style={{
          width: '100%', height: 32,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '0 10px',
          background: '#ffffff',
          border: open ? `1.5px solid ${ASSIGN_BLUE}` : '1px solid #d1d5db',
          borderRadius: open ? `${ASSIGN_RADIUS}px ${ASSIGN_RADIUS}px 0 0` : `${ASSIGN_RADIUS}px`,
          cursor: 'pointer', boxSizing: 'border-box',
          transition: 'border-color 0.1s, border-radius 0.1s',
        }}
      >
        <span style={{ fontSize: 12, color: value ? '#111827' : '#6b7280', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1, textAlign: 'left' }}>
          {selected?.label ?? '— Select —'}
        </span>
        {open
          ? <ChevronUp   style={{ width: 13, height: 13, color: ASSIGN_BLUE,  flexShrink: 0, marginLeft: 4 }} />
          : <ChevronDown style={{ width: 13, height: 13, color: '#6b7280',    flexShrink: 0, marginLeft: 4 }} />
        }
      </button>

      {/* Panel — floats as overlay */}
      {open && (
        <div style={{
          position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 60,
          background: '#ffffff',
          border: `1.5px solid ${ASSIGN_BLUE}`, borderTop: 'none',
          borderRadius: `0 0 ${ASSIGN_RADIUS}px ${ASSIGN_RADIUS}px`,
          maxHeight: 320, overflowY: 'auto',
          boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
          boxSizing: 'border-box',
          minWidth: 220,
        }}>
          <AssignmentDropdownGroup heading="Scheduled Today"  items={scheduledToday}  selectedId={value} onSelect={handleSelect} divider={false} />
          <AssignmentDropdownGroup heading="Current Services" items={currentServices} selectedId={value} onSelect={handleSelect} divider={scheduledToday.length > 0} />
          <AssignmentDropdownGroup heading="Other"            items={otherGroup}      selectedId={value} onSelect={handleSelect} divider={true} />
          {showAll && (
            <>
              <AssignmentDropdownGroup heading="All Shifts & Calls" items={allShiftCalls} selectedId={value} onSelect={handleSelect} divider={true} />
              <AssignmentDropdownGroup heading="All Clinics"        items={allClinics}    selectedId={value} onSelect={handleSelect} divider={true} />
              <AssignmentDropdownGroup heading="All Services"       items={allServices}   selectedId={value} onSelect={handleSelect} divider={true} />
            </>
          )}
          {/* Footer */}
          <div style={{ height: 1, background: '#f3f4f6' }} />
          <button
            type="button"
            onClick={e => { e.stopPropagation(); setShowAll(v => !v); }}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              width: '100%', padding: '9px 14px',
              background: 'transparent', border: 'none', cursor: 'pointer',
              fontSize: 13, color: ASSIGN_BLUE, boxSizing: 'border-box',
            }}
          >
            <ChevronDown style={{ width: 13, height: 13, color: ASSIGN_BLUE, flexShrink: 0, transform: showAll ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s' }} />
            {showAll ? 'Show fewer' : 'Show all assignments'}
          </button>
        </div>
      )}
    </div>
  );
}

// ── Week Strip (default 7-day row) ────────────────────────────────────────────
function WeekStrip({ weekDays, todayStr }: { weekDays: ReturnType<typeof generateWeekDays>; todayStr: string }) {
  return (
    <div className="grid grid-cols-7 gap-1">
      {weekDays.map((day, i) => {
        const isToday      = day.dateString === todayStr;
        const hasEntries   = day.entries.length > 0;
        const allSubmitted = hasEntries && day.entries.every(e => e.submitted);
        const hasIssue     = day.entries.some(e => !e.checkOutTime) || day.totalHours > 24;
        const dotCls       = hasEntries ? 'bg-[#7bb3d4]' : 'bg-slate-200';
        return (
          <div key={i} className="flex flex-col items-center gap-1 py-1">
            <span style={{ fontSize: 13, color: isToday ? '#00548B' : '#000000' }}>{day.dayName}</span>
            <div className={`w-7 h-7 rounded-full flex items-center justify-center ${isToday ? 'ring-2 ring-[#00548B]/30 bg-[#e3f0fd]' : ''}`}>
              <span style={{ fontSize: 13, color: isToday ? '#275a90' : '#000000' }}>{day.dayNumber}</span>
            </div>
            <div className={`w-1.5 h-1.5 rounded-full ${dotCls}`} />
          </div>
        );
      })}
    </div>
  );
}

// ── Multi-Week Calendar — 4 weeks (3 past + selected), with scenario data ─────
// Demo data is injected for past weeks with no real entries so the expanded
// view always shows all three states even on a fresh install:
//   offset -3 → submitted  (Mon–Fri all green)
//   offset -2 → violation  (Mon–Sat amber, >80 h scenario)
//   offset -1 → draft      (Mon–Thu only, not submitted)
//   offset  0 → current week — real data only
type DotKind = 'logged' | 'logged-late' | 'empty' | 'sub-ok' | 'sub-warn' | 'sub-off';
const LATE_THRESHOLD_WEEKS = 1; // any unsubmitted past period → Late
// violationDayIndices: day indices (0=Mon…6=Sun) that show an amber violation dot
type ScenarioDef = {
  kind: 'submitted' | 'unsubmitted';
  pattern: boolean[];   // indexed Mon=0…Sun=6
  hoursPerDay: number;
  rotation?: string;
  violationDayIndices?: number[];
  violationNote?: string;
  periodStartDayIndex?: number;  // 0=Mon…6=Sun; undefined → 0 (Monday)
  partialDayCount?: number;      // if set, only this many day columns are shown
  weeklyHoursOverride?: number;  // override total hours used in compliance calc & display
  absenceDays?: Record<number, string>;  // Mon=0…Sun=6 → absenceType (e.g. 'Vacation')
  inactiveDays?: number[];               // Mon=0…Sun=6 → day not part of any active rotation
  perDayOverrides?: Record<number, { checkIn: string; checkOut: string; totalHours: number }>; // per-day time overrides
  hasBreakViolation?: boolean; // cross-night shift creates <14h rest before next shift
  submissionNotes?: { message: string; reason: string; comment: string }[];
};
const PAST_SCENARIOS: Record<number, ScenarioDef> = {
  // ── unsubmitted — entries logged but timesheet never submitted ───────────
  // Partial Mon-start week: Mon 11 / Tue 12 / Wed 13 logged, rest empty (period ended Wed)
  [-1]: { kind: 'unsubmitted', pattern: [true, true, false, false, false, false, false], hoursPerDay: 8.5, rotation: 'NICU / Internal Medicine', periodStartDayIndex: 0, partialDayCount: 3, inactiveDays: [2] },
  // ── submitted — showcase week: violation (Mon >24h), Vacation (Tue), Away Conference (Wed), normal shift (Fri)
  [-2]: {
    kind: 'submitted',
    pattern: [true, false, false, false, true, false, false],
    hoursPerDay: 8.5,
    rotation: 'NICU / Internal Medicine',
    violationDayIndices: [0],
    perDayOverrides: { 0: { checkIn: '06:00', checkOut: '08:30', totalHours: 26.5 } },
    absenceDays: { 1: 'Vacation', 2: 'Away Conference' },
  },
  // ── p1: NICU / Internal Medicine (Apr 28 – May 25) — over 80h/week avg ────
  // Mon–Sat with 14.75h/day (hoursPerDay >12 → isLongWeek) ≈ 82h/week
  [-3]: { kind: 'submitted', pattern: [true, true, true, true, true, true, false], hoursPerDay: 13, rotation: 'NICU / Internal Medicine', hasBreakViolation: true,
    submissionNotes: [{ message: 'Less than 14h rest after 24h call on Thu', reason: 'Continuity of Care', comment: 'Patient was critically ill post-procedure and required direct handoff to ensure safe transition of care.' }],
  },
  [-4]: { kind: 'submitted', pattern: [true, true, true, true, true, true, false], hoursPerDay: 13, rotation: 'NICU / Internal Medicine' },
  // ── p2: Night Float (Mar 31 – Apr 27) ────────────────────────────────────
  // Apr 20–26: all 7 days, no day off violation
  [-5]: {
    kind: 'submitted',
    pattern: [true, true, true, true, true, true, true],
    hoursPerDay: 10.0,
    rotation: 'Night Float',
    violationDayIndices: [0, 1, 2, 3, 4, 5, 6],
    violationNote: 'No day off in a 7-day period — ACGME requires at least 1 day off per week',
    submissionNotes: [{ message: 'No day off in 7-day period — ACGME requires at least 1 day off', reason: 'Clinical Volume', comment: 'Night float census was at capacity all week. Scheduled day off was covered by a colleague who called in sick.' }],
  },
  // Apr 13–19: normal Night Float week
  [-6]: { kind: 'submitted', pattern: [true, true, true, true, true, true, true], hoursPerDay: 10.0, rotation: 'Night Float' },
  // Apr 6–12: 30h shift on Mon — violation
  [-7]: {
    kind: 'submitted',
    pattern: [true, true, true, true, true, true, true],
    hoursPerDay: 10.0,
    rotation: 'Night Float',
    violationDayIndices: [0],
    perDayOverrides: { 0: { checkIn: '06:00', checkOut: '12:00', totalHours: 30 } },
    submissionNotes: [{ message: 'Shift on Mon exceeded 28h continuous duty', reason: 'Clinical Volume', comment: 'Unexpected surge in admissions overnight. Senior resident was unavailable and I could not leave until all patients were stabilized.' }],
  },
  // Mar 30 – Apr 5: 29h shift on Mon — violation (Week of 7 Apr context date is the Monday of this week)
  [-8]: {
    kind: 'submitted',
    pattern: [true, true, true, true, true, true, true],
    hoursPerDay: 10.0,
    rotation: 'Night Float',
    violationDayIndices: [0],
    perDayOverrides: { 0: { checkIn: '06:00', checkOut: '11:00', totalHours: 29 } },
    submissionNotes: [{ message: 'Shift on Mon exceeded 24h continuous duty', reason: 'Dictation/Documentation', comment: 'Multiple complex admissions required extended documentation before sign-out could be completed.' }],
  },
  // Mar 23–29: normal Night Float week
  [-9]: { kind: 'submitted', pattern: [true, true, true, true, true, true, true], hoursPerDay: 10.0, rotation: 'Night Float' },
  // ── absence scenarios (p3: Internal Medicine) ─────────────────────────────
  // Standard approved absence (Vacation): absence card shown, add-entry suppressed
  [-10]: { kind: 'unsubmitted', pattern: [true, true, false, true, true, false, false], hoursPerDay: 9.0, rotation: 'Internal Medicine', absenceDays: { 2: 'Vacation' } },
  // Away Conference: absence card shown, add-entry still available that day
  [-11]: { kind: 'unsubmitted', pattern: [true, true, false, true, true, false, false], hoursPerDay: 9.0, rotation: 'Internal Medicine', absenceDays: { 2: 'Away Conference' } },
  // Week of Mar 9: 29h shift on Mon — p3 violation
  [-12]: {
    kind: 'submitted',
    pattern: [true, true, true, true, true, false, false],
    hoursPerDay: 9.0,
    rotation: 'Internal Medicine',
    violationDayIndices: [0],
    perDayOverrides: { 0: { checkIn: '06:00', checkOut: '11:00', totalHours: 29 } },
  },
  // Week of Mar 2: completes p3 (Mar 3–8 fall in Internal Medicine period)
  [-13]: { kind: 'submitted', pattern: [true, true, true, true, true, false, false], hoursPerDay: 9.0, rotation: 'Internal Medicine' },
  // ── p4: Emergency Medicine (Feb 3 – Mar 2) ───────────────────────────────
  [-14]: { kind: 'submitted', pattern: [true, true, true, true, true, false, false], hoursPerDay: 9.0, rotation: 'Emergency Medicine' },
  [-15]: { kind: 'submitted', pattern: [true, true, true, true, true, false, false], hoursPerDay: 9.0, rotation: 'Emergency Medicine' },
  [-16]: { kind: 'submitted', pattern: [true, true, true, true, true, false, false], hoursPerDay: 9.0, rotation: 'Emergency Medicine' },
  [-17]: { kind: 'submitted', pattern: [true, true, true, true, true, false, false], hoursPerDay: 9.0, rotation: 'Emergency Medicine' },
};

// Current Thu-start period: 3 days logged (Thu/Fri/Sat), 84h total → potential violation
// pattern is Mon-indexed; Thu=3, Fri=4, Sat=5
const CURRENT_PERIOD_SCENARIO: ScenarioDef = {
  kind: 'unsubmitted',
  pattern: [false, false, false, true, true, true, false],
  hoursPerDay: 28,
  rotation: 'NICU / Internal Medicine',
  periodStartDayIndex: 3,
  weeklyHoursOverride: 84,
  // Jun 1 (Mon = dayIdx 0): standard approved absence — add-entry suppressed
  // Jun 2 (Tue = dayIdx 1): Away Conference — add-entry retained
  absenceDays: { 0: 'Vacation', 1: 'Away Conference' },
};

// Generate read-only demo entries for past scenario weeks
const DEMO_ASSIGNMENTS = ['Inpatient Ward', 'ICU', 'Outpatient Clinic', 'Emergency', 'Night Float', 'Consult Service'];
function generateScenarioEntries(weekMondayISO: string, scenario: ScenarioDef): WorkEntry[] {
  const weekStart = new Date(weekMondayISO);
  const ps = scenario.periodStartDayIndex ?? 0;

  const workEntries = scenario.pattern.flatMap((logged, dayIdx): WorkEntry[] => {
    if (!logged) return [];
    const periodPos = (dayIdx - ps + 7) % 7;
    const day = new Date(weekStart);
    day.setDate(weekStart.getDate() + ps + periodPos);
    const dateStr = day.toLocaleDateString();
    const override = scenario.perDayOverrides?.[dayIdx];
    let checkIn: string, checkOut: string, totalHours: number;
    if (override) {
      checkIn = override.checkIn; checkOut = override.checkOut; totalHours = override.totalHours;
    } else {
      const isLongWeek   = scenario.hoursPerDay > 12;
      const isCrossNight = isLongWeek && dayIdx === 3;
      checkIn  = isCrossNight ? '05:00' : isLongWeek ? '06:00' : '07:00';
      checkOut = isCrossNight ? '04:00' : isLongWeek ? '20:45' : '15:30';
      totalHours = calculateTotalHours(checkIn, checkOut);
    }
    return [{
      id: `demo-${weekMondayISO}-${dayIdx}`,
      date: dateStr,
      weekOf: weekMondayISO,
      rotation: scenario.rotation ?? 'Internal Medicine',
      assignment: DEMO_ASSIGNMENTS[dayIdx % DEMO_ASSIGNMENTS.length],
      checkInTime: checkIn,
      checkOutTime: checkOut,
      totalHours,
      submitted: scenario.kind === 'submitted',
      location: 'Main Hospital',
      shiftType: 'Standard',
      isDayOff: false,
    }];
  });

  const absenceEntries: WorkEntry[] = Object.entries(scenario.absenceDays ?? {}).map(([dayIdxStr, absenceType]) => {
    const dayIdx = parseInt(dayIdxStr);
    const periodPos = (dayIdx - ps + 7) % 7;
    const day = new Date(weekStart);
    day.setDate(weekStart.getDate() + ps + periodPos);
    return {
      id: `demo-absence-${weekMondayISO}-${dayIdx}`,
      date: day.toLocaleDateString(),
      weekOf: weekMondayISO,
      rotation: scenario.rotation ?? '',
      assignment: absenceType,
      checkInTime: '',
      checkOutTime: '',
      totalHours: 0,
      submitted: scenario.kind === 'submitted',
      location: '',
      shiftType: 'Approved',
      isDayOff: true,
      absenceType,
    };
  });

  return [...workEntries, ...absenceEntries];
}

function MultiWeekCalendar({ workEntries, todayStr, windowAnchorMonday, selectedWeekMonday, selectedPeriodOverride, onSelectWeek, rowCount = 4, currentPeriodStartDayIndex = 0, psFilter, editedSinceSubmit, submittedWeeks, editingSelectedWeek }: {
  workEntries: WorkEntry[];
  todayStr: string;
  windowAnchorMonday: string;
  selectedWeekMonday: string;
  selectedPeriodOverride: number | null;
  onSelectWeek: (weekMondayISO: string, periodStartOverride?: number, partialDayCount?: number) => void;
  rowCount?: number;
  currentPeriodStartDayIndex?: number;  // 0=Mon…6=Sun
  psFilter?: number;  // when set in expanded mode, show only rows with this periodStartDayIndex
  editedSinceSubmit?: Set<string>;
  submittedWeeks?: Set<string>;  // scenario weeks the user submitted this session
  editingSelectedWeek?: boolean; // selected week retracted/opened for editing
}) {
  const DOW_BASE = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
  const todayMondayISO = getMondayOfWeek(new Date());

  // Mirror the CURRENT_PERIOD_MON_OFFSET logic from WeeklySubmit so we know
  // which offsets belong to the current period vs. genuine past weeks.
  const calPeriodStartDow = currentPeriodStartDayIndex < 6 ? currentPeriodStartDayIndex + 1 : 0;
  const calTodayDow = new Date().getDay();
  const calCPMO = (calTodayDow > 0 && calTodayDow < calPeriodStartDow) ? -1 : 0;

  // DOW labels starting from a given period start day
  const dowFrom = (ps: number) => Array.from({ length: 7 }, (_, i) => DOW_BASE[(ps + i) % 7]);

  // Window base is always anchored to windowAnchorMonday (bottom row).
  const base = new Date(windowAnchorMonday);
  base.setDate(base.getDate() - 21);

  const weeksData = Array.from({ length: 4 }, (_, w) => {
    const weekStart = new Date(base);
    weekStart.setDate(base.getDate() + w * 7);
    const weekMondayISO = getMondayOfWeek(weekStart);

    // Offset from today's week (negative = past)
    const weekOffset = Math.round(
      (new Date(weekMondayISO).getTime() - new Date(todayMondayISO).getTime()) /
      (7 * 24 * 60 * 60 * 1000)
    );

    // Determine this week's period start day BEFORE building days[]
    // Offsets at or after calCPMO belong to the current/future period.
    // Past offsets use their scenario's periodStartDayIndex (or Mon default).
    let periodStartDayIndex: number;
    if (weekOffset >= calCPMO) {
      periodStartDayIndex = currentPeriodStartDayIndex;
    } else if (PAST_SCENARIOS[weekOffset]?.periodStartDayIndex !== undefined) {
      periodStartDayIndex = PAST_SCENARIOS[weekOffset].periodStartDayIndex!;
    } else {
      periodStartDayIndex = 0;  // default Monday
    }

    // Period first day = Monday of this calendar week + periodStartDayIndex
    // e.g. Mon May 11 + 3 = Thu May 14  →  days run Thu…Wed
    const periodFirstDay = new Date(weekStart);
    periodFirstDay.setDate(weekStart.getDate() + periodStartDayIndex);
    const days = Array.from({ length: 7 }, (_, i) => {
      const day = new Date(periodFirstDay);
      day.setDate(periodFirstDay.getDate() + i);
      return day;
    });

    // A week is "current" if today falls within its period range (period-aware)
    const isCurrentWeek = days.some(d => d.toLocaleDateString() === todayStr);

    const wEntries    = workEntries.filter(e => e.weekOf === weekMondayISO && !e.isDayOff);
    const hasRealData = wEntries.length > 0;

    // Build per-day dot kinds + week-level scenarioKind
    let dotKinds: DotKind[];
    let scenarioKind: 'submitted' | 'unsubmitted' | 'late' | 'no-entry' | 'current';

    if (hasRealData) {
      const allSubmitted = wEntries.every(e => e.submitted);
      scenarioKind = allSubmitted ? 'submitted' : 'unsubmitted';
      dotKinds = days.map(day => {
        const ds = day.toLocaleDateString();
        const de = wEntries.filter(e => e.date === ds);
        const dayTotal = de.reduce((s, e) => s + (e.totalHours || 0), 0);
        if (de.length === 0) return allSubmitted ? 'sub-off' : 'empty';
        if (allSubmitted) {
          const noDayOff = days.every(d => wEntries.some(e => e.date === d.toLocaleDateString()));
          return (dayTotal > 28 || noDayOff) ? 'sub-warn' : 'sub-ok';
        }
        return 'logged';
      });
    } else if (isCurrentWeek) {
      scenarioKind = 'current';
      dotKinds = Array.from({ length: 7 }, (_, i): DotKind => {
        const origIdx = (periodStartDayIndex + i) % 7;
        return CURRENT_PERIOD_SCENARIO.pattern[origIdx] ? 'logged' : 'empty';
      });
    } else if (weekOffset < 0 && PAST_SCENARIOS[weekOffset]) {
      const sc = PAST_SCENARIOS[weekOffset];
      scenarioKind = sc.kind;
      if (sc.kind === 'unsubmitted') {
        // Show logged dots for days where entries exist (but not submitted)
        dotKinds = Array.from({ length: 7 }, (_, i): DotKind => {
          const origIdx = (periodStartDayIndex + i) % 7;
          return sc.pattern[origIdx] ? 'logged' : 'empty';
        });
      } else {
        // Reindex pattern (Mon=0…Sun=6) to match period-shifted days
        dotKinds = Array.from({ length: 7 }, (_, i): DotKind => {
          const origIdx = (periodStartDayIndex + i) % 7;
          if (!sc.pattern[origIdx]) return 'sub-off';
          const isViolation = sc.violationDayIndices?.includes(origIdx) ?? false;
          return isViolation ? 'sub-warn' : 'sub-ok';
        });
      }
    } else {
      scenarioKind = 'no-entry';
      dotKinds = Array(7).fill('empty' as DotKind);
    }

    // Unsubmitted weeks past the due-date threshold become "Late".
    // Keep logged dots blue — "Late" is conveyed by the status badge, not dot color.
    if (scenarioKind === 'unsubmitted' && weekOffset <= -LATE_THRESHOLD_WEEKS) {
      scenarioKind = 'late';
    }

    // A demo/scenario week the user submitted this session flips to "submitted",
    // overriding the fixed scenario status (unsubmitted / late / current).
    if (!hasRealData && submittedWeeks?.has(submitKey(weekMondayISO, periodStartDayIndex)) && scenarioKind !== 'no-entry') {
      scenarioKind = 'submitted';
      dotKinds = dotKinds.map((d): DotKind =>
        d === 'logged' ? 'sub-ok' : d === 'empty' ? 'sub-off' : d);
    }

    // When the user has selected a partial row (override set), only the row whose
    // period start matches gets the selected style — not the current-period row that
    // shares the same Monday. With no override, the Monday match alone selects.
    const isSelected = weekMondayISO === selectedWeekMonday &&
      (selectedPeriodOverride === null || selectedPeriodOverride === periodStartDayIndex);

    const sc = weekOffset < calCPMO ? PAST_SCENARIOS[weekOffset] : undefined;
    const partialDayCount = sc?.partialDayCount ?? 7;

    return { weekMondayISO, days, isCurrentWeek, isSelected, dotKinds, scenarioKind, periodStartDayIndex, partialDayCount, weekOffset };
  });

  const DOT_CLS: Record<DotKind, string> = {
    logged:        'bg-[#7bb3d4]',
    'logged-late': 'bg-[#c73d26]',
    empty:         'bg-[#e2e8f0]',
    'sub-ok':      'bg-[#7bb3d4]',
    'sub-warn':    'bg-[#7bb3d4]',
    'sub-off':     'bg-slate-200',
  };

  const SCENARIO_LABEL: Record<string, { text: string; color: string; bg: string; warn?: boolean } | null> = {
    submitted:   { text: 'Submitted',   color: '#374151', bg: '#dcfce7' },
    unsubmitted: { text: 'Unsubmitted', color: '#374151', bg: '#fef3c7' },
    // Late = an unsubmitted week past its due date; shown as warning + "Unsubmitted".
    late:        { text: 'Unsubmitted', color: '#374151', bg: '#fef3c7', warn: true },
    // Incomplete = a submitted week edited without resubmission; shown as plain
    // "Unsubmitted" (no warning icon) on the amber background.
    incomplete:  { text: 'Unsubmitted', color: '#374151', bg: '#fef3c7' },
    current:     { text: 'Unsubmitted', color: '#374151', bg: '#fef3c7' },
    'no-entry':  null,
  };

  // ── Render a single week row ───────────────────────────────────────────────
  function renderWeekRow(week: typeof weeksData[number], wi: number, seenMonthKeys?: Set<string>) {
    const effectiveKind =
      (week.isSelected && editingSelectedWeek && week.scenarioKind === 'submitted')
        ? 'unsubmitted'  // retracted for editing → back to plain "Unsubmitted"
      : (week.scenarioKind === 'submitted' && editedSinceSubmit?.has(week.weekMondayISO))
        ? 'incomplete'
      : week.scenarioKind;
    const scenLabel = SCENARIO_LABEL[effectiveKind];
    let btnBg     = 'transparent';
    let btnBorder = '1.5px solid transparent';
    let btnShadow = 'none';

    if (week.isSelected) {
      btnBg     = '#eef4fb';
      btnBorder = '2px solid #275a90';
      btnShadow = '0 0 0 2px rgba(39,90,144,0.12)';
    } else if (week.isCurrentWeek) {
      btnBg     = 'transparent';
      btnBorder = '1.5px solid #c5dff7';
    } else if (week.scenarioKind === 'no-entry') {
      btnBorder = '1.5px dashed #d1d5db';
    }

    // Past-unsubmitted: period ended before today and not submitted
    const lastDayIdx = Math.min(week.partialDayCount - 1, 6);
    const periodLastDay = week.days[lastDayIdx];
    const isPastUnsubmitted =
      periodLastDay < new Date() &&
      week.scenarioKind === 'unsubmitted' &&
      !week.isCurrentWeek;

    return (
      <button
        key={wi}
        onClick={() => onSelectWeek(week.weekMondayISO, week.partialDayCount < 7 ? week.periodStartDayIndex : undefined, week.partialDayCount < 7 ? week.partialDayCount : undefined)}
        className="w-full mb-1 rounded-xl transition-all active:scale-[0.99]"
        style={{ background: btnBg, border: btnBorder, boxShadow: btnShadow, outline: 'none' }}
      >
        <div className="flex items-center">
          <div className="flex-1 grid grid-cols-7">
            {week.days.slice(0, week.partialDayCount).map((day, di) => {
              const dateStr  = day.toLocaleDateString();
              const isToday  = dateStr === todayStr;
              const kind     = week.dotKinds[di];
              const monthKey = `${day.getFullYear()}-${day.getMonth()}`;
              const showMonth = seenMonthKeys && (!seenMonthKeys.has(monthKey) || day.getDate() === 1);
              if (seenMonthKeys) seenMonthKeys.add(monthKey);
              const monthAbbr = showMonth ? day.toLocaleDateString('en-GB', { month: 'short' }) : '';
              return (
                <div key={di} className="flex flex-col items-center py-1.5" style={{ gap: 2 }}>
                  <span style={{ fontSize: 8, fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase', color: '#94a3b8', lineHeight: 1, minHeight: 9 }}>
                    {monthAbbr}
                  </span>
                  <div
                    className="w-7 h-7 rounded-full flex items-center justify-center text-xs"
                    style={isToday ? { background: '#275a90' } : {}}
                  >
                    <span style={{
                      color:      isToday ? '#ffffff' : showMonth && !isToday ? '#275a90' : '#000000',
                      fontWeight: isToday || week.isSelected || week.isCurrentWeek || showMonth ? 600 : 400,
                    }}>
                      {day.getDate()}
                    </span>
                  </div>
                  {(kind === 'sub-off' || kind === 'empty')
                    ? <div style={{ width: 6, height: 6, borderRadius: '50%', border: '1.5px solid #6b7280', background: 'transparent' }} />
                    : <div className={`w-1.5 h-1.5 rounded-full ${DOT_CLS[kind]}`} />
                  }
                </div>
              );
            })}
            {Array.from({ length: 7 - week.partialDayCount }, (_, i) => (
              <div key={`sp-${i}`} />
            ))}
          </div>

          <div className="flex flex-col items-end justify-center pr-2 pl-1 gap-0.5 shrink-0" style={{ width: 104 }}>
            <div className="flex items-center gap-1">
              {week.weekOffset < -3 && (
                <svg width={9} height={13} viewBox="0 0 12 17" fill="none" style={{ opacity: 0.45, flexShrink: 0 }}>
                  <path d="M3 4V6H9V4C9 2.34375 7.65625 1 6 1C4.34375 1 3 2.34375 3 4ZM2 6V4C2 1.79063 3.79063 0 6 0C8.20937 0 10 1.79063 10 4V6C11.1031 6 12 6.89688 12 8V15C12 16.1031 11.1031 17 10 17H2C0.896875 17 0 16.1031 0 15V8C0 6.89688 0.896875 6 2 6ZM1 8V15C1 15.5531 1.44687 16 2 16H10C10.5531 16 11 15.5531 11 15V8C11 7.44687 10.5531 7 10 7H2C1.44687 7 1 7.44687 1 8Z" fill="#334041" />
                </svg>
              )}
              {scenLabel && (
                <span
                  className="text-xs px-1.5 py-0.5 rounded-full whitespace-nowrap inline-flex items-center gap-1"
                  style={{ color: scenLabel.color, background: scenLabel.bg, fontWeight: 600 }}
                >
                  {scenLabel.warn && <AlertTriangle className="w-3 h-3 shrink-0" style={{ color: '#c2610c' }} />}
                  {scenLabel.text}
                </span>
              )}
            </div>
          </div>
        </div>
      </button>
    );
  }

  // ── Shared DOW header renderer ─────────────────────────────────────────────
  // Single consistent pill style for all period-start labels (Mon, Thu, etc.)
  const PILL = { bg: '#eef4fb', color: '#275a90', border: '#c5dff7' };

  function renderDowHeader(ps: number) {
    const dow = dowFrom(ps);
    return (
      <div className="grid grid-cols-7 mb-0.5" style={{ paddingRight: 104 }}>
        {dow.map((d, di) => (
          <div key={d} className="flex justify-center">
            <span
              style={{ fontSize: 13, color: di === 0 ? PILL.color : '#475569', fontWeight: di === 0 ? 600 : 400 }}
            >
              {d}
            </span>
          </div>
        ))}
      </div>
    );
  }

  // ── Inject phantom partial rows ───────────────────────────────────────────
  // When a Mon-week that is the current period ALSO has a partial past scenario
  // (e.g. Mon 11-13 ended before the new Thu-start period began on May 14),
  // insert an extra row BEFORE the current period row so both are visible.
  type WeekRow = typeof weeksData[number];
  const allRows: WeekRow[] = weeksData.flatMap((week) => {
    const pastSc = PAST_SCENARIOS[week.weekOffset];
    if (week.isCurrentWeek && pastSc?.partialDayCount) {
      const pPs  = pastSc.periodStartDayIndex ?? 0;
      const pDays = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(week.weekMondayISO); d.setDate(d.getDate() + pPs + i); return d;
      });
      const pDotKinds: DotKind[] = Array.from({ length: 7 }, (_, i): DotKind => {
        const origIdx = (pPs + i) % 7;
        return pastSc.pattern[origIdx] ? 'logged' : 'empty';
      });
      // A partial period that has already ended while still unsubmitted is "Late".
      const pLastDay = pDays[pastSc.partialDayCount! - 1];
      let pScenarioKind: WeekRow['scenarioKind'] =
        pastSc.kind === 'unsubmitted' && pLastDay < new Date() ? 'late' : pastSc.kind;
      // Flip to "submitted" if the user submitted this partial period this session.
      const pSubmitted = submittedWeeks?.has(submitKey(week.weekMondayISO, pPs));
      if (pSubmitted) {
        pScenarioKind = 'submitted';
        for (let i = 0; i < pDotKinds.length; i++) {
          if (pDotKinds[i] === 'logged') pDotKinds[i] = 'sub-ok';
          else if (pDotKinds[i] === 'empty') pDotKinds[i] = 'sub-off';
        }
      }
      const partialRow: WeekRow = {
        weekMondayISO: week.weekMondayISO,
        days:          pDays,
        isCurrentWeek: false,
        isSelected:    week.weekMondayISO === selectedWeekMonday && selectedPeriodOverride === pPs,
        dotKinds:      pDotKinds,
        scenarioKind:  pScenarioKind,
        periodStartDayIndex: pPs,
        partialDayCount: pastSc.partialDayCount,
        weekOffset:    week.weekOffset,
      };
      return [partialRow, week];
    }
    return [week];
  });

  // Helper: find the selected row index in allRows
  const findSelIdx = () => {
    // With a period override, match the exact partial row for that Monday.
    if (selectedPeriodOverride !== null) {
      const i = allRows.findIndex(w => w.weekMondayISO === selectedWeekMonday && w.periodStartDayIndex === selectedPeriodOverride);
      if (i >= 0) return i;
    }
    // Otherwise prefer the full (7-day) row for the Monday, but fall back to any
    // row for that Monday — partial weeks (e.g. reached via the header arrows)
    // have partialDayCount < 7 and must still resolve so they stay centered.
    let idx = allRows.findIndex(w => w.weekMondayISO === selectedWeekMonday && w.partialDayCount === 7);
    if (idx < 0) idx = allRows.findIndex(w => w.weekMondayISO === selectedWeekMonday);
    if (idx < 0) idx = allRows.findIndex(w => w.isCurrentWeek);
    return idx >= 0 ? idx : allRows.length - 2;
  };

  // ── Collapsed: 1 row — selected week only ─────────────────────────────────
  if (rowCount === 1) {
    const safeIdx = findSelIdx();
    const selRow = allRows[safeIdx];
    return (
      <div>
        {renderDowHeader(selRow.periodStartDayIndex)}
        {renderWeekRow(selRow, 0, new Set())}
      </div>
    );
  }

  // ── 3-row: prev / selected / next, selected week centered ─────────────────
  if (rowCount === 3) {
    const safeIdx = findSelIdx();
    const selRow  = allRows[safeIdx];
    const prevRow = safeIdx > 0 ? allRows[safeIdx - 1] : undefined;
    const nextRow = safeIdx < allRows.length - 1 ? allRows[safeIdx + 1] : undefined;

    // Group by periodStartDayIndex so each period gets its own DOW header row.
    const visible3 = [prevRow, selRow, nextRow].filter((r): r is WeekRow => !!r);
    type Row3Group = { ps: number; rows: WeekRow[] };
    const groups3: Row3Group[] = [];
    for (const row of visible3) {
      const last = groups3[groups3.length - 1];
      if (last && last.ps === row.periodStartDayIndex) { last.rows.push(row); }
      else { groups3.push({ ps: row.periodStartDayIndex, rows: [row] }); }
    }
    const monthKeys = new Set<string>();
    return (
      <div>
        {groups3.map((g, gi) => (
          <div key={gi} className={gi > 0 ? 'mt-2' : ''}>
            {renderDowHeader(g.ps)}
            {g.rows.map((row, ri) => renderWeekRow(row, ri, monthKeys))}
          </div>
        ))}
      </div>
    );
  }

  // ── Expanded: group contiguous rows by periodStartDayIndex ────────────────
  const visibleRows = psFilter !== undefined
    ? allRows.filter(r => r.periodStartDayIndex === psFilter)
    : allRows;

  type WeekGroup = { ps: number; weeks: Array<{ week: WeekRow; origIdx: number }> };
  const periodGroups: WeekGroup[] = [];
  for (let i = 0; i < visibleRows.length; i++) {
    const week = visibleRows[i];
    const last = periodGroups[periodGroups.length - 1];
    if (last && last.ps === week.periodStartDayIndex) {
      last.weeks.push({ week, origIdx: allRows.indexOf(week) });
    } else {
      periodGroups.push({ ps: week.periodStartDayIndex, weeks: [{ week, origIdx: allRows.indexOf(week) }] });
    }
  }

  return (
    <div>
      {(() => {
        const monthKeys = new Set<string>();
        return periodGroups.map((group, gi) => (
          <div key={gi} className={gi > 0 ? 'mt-2' : ''}>
            {renderDowHeader(group.ps)}
            {group.weeks.map(({ week, origIdx }) => renderWeekRow(week, origIdx, monthKeys))}
          </div>
        ));
      })()}

      
    </div>
  );
}

// ── Suggested Card (one per template, shows index when multiple) ──────────────
function SuggestedCard({
  date, weekOf, rotation, isSubmitted,
  template, suggestionIndex, totalSuggestions,
  existingDayEntries,
  onAccept, onDismiss,
}: {
  date: Date; weekOf: string; rotation: string; isSubmitted: boolean;
  template: ScheduleTemplate;
  suggestionIndex: number;
  totalSuggestions: number;
  existingDayEntries: WorkEntry[];
  onAccept: (entry: WorkEntry) => void;
  onDismiss: () => void;
}) {
  const [localAssignment, setLocalAssignment] = useState(template.assignmentId);
  const [localSite,       setLocalSite]       = useState(template.location || getSitesForAssignment(template.assignmentId)[0]);
  const [localHoursType,  setLocalHoursType]  = useState(template.shiftType ?? 'Standard');
  const [localCheckIn,    setLocalCheckIn]    = useState(template.checkInTime);
  const [localCheckOut,   setLocalCheckOut]   = useState(template.checkOutTime);
  const [localNextDay,    setLocalNextDay]     = useState(false);
  const [overlapError,    setOverlapError]     = useState<string | null>(null);
  const [isEditing,       setIsEditing]        = useState(false);

  const totalHours = calculateTotalHours(localCheckIn, localCheckOut) + (localNextDay ? 24 : 0);

  const fmt12 = (t: string) => {
    const [h, m] = t.split(':').map(Number);
    return `${h % 12 || 12}:${String(m).padStart(2,'0')} ${h >= 12 ? 'PM' : 'AM'}`;
  };

  const handleConfirm = () => {
    const conflict = detectOverlap(localCheckIn, localCheckOut, existingDayEntries);
    if (conflict) {
      setOverlapError(`Overlaps with ${conflict.checkInTime}–${conflict.checkOutTime} (${conflict.assignment ?? 'existing entry'})`);
      return;
    }
    saveLastUsedTimes(localAssignment, localCheckIn, localCheckOut);
    onAccept({
      id: Date.now().toString(), date: date.toLocaleDateString(), weekOf, rotation,
      assignment: getAssignmentLabel(localAssignment),
      checkInTime: localCheckIn, checkOutTime: localCheckOut,
      totalHours, submitted: false,
      location: localSite, shiftType: localHoursType, isDayOff: false,
    });
  };

  return (
    <>
      {/* Preview card — dashed blue border + tinted bg to distinguish from confirmed entries */}
      <div className="rounded-2xl overflow-hidden" style={{ background: '#f0f7ff', border: '1.5px dashed #94bfe8' }}>
        <div className="p-3">
          {/* Suggested label + counter */}
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#275a90', letterSpacing: '0.06em' }}>
              Suggested
            </span>
            {totalSuggestions > 1 && (
              <span className="text-xs px-1.5 py-0.5 rounded-full bg-[#e3f0fd] font-semibold" style={{ color: '#275a90' }}>
                {suggestionIndex + 1} of {totalSuggestions}
              </span>
            )}
          </div>

          {/* Row 1: assignment + hours */}
          <div className="flex items-center justify-between mb-1.5">
            <p className="text-sm font-semibold truncate pr-2" style={{ color: '#000000' }}>
              {getAssignmentLabel(localAssignment)}
            </p>
            <span className="text-sm font-semibold shrink-0" style={{ color: '#000000' }}>
              {parseFloat(totalHours.toFixed(1))}h
            </span>
          </div>

          {/* Row 2: location */}
          {localSite && (
            <div className="flex items-center gap-1 mb-1.5" style={{ fontSize: 13, color: '#64748b' }}>
              <MapPin className="w-3 h-3 shrink-0" />
              <span>{localSite}</span>
            </div>
          )}

          {/* Row 3: shift type */}
          {localHoursType && localHoursType !== 'Approved' && (
            <div className="mb-1.5">
              <span className="inline-block px-2.5 py-0.5 rounded-lg" style={{ fontSize: 13, background: '#eef0f3', color: '#4b5563', fontWeight: 500 }}>
                {localHoursType}
              </span>
            </div>
          )}

          {/* Row 4: time range */}
          <div className="flex items-center gap-1.5" style={{ fontSize: 13, color: '#64748b' }}>
            <Clock className="w-3 h-3 shrink-0" />
            <span>{fmt12(localCheckIn)} – {fmt12(localCheckOut)}{localNextDay ? ' +1' : ''}</span>
          </div>

          {overlapError && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg mt-2" style={{ background: '#fef2f2', border: '1px solid #fecaca' }}>
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" style={{ color: '#dc2626' }} />
              <p className="text-sm" style={{ color: '#374151' }}>{overlapError}</p>
            </div>
          )}
        </div>

        {/* Action row: Dismiss / Edit / Confirm */}
        {!isSubmitted && (
          <div className="grid grid-cols-3 divide-x" style={{ borderTop: '1px solid #c5dff7', borderColor: '#c5dff7' }}>
            <button onClick={onDismiss}
              className="min-h-[48px] text-sm flex items-center justify-center gap-1 transition-colors"
              style={{ color: '#6b7280', borderColor: '#c5dff7' }}
              onMouseEnter={e => (e.currentTarget.style.background = '#e3f0fd')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
              <X className="w-3.5 h-3.5" /><span>Dismiss</span>
            </button>
            <button onClick={() => { setOverlapError(null); setIsEditing(true); }}
              className="min-h-[48px] text-sm flex items-center justify-center gap-1 transition-colors"
              style={{ color: '#374151', borderColor: '#c5dff7' }}
              onMouseEnter={e => (e.currentTarget.style.background = '#e3f0fd')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
              <Pencil className="w-3.5 h-3.5" /><span>Edit</span>
            </button>
            <button onClick={handleConfirm}
              className="min-h-[48px] text-sm font-semibold flex items-center justify-center gap-1 transition-colors"
              style={{ color: '#275a90', borderColor: '#c5dff7' }}
              onMouseEnter={e => (e.currentTarget.style.background = '#e3f0fd')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
              <Check className="w-3.5 h-3.5" /><span>Confirm</span>
            </button>
          </div>
        )}
      </div>

      {/* Edit drawer — bottom sheet */}
      {isEditing && createPortal(
        <div
          className="absolute inset-0 z-50 flex flex-col justify-end"
          style={{ background: 'rgba(0,0,0,0.3)' }}
          onClick={e => { if (e.target === e.currentTarget) setIsEditing(false); }}
        >
          <div className="bg-white rounded-t-2xl flex flex-col" style={{ maxHeight: '90%' }}>
            {/* Drag handle */}
            <div className="flex justify-center pt-3 pb-1 shrink-0">
              <div className="w-8 h-1 rounded-full bg-slate-200" />
            </div>
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 shrink-0">
              <p className="text-base font-semibold" style={{ color: '#000000' }}>Edit Suggestion</p>
              <button onClick={() => setIsEditing(false)}
                className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-slate-100 transition-colors">
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>
            {/* Form */}
            <div className="px-4 pb-2 space-y-4 overflow-y-auto flex-1">
              <CheckInSelectionForm
                assignment={localAssignment} site={localSite} workHoursType={localHoursType}
                onAssignmentChange={id => { setLocalAssignment(id); setLocalSite(''); setLocalHoursType(''); }}
                onSiteChange={setLocalSite}
                onWorkHoursTypeChange={setLocalHoursType}
              />
              <div>
                <p className="text-sm mb-2" style={{ color: '#111827', fontWeight: 500 }}>Time</p>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <p className="text-sm mb-1.5" style={{ color: '#6b7280' }}>Start</p>
                    <TimeInput12 value={localCheckIn} onChange={setLocalCheckIn} className="w-full" />
                  </div>
                  <div>
                    <p className="text-sm mb-1.5" style={{ color: '#6b7280' }}>End</p>
                    <TimeInput12 value={localCheckOut} onChange={setLocalCheckOut} className="w-full" />
                  </div>
                </div>
                <div className="flex items-center justify-between mt-2 py-2 pl-2 -mr-1">
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 shrink-0" style={{ color: '#9ca3af' }} />
                    <span className="text-sm tabular-nums" style={{ color: '#6b7280' }}>
                      Duration: <span style={{ color: '#111827' }}>{parseFloat(totalHours.toFixed(1))}h</span>
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0 cursor-pointer select-none"
                    onClick={() => setLocalNextDay(v => !v)}>
                    <div className="relative rounded-full transition-colors"
                      style={{ width: 36, height: 20, background: localNextDay ? '#275a90' : '#dfe2e2' }}>
                      <div className="absolute top-0.5 rounded-full transition-all"
                        style={{ width: 16, height: 16, background: localNextDay ? '#ffffff' : '#869597', left: localNextDay ? 18 : 2 }} />
                    </div>
                    <span className="text-sm" style={{ color: '#334041' }}>Next day</span>
                  </div>
                </div>
              </div>
            </div>
            {/* Apply footer */}
            <div className="px-4 pt-3 pb-6 border-t border-slate-100 shrink-0">
              <button
                onClick={() => setIsEditing(false)}
                className="w-full py-3.5 rounded-xl text-white font-semibold text-sm"
                style={{ background: '#1b3950' }}>
                Apply
              </button>
            </div>
          </div>
        </div>,
        document.getElementById('mobile-frame-container') ?? document.body
      )}
    </>
  );
}

// ── Main component ─────────────────────────────────────────────────────────────
export function WeeklySubmit({
  workEntries, onSubmitWeek, onAddEntry, onUpdateEntry, onDeleteEntry,
  currentRotation, initialDate,
}: WeeklySubmitProps) {
  const { isMobileView } = useLayout();

  // ── Period start configuration ────────────────────────────────────────────
  // CURRENT_PERIOD_START: Mon-indexed (0=Mon…6=Sun). 3 = Thursday.
  const CURRENT_PERIOD_START = 3;
  // Convert Mon-indexed period start to JS getDay() (0=Sun, 1=Mon…6=Sat)
  const PERIOD_START_DOW = CURRENT_PERIOD_START < 6 ? CURRENT_PERIOD_START + 1 : 0;
  // If today is before the period-start day in the current Mon-week, the current
  // period belongs to the PREVIOUS Monday week (offset=-1 from today's Monday).
  const today = new Date();
  const todayDow = today.getDay();
  const CURRENT_PERIOD_MON_OFFSET = (todayDow > 0 && todayDow < PERIOD_START_DOW) ? -1 : 0;
  // Fixed anchor for the compliance drawer — always the actual current period's Monday,
  // regardless of which historical week is selected in the detail view.
  const drawerAnchorMonday = (() => {
    const d = new Date(today); d.setDate(d.getDate() + CURRENT_PERIOD_MON_OFFSET * 7); return getMondayOfWeek(d);
  })();

  // windowAnchorOffset: which week is the BOTTOM row of the visible calendar window.
  //   • Arrows in collapsed mode move it by ±1.
  //   • Arrows in expanded mode move it by ±4 (one full 4-week page).
  // detailWeekOffset: which week's day-cards are shown below the calendar.
  //   • Clicking a row in expanded mode changes only this (window stays fixed).
  //   • In collapsed mode it always equals windowAnchorOffset.
  // When the current period's Monday also has a partial past scenario, advance the
  // window anchor by 1 so the next period is visible and the partial+current rows
  // both fit inside the 4-week window without dropping earlier submitted weeks.
  const hasPartialAtCurrentPeriod = !!(PAST_SCENARIOS[CURRENT_PERIOD_MON_OFFSET]?.partialDayCount);
  const DEFAULT_ANCHOR = hasPartialAtCurrentPeriod ? CURRENT_PERIOD_MON_OFFSET + 1 : CURRENT_PERIOD_MON_OFFSET;
  const [windowAnchorOffset, setWindowAnchorOffset] = useState(DEFAULT_ANCHOR);
  const [expandedPageIndex,  setExpandedPageIndex]  = useState(0);
  const [detailWeekOffset,      setDetailWeekOffset]      = useState(CURRENT_PERIOD_MON_OFFSET);
  const [detailPeriodOverride,  setDetailPeriodOverride]  = useState<number | null>(null);
  const [detailPartialDayCount, setDetailPartialDayCount] = useState(7);
  const [showExpandedCalendar, setShowExpandedCalendar] = useState(false);
  const [activeTab, setActiveTab] = useState<'log-hours' | 'review-period'>('log-hours');

  // Add form
  const [addingEntryForDay,    setAddingEntryForDay]    = useState<string | null>(null);
  const [addFormAssignment,    setAddFormAssignment]    = useState(DEFAULT_ASSIGNMENT);
  const [addFormSite,          setAddFormSite]          = useState(DEFAULT_SITE);
  const [addFormWorkHoursType, setAddFormWorkHoursType] = useState(DEFAULT_HOURS_TYPE);
  const [addFormCheckIn,          setAddFormCheckIn]          = useState('09:00');
  const [addFormCheckOut,         setAddFormCheckOut]         = useState('17:00');
  const [addFormCheckOutNextDay,  setAddFormCheckOutNextDay]  = useState(false);
  const [addFormOverlapError,     setAddFormOverlapError]     = useState<string | null>(null);

  // Edit form
  const [editingEntryId,        setEditingEntryId]        = useState<string | null>(null);
  const [editFormAssignment,    setEditFormAssignment]    = useState(DEFAULT_ASSIGNMENT);
  const [editFormSite,          setEditFormSite]          = useState(DEFAULT_SITE);
  const [editFormWorkHoursType, setEditFormWorkHoursType] = useState(DEFAULT_HOURS_TYPE);
  const [editFormCheckIn,          setEditFormCheckIn]          = useState('09:00');
  const [editFormCheckOut,         setEditFormCheckOut]         = useState('17:00');
  const [editFormCheckOutNextDay,  setEditFormCheckOutNextDay]  = useState(false);
  const [editFormRotation,         setEditFormRotation]         = useState(currentRotation);

  // Per-suggestion tracking (key: `${dateStr}-${suggestionIndex}`)
  const [dismissedSuggestions, setDismissedSuggestions] = useState<Set<string>>(new Set());
  const [acceptedSuggestions,  setAcceptedSuggestions]  = useState<Set<string>>(new Set());

  // When user clicks "Edit Timesheet" on a submitted-but-editable week
  const [isEditingSubmittedWeek, setIsEditingSubmittedWeek] = useState(false);

  const [showComplianceDrawer,    setShowComplianceDrawer]    = useState(false);
  const [drawerWeekIdx,           setDrawerWeekIdx]           = useState<number | null>(null);
  const [showNotesModal,          setShowNotesModal]          = useState(false);
  const [showRetractModal,        setShowRetractModal]        = useState(false);
  const [showRetractBanner,       setShowRetractBanner]       = useState(false);
  const [programCoordinatorNotes, setProgramCoordinatorNotes] = useState('');
  const [showNoteInput,           setShowNoteInput]           = useState(false);
  const [violationResponses,      setViolationResponses]      = useState<Record<number, { reason: string; comment: string }>>({});
  const [applyAllActive,          setApplyAllActive]          = useState(false);
  const [attestationChecked,      setAttestationChecked]      = useState(false);
  const [submittedEmptyWeeks,     setSubmittedEmptyWeeks]     = useState<Set<string>>(new Set());
  const [editedSinceSubmit,       setEditedSinceSubmit]       = useState<Set<string>>(() => {
    // Seed the 17–23 Aug week (3 weeks back) as "Incomplete": submitted, then edited
    // without resubmitting. Its Monday matches the weekMondayISO used by the calendar.
    const d = new Date(); d.setDate(d.getDate() - 21);
    return new Set([getMondayOfWeek(d)]);
  });

  const todayDateString = new Date().toLocaleDateString();

  // ── Week calculation ───────────────────────────────────────────────────────

  // windowAnchorMonday: bottom row of the 4-week calendar window
  const windowAnchorDate = new Date(today);
  windowAnchorDate.setDate(today.getDate() + windowAnchorOffset * 7);
  const windowAnchorMonday = getMondayOfWeek(windowAnchorDate);

  // collapseAnchorMonday: anchor for the 3-row collapsed calendar.
  // Set to detailWeekOffset+1 so weeksData covers [det-2, det-1, det, det+1]
  // and we can display prev/selected/next rows.
  const collapseAnchorDate = new Date(today);
  collapseAnchorDate.setDate(today.getDate() + (detailWeekOffset + 1) * 7);
  const collapseAnchorMonday = getMondayOfWeek(collapseAnchorDate);

  // Expanded-mode period navigation:
  // Page 0 = current Thu-start period, Page 1 = previous Mon-start period,
  // Page 2+ = older Mon-start periods (anchor shifts back 4 weeks each time).
  const expandedPsFilter    = expandedPageIndex === 0 ? CURRENT_PERIOD_START : 0;
  const expandedAnchorOff   = expandedPageIndex <= 1 ? DEFAULT_ANCHOR : DEFAULT_ANCHOR - (expandedPageIndex - 1) * 4;
  const expandedAnchorDate  = new Date(today); expandedAnchorDate.setDate(today.getDate() + expandedAnchorOff * 7);
  const expandedAnchorMonday = getMondayOfWeek(expandedAnchorDate);

  // detailWeekMonday: the week whose entries are displayed in day-cards below
  const detailDate = new Date(today);
  detailDate.setDate(today.getDate() + detailWeekOffset * 7);
  const detailWeekMonday   = getMondayOfWeek(detailDate);

  // Alias for readability throughout the rest of the component
  const selectedWeekMonday = detailWeekMonday;

  // Period start day for the currently-viewed week.
  // detailPeriodOverride is set when the user clicks a partial past row that shares
  // its Monday with the current period (e.g. Mon-start May 11–13 vs Thu-start May 14–20).
  const detailPeriodStartDayIndex = detailPeriodOverride !== null
    ? detailPeriodOverride
    : detailWeekOffset >= CURRENT_PERIOD_MON_OFFSET ? CURRENT_PERIOD_START
    : (PAST_SCENARIOS[detailWeekOffset]?.periodStartDayIndex ?? 0);

  const weekEntries    = workEntries.filter(e => e.weekOf === selectedWeekMonday && !e.isDayOff);
  const weekAllEntries = workEntries.filter(e => e.weekOf === selectedWeekMonday);
  const weekDays       = generateWeekDays(selectedWeekMonday, weekAllEntries, detailPeriodStartDayIndex).slice(0, detailPartialDayCount);
  const totalWeekHours = weekEntries.reduce((s, e) => s + (e.totalHours || 0), 0);
  const isSubmitted    = submittedEmptyWeeks.has(submitKey(selectedWeekMonday, detailPeriodStartDayIndex)) || (weekEntries.length > 0 && weekEntries.every(e => e.submitted));
  const daysLogged     = weekDays.filter(d => d.entries.length > 0).length;
  const entriesLogged  = weekEntries.length;
  const unloggedDays   = weekDays.filter(d => d.entries.length === 0);

  // ── Cross-midnight carryover map (built after displayWeekDays is known) ──
  // Computed in render below using displayWeekDays.

  // ── Clicking a row: update detailWeekOffset and sync expanded page ──────────
  const handleSelectWeek = (weekMondayISO: string, periodStartOverride?: number, partialDayCount?: number) => {
    const todayMonday  = new Date(getMondayOfWeek(new Date()));
    const targetMonday = new Date(weekMondayISO);
    const offset = Math.round((targetMonday.getTime() - todayMonday.getTime()) / (7 * 24 * 60 * 60 * 1000));
    setDetailWeekOffset(offset);
    setDetailPeriodOverride(periodStartOverride ?? null);
    setDetailPartialDayCount(partialDayCount ?? 7);
    setIsEditingSubmittedWeek(false);
    // Sync expanded page so the selected week stays visible if user switches to expanded view
    const diff = DEFAULT_ANCHOR - offset - 3;
    setExpandedPageIndex(offset >= DEFAULT_ANCHOR - 3 ? 1 : Math.ceil(diff / 4) + 1);
  };

  // A week "needs attention" when it is unsubmitted, submitted-but-edited without
  // resubmission (incomplete), or the current period awaiting submission.
  const weekOffsetNeedsAttention = (offset: number): boolean => {
    const sc = PAST_SCENARIOS[offset];
    if (sc?.kind === 'unsubmitted') return true;
    if (sc?.kind === 'submitted') {
      const d = new Date(); d.setDate(d.getDate() + offset * 7);
      if (editedSinceSubmit.has(getMondayOfWeek(d))) return true;
    }
    if (offset === CURRENT_PERIOD_MON_OFFSET) return true; // current timesheet awaiting submission
    return false;
  };
  const hasAttentionInRange = (lo: number, hi: number): boolean => {
    for (let o = lo; o <= hi; o++) if (weekOffsetNeedsAttention(o)) return true;
    return false;
  };

  // Navigate the detail view to week offset n, honoring partial-only scenarios.
  // A past week whose scenario declares partialDayCount has no full 7-day view,
  // so land directly on its partial period instead of a phantom full week.
  const applyDetailWeek = (n: number) => {
    setDetailWeekOffset(n);
    setWindowAnchorOffset(n);
    const diff = DEFAULT_ANCHOR - n - 3;
    setExpandedPageIndex(n >= DEFAULT_ANCHOR - 3 ? 1 : Math.ceil(diff / 4) + 1);
    const sc = PAST_SCENARIOS[n];
    const isCurrentPeriodMonday = n === CURRENT_PERIOD_MON_OFFSET;
    if (sc?.partialDayCount && !isCurrentPeriodMonday) {
      setDetailPeriodOverride(sc.periodStartDayIndex ?? 0);
      setDetailPartialDayCount(sc.partialDayCount);
    } else {
      setDetailPeriodOverride(null);
      setDetailPartialDayCount(7);
    }
  };

  // ── Calendar window range label (for expanded mode header) ──────────────
  const expandedRangeLabel = (() => {
    let start: Date;
    let end: Date;
    if (expandedPageIndex === 0) {
      // Current Thu-start period: starts the Thursday of CURRENT_PERIOD_MON_OFFSET week
      start = new Date(getMondayOfWeek(today));
      start.setDate(start.getDate() + CURRENT_PERIOD_MON_OFFSET * 7 + CURRENT_PERIOD_START);
      // Ends on the last day of the anchor row (anchor Mon + period start + 6)
      end = new Date(expandedAnchorMonday);
      end.setDate(end.getDate() + CURRENT_PERIOD_START + 6);
    } else if (expandedPageIndex === 1) {
      // Previous Mon-start period: starts 3 Mon-weeks before anchor
      start = new Date(expandedAnchorMonday);
      start.setDate(start.getDate() - 21);
      // Ends the day before the new period start
      end = new Date(getMondayOfWeek(today));
      end.setDate(end.getDate() + CURRENT_PERIOD_MON_OFFSET * 7 + CURRENT_PERIOD_START - 1);
    } else {
      // Older Mon-start blocks: full 4-week Mon window
      start = new Date(expandedAnchorMonday);
      start.setDate(start.getDate() - 21);
      end = new Date(expandedAnchorMonday);
      end.setDate(end.getDate() + 6);
    }
    const fmt = (d: Date, includeYear?: boolean) =>
      d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', ...(includeYear ? { year: 'numeric' } : {}) });
    return `${fmt(start)} – ${fmt(end, true)}`;
  })();

  // ── ACGME 4-week compliance ────────────────────────────────────────────────
  const rotationEntries   = workEntries.filter(e => e.rotation === currentRotation && !e.isDayOff);
  // rotation4Weeks: always past 3 weeks + current week (offsets -3, -2, -1, 0)
  // Two-pass: compute hours first, then derive average, then set violation flags
  // confirmed = 4-week avg > 80h or per-week rule breach (no day off, etc.)
  // potential = single week > 80h but 4-week avg still ≤ 80h
  type RotationWeek = { weekOf: string; weekLabel: string; totalHours: number; isSubmitted: boolean; hasViolation: boolean; hasPotentialViolation: boolean; scenarioOffset?: number };
  const rotation4WeeksRaw = Array.from({ length: 4 }, (_, i) => {
    const offset = i - 3; // -3, -2, -1, 0
    const wd = new Date(selectedWeekMonday); wd.setDate(wd.getDate() + offset * 7);
    const wm = getMondayOfWeek(wd);
    const wes = workEntries.filter(e => e.weekOf === wm && !e.isDayOff);
    const realHours = wes.reduce((s, e) => s + (e.totalHours || 0), 0);
    const sc = offset < 0 ? PAST_SCENARIOS[offset] : offset === 0 ? CURRENT_PERIOD_SCENARIO : undefined;
    const scenarioEntries = (wes.length === 0 && sc) ? generateScenarioEntries(wm, sc) : [];
    const scenarioHours = sc?.weeklyHoursOverride ?? scenarioEntries.reduce((s, e) => s + (e.totalHours || 0), 0);
    const totalHours = wes.length > 0 ? realHours : scenarioHours;
    const effectiveDays = wes.length > 0
      ? new Set(wes.map(e => e.date)).size
      : scenarioEntries.filter(e => !e.isDayOff).length;
    const isSubmitted = wes.length > 0
      ? wes.every(e => e.submitted)
      : sc?.kind === 'submitted';
    const ps = offset === 0 ? CURRENT_PERIOD_START : (sc?.periodStartDayIndex ?? 0);
    return { weekOf: wm, weekLabel: formatWeekRange(wm, ps), totalHours, effectiveDays, isSubmitted, scenarioOffset: offset < 0 ? offset : undefined, hasScenarioNote: wes.length === 0 && !!sc?.violationNote };
  });
  const total4WeekHours   = rotation4WeeksRaw.reduce((s, w) => s + w.totalHours, 0);
  const average4WeekHours = total4WeekHours / 4;
  const rotation4Weeks: RotationWeek[] = rotation4WeeksRaw.map(w => {
    // Confirmed: 4-week avg > 80h, or per-week rule breaches (no day off, etc.)
    const hasViolation = average4WeekHours > 80 || w.effectiveDays >= 7 || (w.hasScenarioNote && w.totalHours <= 80);
    // Potential: single week > 80h but 4-week avg still within limit
    const hasPotentialViolation = !hasViolation && w.totalHours > 80;
    return { weekOf: w.weekOf, weekLabel: w.weekLabel, totalHours: w.totalHours, isSubmitted: w.isSubmitted, scenarioOffset: w.scenarioOffset, hasViolation, hasPotentialViolation };
  });

  // ── Compliance drawer always anchored to the actual current period ─────────
  const drawerRawWeeks = Array.from({ length: 4 }, (_, i) => {
    const offset = i - 3;
    const wd = new Date(drawerAnchorMonday); wd.setDate(new Date(drawerAnchorMonday).getDate() + offset * 7);
    const wm = getMondayOfWeek(wd);
    const wes = workEntries.filter(e => e.weekOf === wm && !e.isDayOff);
    const realHours = wes.reduce((s, e) => s + (e.totalHours || 0), 0);
    const sc = offset < 0 ? PAST_SCENARIOS[offset] : offset === 0 ? CURRENT_PERIOD_SCENARIO : undefined;
    const scenarioEntries = (wes.length === 0 && sc) ? generateScenarioEntries(wm, sc) : [];
    const scenarioHours = sc?.weeklyHoursOverride ?? scenarioEntries.reduce((s, e) => s + (e.totalHours || 0), 0);
    const totalHours = wes.length > 0 ? realHours : scenarioHours;
    const effectiveDays = wes.length > 0 ? new Set(wes.map(e => e.date)).size : scenarioEntries.filter(e => !e.isDayOff).length;
    const isSubmitted = wes.length > 0 ? wes.every(e => e.submitted) : sc?.kind === 'submitted';
    const ps = offset === 0 ? CURRENT_PERIOD_START : (sc?.periodStartDayIndex ?? 0);
    const hasScenarioNote = wes.length === 0 && !!sc?.violationNote;
    return { weekOf: wm, weekLabel: formatWeekRange(wm, ps), totalHours, effectiveDays, isSubmitted, scenarioOffset: offset < 0 ? offset : undefined, hasScenarioNote };
  });
  const drawerTotal4 = drawerRawWeeks.reduce((s, w) => s + w.totalHours, 0);
  const drawerAvg4   = drawerTotal4 / 4;
  const drawerRotation4Weeks: RotationWeek[] = drawerRawWeeks.map(w => {
    const sc = w.scenarioOffset !== undefined ? PAST_SCENARIOS[w.scenarioOffset] : undefined;
    const hasLongShift = !!sc?.perDayOverrides && Object.values(sc.perDayOverrides).some(d => d.totalHours > 24);
    const hasViolation = drawerAvg4 > 80 || w.effectiveDays >= 7 || (w.hasScenarioNote && w.totalHours <= 80) || hasLongShift || !!sc?.hasBreakViolation;
    const hasPotentialViolation = !hasViolation && w.totalHours > 80;
    return { weekOf: w.weekOf, weekLabel: w.weekLabel, totalHours: w.totalHours, isSubmitted: w.isSubmitted, scenarioOffset: w.scenarioOffset, hasViolation, hasPotentialViolation };
  });

  // ── Violations ─────────────────────────────────────────────────────────────
  // Always use scenario override for current period week (regardless of real entries)
  const effectiveWeekHours = detailWeekOffset === CURRENT_PERIOD_MON_OFFSET && detailPeriodOverride === null
    ? (CURRENT_PERIOD_SCENARIO.weeklyHoursOverride ?? totalWeekHours)
    : totalWeekHours;
  const violations: Violation[] = [];
  // Rule 1: 80-hr average over 4-week period
  if (average4WeekHours > 80)        violations.push({ message: `4-week avg (${average4WeekHours.toFixed(1)}h/wk) exceeds 80h — confirmed violation`, severity: 'high' });
  else if (effectiveWeekHours > 80)  violations.push({ message: `This week (${effectiveWeekHours.toFixed(1)}h) exceeds 80h — potential violation if average rises`, severity: 'notice' });
  // Rule 2: max continuous duty 24h + 4h transitions = 28h per shift
  weekEntries.forEach(entry => {
    if (entry.totalHours && entry.totalHours > 28)      violations.push({ message: `Shift on ${entry.date} exceeded 28h continuous duty`, severity: 'high' });
    else if (entry.totalHours && entry.totalHours > 24) violations.push({ message: `Shift on ${entry.date} exceeded 24h — up to 4h for handoffs only`, severity: 'notice' });
    if (!entry.checkOutTime)                             violations.push({ message: `Incomplete entry on ${entry.date} – missing check-out time`, severity: 'notice' });
  });
  // Rule 3: at least 1 day off per 7-day period
  const uniqueWorkedDays = new Set(weekEntries.filter(e => !e.isDayOff).map(e => e.date));
  if (uniqueWorkedDays.size === 7) violations.push({ message: 'No day off this week — ACGME requires at least 1 day off per 7-day period', severity: 'high' });
  // Rule 4: minimum 8 hours between shifts
  const sortedForRest = [...weekEntries]
    .filter(e => e.checkInTime && e.checkOutTime)
    .sort((a, b) => (a.date + a.checkInTime! < b.date + b.checkInTime! ? -1 : 1));
  for (let i = 1; i < sortedForRest.length; i++) {
    const prev = sortedForRest[i - 1];
    const curr = sortedForRest[i];
    if (prev.date === curr.date) continue; // same-day entries — skip
    const [ph, pm] = prev.checkOutTime!.split(':').map(Number);
    const [ch, cm] = curr.checkInTime!.split(':').map(Number);
    const prevMins = ph * 60 + pm;
    const currMins = ch * 60 + cm;
    const gapHours = (currMins - prevMins + 24 * 60) / 60;
    if (gapHours < 8) violations.push({ message: `Less than 8h rest between ${prev.date} and ${curr.date} (${gapHours.toFixed(1)}h)`, severity: 'high' });
    else if (gapHours < 10) violations.push({ message: `Less than 10h rest between ${prev.date} and ${curr.date} — 10h recommended`, severity: 'notice' });
  }

  // ── 5 ACGME real-time compliance checks ───────────────────────────────────
  const maxSingleShiftHours = weekEntries.reduce((max, e) => Math.max(max, e.totalHours || 0), 0);
  const daysWorked = uniqueWorkedDays.size;

  type CompRule = { label: string; status: 'pass' | 'warn' | 'fail'; detail: string };

  // Rule 1 — Max 80h/week avg (4-week rolling)
  // Use average4WeekHours for the detail label; use real totalWeekHours (not scenario override)
  // for the per-week potential check so simulated scenario data doesn't trigger a false warn.
  const compRule1: CompRule = (() => {
    if (average4WeekHours > 80)
      return { label: 'Max 80h/week avg', status: 'fail', detail: `${average4WeekHours.toFixed(1)}h avg` };
    if (totalWeekHours > 80)
      return { label: 'Max 80h/week avg', status: 'warn', detail: `${average4WeekHours.toFixed(1)}h avg` };
    return { label: 'Max 80h/week avg', status: 'pass', detail: `${average4WeekHours.toFixed(1)}h avg` };
  })();

  // Rule 2 — 1 day off in 7
  const compRule2: CompRule = daysWorked >= 7
    ? { label: '1 day off in 7', status: 'fail', detail: '0 days off recorded' }
    : { label: '1 day off in 7', status: 'pass', detail: `${7 - daysWorked} day${7 - daysWorked !== 1 ? 's' : ''} off recorded` };

  // Rule 3 — Max 24h continuous duty
  const compRule3: CompRule = (() => {
    if (maxSingleShiftHours > 24)
      return { label: 'Max 24h continuous duty', status: 'fail', detail: `${maxSingleShiftHours.toFixed(1)}h longest shift` };
    return { label: 'Max 24h continuous duty', status: 'pass', detail: maxSingleShiftHours > 0 ? `${maxSingleShiftHours.toFixed(1)}h longest shift` : 'No shifts added yet' };
  })();

  // Rule 4 — 14h break after 24h call
  const compRule4: CompRule = (() => {
    const longShifts = sortedForRest.filter(e => (e.totalHours || 0) >= 16);
    if (longShifts.length === 0) return { label: '14h break after 24h call', status: 'pass', detail: 'No 24h calls' };
    let shortest = Infinity;
    for (const ls of longShifts) {
      const idx = sortedForRest.findIndex(e => e.id === ls.id);
      const next = sortedForRest[idx + 1];
      if (!next) continue;
      const [ph, pm] = ls.checkOutTime!.split(':').map(Number);
      const [ch, cm] = next.checkInTime!.split(':').map(Number);
      const gap = ((ch * 60 + cm) - (ph * 60 + pm) + 24 * 60) % (24 * 60) / 60;
      shortest = Math.min(shortest, gap);
    }
    if (shortest === Infinity) return { label: '14h break after 24h call', status: 'pass', detail: 'No 24h calls' };
    if (shortest < 14) return { label: '14h break after 24h call', status: 'fail', detail: `${shortest.toFixed(1)}h shortest break` };
    return { label: '14h break after 24h call', status: 'pass', detail: `${shortest.toFixed(1)}h shortest break` };
  })();

  // Rule 5 — 8h break after work period
  const compRule5: CompRule = (() => {
    if (sortedForRest.length < 2) return { label: '8h break after work period', status: 'pass', detail: 'No consecutive shifts' };
    let minBreak = Infinity;
    for (let i = 0; i < sortedForRest.length - 1; i++) {
      const a = sortedForRest[i], b = sortedForRest[i + 1];
      if (!a.checkOutTime || !b.checkInTime) continue;
      const [ph, pm] = a.checkOutTime.split(':').map(Number);
      const [ch, cm] = b.checkInTime.split(':').map(Number);
      const gap = ((ch * 60 + cm) - (ph * 60 + pm) + 24 * 60) % (24 * 60) / 60;
      minBreak = Math.min(minBreak, gap);
    }
    if (minBreak < 8) return { label: '8h break after work period', status: 'fail', detail: `${minBreak.toFixed(1)}h shortest break` };
    return { label: '8h break after work period', status: 'pass', detail: minBreak < Infinity ? `${minBreak.toFixed(1)}h shortest break` : 'No consecutive shifts' };
  })();

  const compRules: CompRule[] = [compRule1, compRule2, compRule3, compRule4, compRule5];
  // Also surface violations from other weeks in the 4-week rotation window
  const windowHasViolation   = rotation4Weeks.some(w => w.hasViolation);
  const windowHasPotential   = !windowHasViolation && rotation4Weeks.some(w => w.hasPotentialViolation);
  const compHasViolation = compRules.some(r => r.status === 'fail') || windowHasViolation;
  const compHasWarn      = !compHasViolation && (compRules.some(r => r.status === 'warn') || windowHasPotential);

  // ── Preview Compliance summary text ──────────────────────────────────────
  const weeksOver80Count = rotation4Weeks.filter(w => w.totalHours > 80).length;
  const windowHasBreakViolation = ([-3, -2, -1] as const).some(off => {
    const sc = PAST_SCENARIOS[off as keyof typeof PAST_SCENARIOS];
    return sc?.perDayOverrides && Object.values(sc.perDayOverrides).some(d => d.totalHours > 24);
  });
  const compSummaryText = (() => {
    const violationCount = drawerRotation4Weeks.filter(w => w.hasViolation).length;
    if (violationCount > 0) return `${violationCount} violation${violationCount > 1 ? 's' : ''}`;
    return 'No violations';
  })();

  // ── Selected week scenario (demo weeks with no real entries) ──────────────
  // MUST be declared after `violations` since it references violations.length
  // Only show demo data for weeks OUTSIDE the 2-week edit window.
  // Edit window = current period (CURRENT_PERIOD_MON_OFFSET) + 1 period back.
  // Edit window: current period + 2 periods back (3 calendar weeks)
  const isInEditWindow = detailWeekOffset >= -3; // editable: current + 3 weeks back (Jun 1–7, Jun 8–14, Jun 15–21); before Jun 1 = locked
  // Show demo data for all past weeks without real entries (including edit window)
  // Also show demo data when viewing the partial-week override (same offset as current period)
  const activeScenario = weekEntries.length === 0
    ? (detailPeriodOverride !== null
        ? (PAST_SCENARIOS[detailWeekOffset] ?? null)
        : detailWeekOffset === CURRENT_PERIOD_MON_OFFSET
          ? CURRENT_PERIOD_SCENARIO
          : detailWeekOffset < CURRENT_PERIOD_MON_OFFSET
            ? (PAST_SCENARIOS[detailWeekOffset] ?? null)
            : null)
    : null;
  // For scenario weeks, generate fake entries so real day cards can render
  const scenarioEntries = activeScenario ? generateScenarioEntries(selectedWeekMonday, activeScenario) : null;
  const displayWeekDays = scenarioEntries ? generateWeekDays(selectedWeekMonday, scenarioEntries, detailPeriodStartDayIndex, activeScenario?.inactiveDays ?? []).slice(0, detailPartialDayCount) : weekDays;
  const isUnsubmittedScenario = activeScenario?.kind === 'unsubmitted';
  // Scenario weeks: always show actual logged data (submitted or unsubmitted)
  const scenarioDaysCount = activeScenario?.pattern.filter(Boolean).length ?? 0;
  const displayDaysLogged    = activeScenario ? scenarioDaysCount : daysLogged;
  const displayEntriesLogged = activeScenario ? scenarioDaysCount : entriesLogged;
  const displayTotalHours    = activeScenario
    ? (activeScenario.weeklyHoursOverride ?? scenarioDaysCount * activeScenario.hoursPerDay)
    : totalWeekHours;
  // A demo/scenario week the user has actually submitted in this session should flip
  // to "submitted" even though the fixed scenario data still says "unsubmitted".
  const locallySubmitted    = submittedEmptyWeeks.has(submitKey(selectedWeekMonday, detailPeriodStartDayIndex));
  const displayIsSubmitted  = activeScenario ? (activeScenario.kind === 'submitted' || locallySubmitted) : isSubmitted;
  const displayHasViolation = activeScenario
    ? (!isUnsubmittedScenario && (activeScenario.violationDayIndices?.length ?? 0) > 0)
    : violations.length > 0;
  // Incomplete: a submitted week the user has opened for editing but not resubmitted.
  const isIncompleteWeek = displayIsSubmitted && editedSinceSubmit.has(selectedWeekMonday);
  // An incomplete week behaves like an in-progress edit (Edit Timesheet already clicked):
  // ensure editing mode is active so Add Entry shows and Re-review & Submit is enabled.
  useEffect(() => {
    if (isIncompleteWeek) setIsEditingSubmittedWeek(true);
  }, [isIncompleteWeek, selectedWeekMonday]);
  // Read-only when: demo week outside edit window, OR submitted week not yet unlocked for editing
  const isLockedSubmitted = displayIsSubmitted && isInEditWindow && !isEditingSubmittedWeek && !isIncompleteWeek;
  const isReadOnlyWeek    = (activeScenario !== null && !isInEditWindow) || isLockedSubmitted;

  // ── Handlers ───────────────────────────────────────────────────────────────
  const openAddForm = (dateStr: string) => {
    setAddingEntryForDay(dateStr); setEditingEntryId(null);
    setAddFormAssignment(''); setAddFormSite('');
    setAddFormWorkHoursType('');
    setAddFormOverlapError(null);
    // Smart next-slot: if the day already has entries, start from the latest check-out
    const dayEntries = workEntries.filter(e => e.date === dateStr && !e.isDayOff && e.checkOutTime);
    if (dayEntries.length > 0) {
      const lastOut = [...dayEntries]
        .sort((a, b) => timeToMinutes(a.checkOutTime!) - timeToMinutes(b.checkOutTime!))
        .at(-1)!.checkOutTime!;
      const startMins = timeToMinutes(lastOut);
      const endMins = startMins + 8 * 60;
      const endH = Math.floor((endMins % (24 * 60)) / 60);
      const endM = endMins % 60;
      setAddFormCheckIn(lastOut);
      setAddFormCheckOut(`${String(endH).padStart(2, '0')}:${String(endM).padStart(2, '0')}`);
    } else {
      setAddFormCheckIn('09:00'); setAddFormCheckOut('17:00');
    }
  };
  const handleAddEntry = () => {
    if (!addingEntryForDay || !addFormAssignment || !addFormSite || !addFormWorkHoursType) return;
    const existingDay = workEntries.filter(e => e.date === addingEntryForDay && !e.isDayOff);
    const conflict = detectOverlap(addFormCheckIn, addFormCheckOut, existingDay);
    if (conflict) {
      setAddFormOverlapError(`Overlaps with ${conflict.checkInTime}–${conflict.checkOutTime} (${conflict.assignment ?? 'existing entry'})`);
      return;
    }
    const autoOvernight = isCrossMidnight(addFormCheckIn, addFormCheckOut);
    const totalHours = calculateTotalHours(addFormCheckIn, addFormCheckOut) + (addFormCheckOutNextDay && !autoOvernight ? 24 : 0);
    const assignmentLabel = getAssignmentLabel(addFormAssignment);
    onAddEntry({ id: Date.now().toString(), date: addingEntryForDay, weekOf: selectedWeekMonday, rotation: currentRotation, assignment: assignmentLabel, checkInTime: addFormCheckIn, checkOutTime: addFormCheckOut, totalHours, submitted: false, location: addFormSite, shiftType: addFormWorkHoursType, checkOutNextDay: addFormCheckOutNextDay || autoOvernight });
    saveLastUsedTimes(addFormAssignment, addFormCheckIn, addFormCheckOut);
    setAddFormOverlapError(null);
    setAddFormCheckOutNextDay(false);
    setAddingEntryForDay(null);
    frameToast.success('Entry added', { description: `${totalHours.toFixed(1)}h · ${assignmentLabel}` });
  };
  const handleDeleteEntry = (id: string) => {
    onDeleteEntry(id);
    if (editingEntryId === id) setEditingEntryId(null);
    if (displayIsSubmitted) setEditedSinceSubmit(prev => new Set(prev).add(selectedWeekMonday));
    frameToast.success('Entry deleted');
  };
  const handleEditClick = (entry: WorkEntry) => {
    const matched = SCHEDULE_ASSIGNMENTS.find(a => a.label === entry.assignment);
    const assignmentId = matched?.id ?? DEFAULT_ASSIGNMENT;
    setEditingEntryId(entry.id); setEditFormRotation(entry.rotation);
    setEditFormAssignment(assignmentId);
    setEditFormSite(entry.location || getSitesForAssignment(assignmentId)[0]);
    setEditFormWorkHoursType(entry.shiftType || DEFAULT_HOURS_TYPE);
    setEditFormCheckIn(entry.checkInTime); setEditFormCheckOut(entry.checkOutTime || '17:00');
    setAddingEntryForDay(null);
  };
  const handleSaveEdit = (entryId: string) => {
    const autoOvernight = isCrossMidnight(editFormCheckIn, editFormCheckOut);
    const totalHours = calculateTotalHours(editFormCheckIn, editFormCheckOut) + (editFormCheckOutNextDay && !autoOvernight ? 24 : 0);
    const assignmentLabel = getAssignmentLabel(editFormAssignment);
    onUpdateEntry(entryId, { rotation: editFormRotation, assignment: assignmentLabel, checkInTime: editFormCheckIn, checkOutTime: editFormCheckOut, totalHours, location: editFormSite, shiftType: editFormWorkHoursType, isDayOff: false, checkOutNextDay: editFormCheckOutNextDay || autoOvernight });
    if (displayIsSubmitted) setEditedSinceSubmit(prev => new Set(prev).add(selectedWeekMonday));
    frameToast.success('Entry updated', { description: `${totalHours.toFixed(1)}h added` });
    setEditFormCheckOutNextDay(false);
    setEditingEntryId(null);
  };
  const VIOLATION_REASONS = [
    'Continuity of Care',
    'Clinical Volume',
    'Dictation/Documentation',
    'Conference/Education',
    'Procedures',
    'Other...',
    'Scheduling Constraint',
  ];

  const closeModal = () => {
    setShowNotesModal(false);
    setProgramCoordinatorNotes('');
    setShowNoteInput(false);
    setViolationResponses({});
    setAttestationChecked(false);
  };

  const handleSubmit = () => {
    setShowNotesModal(true);
  };
  const handleConfirmSubmit = () => {
    const allAnswered = violations.every((_, i) => {
      const r = violationResponses[i];
      return r?.reason && r?.comment?.trim();
    });
    if (violations.length > 0 && !allAnswered) {
      frameToast.error('Please provide a reason and explanation for each issue');
      return;
    }
    if (!attestationChecked) { frameToast.error('Please confirm the attestation to submit'); return; }
    const savedViolationNotes = violations.length > 0
      ? violations.map((v, i) => ({ message: v.message, reason: violationResponses[i]?.reason ?? '', comment: violationResponses[i]?.comment ?? '' }))
      : undefined;
    onSubmitWeek(selectedWeekMonday, programCoordinatorNotes || undefined, savedViolationNotes);
    if (weekEntries.length === 0) {
      setSubmittedEmptyWeeks(prev => new Set(prev).add(submitKey(selectedWeekMonday, detailPeriodStartDayIndex)));
    }
    setEditedSinceSubmit(prev => { const n = new Set(prev); n.delete(selectedWeekMonday); return n; });
    setIsEditingSubmittedWeek(false);
    setShowRetractBanner(false);
    closeModal();
    frameToast.success('Week submitted', { description: totalWeekHours > 0 ? `${totalWeekHours.toFixed(1)} hours submitted` : 'No hours this week' });
  };

  useEffect(() => {
    if (initialDate) {
      const [yr, mo, da] = initialDate.split('-').map(Number);
      const initialMonday = getMondayOfWeek(new Date(yr, mo - 1, da)); // local time parse
      const offset = Math.floor((new Date(initialMonday).getTime() - new Date().getTime()) / (7 * 24 * 60 * 60 * 1000));
      setWindowAnchorOffset(offset);
      setDetailWeekOffset(offset);
      setTimeout(() => setAddingEntryForDay(initialDate), 100);
    }
  }, [initialDate]);

  // ── Cross-midnight helper: entry display in day card ──────────────────────
  const renderEntryTimeRow = (entry: WorkEntry) => {
    return (
      <div className="flex items-center gap-1.5">
        <Clock className="w-3 h-3 text-slate-400 shrink-0" />
        <span className="tabular-nums" style={{ fontSize: 13, color: '#000000' }}>
          {fmt12(entry.checkInTime)} – {isOvernight(entry) ? '12:00 AM' : entry.checkOutTime ? fmt12(entry.checkOutTime) : '…'}
        </span>
      </div>
    );
  };

  // ── Add-entry form ─────────────────────────────────────────────────────────
  const addCrossM  = isCrossMidnight(addFormCheckIn,  addFormCheckOut) || addFormCheckOutNextDay;
  const editCrossM = isCrossMidnight(editFormCheckIn, editFormCheckOut) || editFormCheckOutNextDay;

  const AddEntryForm = ({ title, onClose }: { title: string; onClose: () => void }) => {
    const autoOvernightAdd = isCrossMidnight(addFormCheckIn, addFormCheckOut);
    const addTotalH = calculateTotalHours(addFormCheckIn, addFormCheckOut) + (addFormCheckOutNextDay && !autoOvernightAdd ? 24 : 0);
    return createPortal(
      <div
        className="absolute inset-0 z-50 flex flex-col justify-end"
        style={{ background: 'rgba(0,0,0,0.3)' }}
        onClick={e => { if (e.target === e.currentTarget) onClose(); }}
      >
        <div className="bg-white rounded-t-2xl flex flex-col" style={{ maxHeight: '90%' }}>
          {/* Drag handle */}
          <div className="flex justify-center pt-2.5 pb-1 shrink-0">
            <div className="w-9 h-1 rounded-full bg-slate-200" />
          </div>

          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 shrink-0">
            <div>
              <p style={{ fontSize: 13, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#000000' }}>{title}</p>
              {addingEntryForDay && (() => {
                const d = displayWeekDays.find(day => day.dateString === addingEntryForDay)?.date;
                return d ? (
                  <p className="text-sm mt-0.5" style={{ color: '#64748b' }}>
                    {d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}
                  </p>
                ) : null;
              })()}
            </div>
            <button onClick={onClose} className="p-1 hover:bg-slate-100 rounded-lg transition-all">
              <X className="w-4 h-4 text-slate-400" />
            </button>
          </div>

          {/* Scrollable form body */}
          <div className="overflow-y-auto flex-1 px-4 pb-2 space-y-4">
            {/* Dropdowns */}
            <CheckInSelectionForm
              assignment={addFormAssignment} site={addFormSite} workHoursType={addFormWorkHoursType}
              onAssignmentChange={(id) => {
                setAddFormAssignment(id);
                setAddFormOverlapError(null);
                const last = getLastUsedTimes(id);
                if (last) {
                  const dayHasEntries = workEntries.some(e => e.date === addingEntryForDay && !e.isDayOff && e.checkOutTime);
                  if (!dayHasEntries) {
                    setAddFormCheckIn(last.checkIn); setAddFormCheckOut(last.checkOut);
                  } else {
                    const durMins = Math.round(calculateTotalHours(last.checkIn, last.checkOut) * 60);
                    setAddFormCheckOut(() => {
                      const startMins = timeToMinutes(addFormCheckIn);
                      const endMins = startMins + durMins;
                      const endH = Math.floor((endMins % (24 * 60)) / 60);
                      const endM = endMins % 60;
                      return `${String(endH).padStart(2, '0')}:${String(endM).padStart(2, '0')}`;
                    });
                  }
                }
              }}
              onSiteChange={setAddFormSite}
              onWorkHoursTypeChange={setAddFormWorkHoursType}
            />

            {/* Time */}
            <div>
              <p className="text-sm mb-2" style={{ color: '#111827', fontWeight: 500 }}>Time</p>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <p className="text-sm mb-1.5" style={{ color: '#6b7280' }}>Start</p>
                  <TimeInput12 value={addFormCheckIn} onChange={v => { setAddFormCheckIn(v); setAddFormOverlapError(null); }} className="w-full" />
                </div>
                <div>
                  <p className="text-sm mb-1.5" style={{ color: '#6b7280' }}>End</p>
                  <TimeInput12 value={addFormCheckOut} onChange={v => { setAddFormCheckOut(v); setAddFormOverlapError(null); }} className="w-full" />
                </div>
              </div>
              <div className="flex items-center justify-between mt-2">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 shrink-0" style={{ color: '#9ca3af' }} />
                  <span className="text-sm tabular-nums" style={{ color: '#6b7280' }}>
                    Duration: <span style={{ color: '#111827' }}>{parseFloat(addTotalH.toFixed(1))}h</span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setAddFormCheckOutNextDay(v => !v)}
                  className="flex items-center gap-1.5 shrink-0 py-2 pl-2 -mr-1"
                >
                  <div className="relative transition-colors rounded-full" style={{ width: 36, height: 20, background: addFormCheckOutNextDay ? '#275a90' : '#dfe2e2' }}>
                    <div className="absolute top-0.5 rounded-full transition-all" style={{ width: 16, height: 16, background: addFormCheckOutNextDay ? '#ffffff' : '#869597', left: addFormCheckOutNextDay ? 18 : 2 }} />
                  </div>
                  <span className="text-sm" style={{ color: '#334041' }}>Next day</span>
                </button>
              </div>
              {addFormOverlapError && (
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg mt-2" style={{ background: '#fef2f2', border: '1px solid #fecaca' }}>
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" style={{ color: '#dc2626' }} />
                  <p className="text-sm" style={{ color: '#374151' }}>{addFormOverlapError}</p>
                </div>
              )}
            </div>
          </div>

          {/* Action row */}
          <div className="border-t border-slate-100 grid grid-cols-2 divide-x divide-slate-100 shrink-0">
            <button onClick={onClose} className="min-h-[52px] text-sm hover:bg-slate-50 active:bg-slate-100 transition-colors flex items-center justify-center gap-1.5" style={{ color: '#000000' }}>
              <X className="w-3.5 h-3.5" /><span>Dismiss</span>
            </button>
            <button
              onClick={handleAddEntry}
              disabled={!addFormAssignment || !addFormSite || !addFormWorkHoursType}
              className="min-h-[52px] text-sm font-semibold flex items-center justify-center gap-1.5 hover:bg-[#e3f0fd]/60 active:bg-[#e3f0fd] transition-colors"
              style={{ color: (!addFormAssignment || !addFormSite || !addFormWorkHoursType) ? '#9ca3af' : '#275a90' }}
            >
              <Check className="w-3.5 h-3.5" /><span>Add Entry</span>
            </button>
          </div>
        </div>
      </div>,
      document.getElementById('mobile-frame-container') ?? document.body
    );
  };

  const EditEntryForm = ({ entryId, entryDate }: { entryId: string; entryDate: string }) => {
    const autoOvernightEdit = isCrossMidnight(editFormCheckIn, editFormCheckOut);
    const editTotalH = calculateTotalHours(editFormCheckIn, editFormCheckOut) + (editFormCheckOutNextDay && !autoOvernightEdit ? 24 : 0);
    const d = displayWeekDays.find(day => day.dateString === entryDate)?.date;
    return createPortal(
      <div
        className="absolute inset-0 z-50 flex flex-col justify-end"
        style={{ background: 'rgba(0,0,0,0.3)' }}
        onClick={e => { if (e.target === e.currentTarget) setEditingEntryId(null); }}
      >
        <div className="bg-white rounded-t-2xl flex flex-col" style={{ maxHeight: '90%' }}>
          <div className="flex justify-center pt-2.5 pb-1 shrink-0">
            <div className="w-9 h-1 rounded-full bg-slate-200" />
          </div>
          <div className="flex items-center justify-between px-4 py-3 shrink-0">
            <div>
              <p style={{ fontSize: 13, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#000000' }}>Edit Entry</p>
              {d && (
                <p className="text-sm mt-0.5" style={{ color: '#64748b' }}>
                  {d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}
                </p>
              )}
            </div>
            <div className="flex items-center gap-1">
              <button onClick={() => { handleDeleteEntry(entryId); setEditingEntryId(null); }} className="w-10 h-10 flex items-center justify-center hover:bg-red-50 rounded-lg text-slate-400 hover:text-red-400 transition-all">
                <Trash2 className="w-4 h-4" />
              </button>
              <button onClick={() => setEditingEntryId(null)} className="p-1 hover:bg-slate-100 rounded-lg transition-all">
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>
          </div>
          <div className="overflow-y-auto flex-1 px-4 pb-2 space-y-4">
            <CheckInSelectionForm
              assignment={editFormAssignment} site={editFormSite} workHoursType={editFormWorkHoursType}
              onAssignmentChange={setEditFormAssignment}
              onSiteChange={setEditFormSite}
              onWorkHoursTypeChange={setEditFormWorkHoursType}
            />
            <div>
              <p className="text-sm mb-2" style={{ color: '#111827', fontWeight: 500 }}>Time</p>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <p className="text-sm mb-1.5" style={{ color: '#6b7280' }}>Start</p>
                  <TimeInput12 value={editFormCheckIn} onChange={setEditFormCheckIn} className="w-full" />
                </div>
                <div>
                  <p className="text-sm mb-1.5" style={{ color: '#6b7280' }}>End</p>
                  <TimeInput12 value={editFormCheckOut} onChange={setEditFormCheckOut} className="w-full" />
                </div>
              </div>
              <div className="flex items-center justify-between mt-2">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 shrink-0" style={{ color: '#9ca3af' }} />
                  <span className="text-sm tabular-nums" style={{ color: '#6b7280' }}>
                    Duration: <span style={{ color: '#111827' }}>{parseFloat(editTotalH.toFixed(1))}h</span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setEditFormCheckOutNextDay(v => !v)}
                  className="flex items-center gap-1.5 shrink-0 py-2 pl-2 -mr-1"
                >
                  <div className="relative transition-colors rounded-full" style={{ width: 36, height: 20, background: editFormCheckOutNextDay ? '#275a90' : '#dfe2e2' }}>
                    <div className="absolute top-0.5 rounded-full transition-all" style={{ width: 16, height: 16, background: editFormCheckOutNextDay ? '#ffffff' : '#869597', left: editFormCheckOutNextDay ? 18 : 2 }} />
                  </div>
                  <span className="text-sm" style={{ color: '#334041' }}>Next day</span>
                </button>
              </div>
            </div>
          </div>
          <div className="border-t border-slate-100 grid grid-cols-2 divide-x divide-slate-100 shrink-0">
            <button onClick={() => setEditingEntryId(null)} className="min-h-[52px] text-sm hover:bg-slate-50 active:bg-slate-100 transition-colors flex items-center justify-center gap-1.5" style={{ color: '#000000' }}>
              <X className="w-3.5 h-3.5" /><span>Dismiss</span>
            </button>
            <button
              onClick={() => handleSaveEdit(entryId)}
              className="min-h-[52px] text-sm font-semibold flex items-center justify-center gap-1.5 hover:bg-[#e3f0fd]/60 active:bg-[#e3f0fd] transition-colors"
              style={{ color: '#275a90' }}
            >
              <Check className="w-3.5 h-3.5" /><span>Save</span>
            </button>
          </div>
        </div>
      </div>,
      document.getElementById('mobile-frame-container') ?? document.body
    );
  };

  // ── Cross-midnight carryover map (uses displayWeekDays incl. scenario) ────
  const carryovers = new Map<string, WorkEntry[]>();
  displayWeekDays.forEach((day, idx) => {
    day.entries.forEach(entry => {
      if (isOvernight(entry)) {
        if (idx + 1 < displayWeekDays.length) {
          const nextStr = displayWeekDays[idx + 1].dateString;
          carryovers.set(nextStr, [...(carryovers.get(nextStr) || []), entry]);
        }
      }
    });
  });

  // ── Calendar entries for History tab (real + all scenario weeks) ──────────
  const scenarioCalendarEntries: WorkEntry[] = (() => {
    const result: WorkEntry[] = [...workEntries];
    const now = new Date(); now.setHours(0, 0, 0, 0);
    const addIfNeeded = (offset: number, scenario: ScenarioDef) => {
      const d = new Date(now); d.setDate(now.getDate() + offset * 7);
      const wm = getMondayOfWeek(d);
      if (!workEntries.some(e => e.weekOf === wm)) {
        result.push(...generateScenarioEntries(wm, scenario));
      }
    };
    Object.entries(PAST_SCENARIOS).forEach(([k, v]) => addIfNeeded(parseInt(k), v));
    addIfNeeded(CURRENT_PERIOD_MON_OFFSET, CURRENT_PERIOD_SCENARIO);
    return result;
  })();

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="max-w-5xl mx-auto">

      {/* ── Tab bar ─────────────────────────────────────────────────────── */}
      <div className="px-4 pt-4 pb-2">
        <div
          className="relative flex items-center w-full"
          style={{ background: 'white', borderRadius: 9999, border: '1px solid #dfe2e2', height: 48 }}
        >
          {(['log-hours', 'review-period'] as const).map(tab => {
            const active = activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className="flex-1 flex items-center justify-center h-full transition-all duration-200"
                style={{
                  background: active ? '#1b3950' : 'transparent',
                  color: active ? '#ffffff' : '#334041',
                  fontWeight: 500,
                  fontSize: 15,
                  borderRadius: 9999,
                }}
              >
                {tab === 'log-hours' ? 'Add Entries' : 'History'}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Review Period tab ─────────────────────────────────────────── */}
      {activeTab === 'review-period' && (
        <ReviewPeriodView
          workEntries={workEntries}
          calendarEntries={scenarioCalendarEntries}
          onDateClick={(isoDate) => {
            const [yr, mo, da] = isoDate.split('-').map(Number);
            const clicked = new Date(yr, mo - 1, da); // parse as local time to avoid UTC-midnight offset
            const todayMonday = new Date(getMondayOfWeek(new Date()));
            const clickedMonday = new Date(getMondayOfWeek(clicked));
            const offset = Math.round((clickedMonday.getTime() - todayMonday.getTime()) / (7 * 24 * 60 * 60 * 1000));
            setDetailWeekOffset(offset);
            setDetailPeriodOverride(null);
            setActiveTab('log-hours');
          }}
        />
      )}

      {/* ── Log Hours tab ─────────────────────────────────────────────── */}
      {activeTab === 'log-hours' && (
      <div className="p-4 space-y-3">

      {/* ── Retract reminder banner ───────────────────────────────────── */}
      {showRetractBanner && isEditingSubmittedWeek && (
        <div className="flex items-center gap-3 rounded-xl px-3.5 py-3 border" style={{ background: '#eef4fb', borderColor: '#dbe6f4' }}>
          <div className="w-6 h-6 rounded-full flex items-center justify-center shrink-0" style={{ background: '#2563a8' }}>
            <Info className="w-3.5 h-3.5" style={{ color: '#ffffff' }} />
          </div>
          <p className="flex-1 text-sm leading-snug" style={{ color: '#1b3950' }}>
            This timesheet is unsubmitted. Review and re-submit once you're done editing.
          </p>
          <button onClick={() => { setShowNotesModal(true); }}
            className="text-sm font-semibold underline underline-offset-2 shrink-0" style={{ color: '#1b3950' }}>
            Review &amp; Re-submit
          </button>
          <button onClick={() => setShowRetractBanner(false)} aria-label="Dismiss"
            className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-colors hover:bg-white/60" style={{ color: '#1b3950' }}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ── Status card ───────────────────────────────────────────────── */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4">

        {/* Week navigation */}
        <div className="flex items-center mb-3">
          <button
            onClick={() => {
              setIsEditingSubmittedWeek(false);
              const curSc = PAST_SCENARIOS[detailWeekOffset];
              const isCurrentPeriodMonday = detailWeekOffset === CURRENT_PERIOD_MON_OFFSET;
              // Current-period Monday that also carries a Mon-start partial: first reveal
              // its partial view before stepping to the previous week.
              if (detailPeriodOverride === null && curSc?.partialDayCount && isCurrentPeriodMonday) {
                setDetailPeriodOverride(curSc.periodStartDayIndex ?? 0);
                setDetailPartialDayCount(curSc.partialDayCount);
              } else {
                applyDetailWeek(detailWeekOffset - 1);
              }
            }}
            className="w-11 h-11 rounded-lg flex items-center justify-center hover:bg-slate-100 transition-colors relative">
            <ChevronLeft className="w-4 h-4 text-slate-500" />
            {(() => {
              const hasPartialHere = !!(PAST_SCENARIOS[detailWeekOffset]?.partialDayCount);
              // Dot when any earlier week (or the just-revealed partial) needs attention.
              const showDot = detailPeriodOverride === null && hasPartialHere
                ? weekOffsetNeedsAttention(detailWeekOffset)
                : hasAttentionInRange(-17, detailWeekOffset - 1);
              return showDot ? (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full" style={{ background: '#c0614a' }} />
              ) : null;
            })()}
          </button>
          <div className="flex-1 flex items-center justify-center gap-1.5">
            {displayIsSubmitted && !isInEditWindow && (
              <svg width={11} height={Math.round(11 * 17 / 12)} viewBox="0 0 12 17" fill="none" style={{ flexShrink: 0, opacity: 0.45 }}>
                <path d="M3 4V6H9V4C9 2.34375 7.65625 1 6 1C4.34375 1 3 2.34375 3 4ZM2 6V4C2 1.79063 3.79063 0 6 0C8.20937 0 10 1.79063 10 4V6C11.1031 6 12 6.89688 12 8V15C12 16.1031 11.1031 17 10 17H2C0.896875 17 0 16.1031 0 15V8C0 6.89688 0.896875 6 2 6ZM1 8V15C1 15.5531 1.44687 16 2 16H10C10.5531 16 11 15.5531 11 15V8C11 7.44687 10.5531 7 10 7H2C1.44687 7 1 7.44687 1 8Z" fill="#334041" />
              </svg>
            )}
            <p className="text-sm whitespace-nowrap" style={{ color: '#000000' }}>
              {(() => {
                const mon = new Date(detailWeekMonday);
                const start = new Date(mon); start.setDate(mon.getDate() + detailPeriodStartDayIndex);
                const end   = new Date(start); end.setDate(start.getDate() + detailPartialDayCount - 1);
                return `${start.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} – ${end.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}`;
              })()}
            </p>
          </div>
          <button
            onClick={() => {
              setIsEditingSubmittedWeek(false);
              const isCurrentPeriodMonday = detailWeekOffset === CURRENT_PERIOD_MON_OFFSET;
              // Only "unfurl" a partial back to a full 7-day week when the week actually
              // has a full counterpart (the current-period Monday). Standalone partials
              // step straight to the next week instead.
              if (detailPeriodOverride !== null && isCurrentPeriodMonday) {
                setDetailPeriodOverride(null);
                setDetailPartialDayCount(7);
              } else {
                applyDetailWeek(detailWeekOffset + 1);
              }
            }}
            className="w-11 h-11 rounded-lg flex items-center justify-center hover:bg-slate-100 transition-colors disabled:opacity-30 disabled:cursor-not-allowed shrink-0 relative"
            disabled={detailWeekOffset >= 0}>
            <ChevronRight className="w-4 h-4 text-slate-500" />
            {detailWeekOffset < 0 && hasAttentionInRange(detailWeekOffset + 1, 0) && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full" style={{ background: '#c0614a' }} />
            )}
          </button>
        </div>

        {/* Calendar strip — same row style in both collapsed (1 row) and expanded (4 rows) */}
        <div className="mt-3 pt-3 border-t border-slate-100">
          <MultiWeekCalendar
            workEntries={workEntries}
            todayStr={todayDateString}
            windowAnchorMonday={collapseAnchorMonday}
            selectedWeekMonday={detailWeekMonday}
            selectedPeriodOverride={detailPeriodOverride}
            onSelectWeek={handleSelectWeek}
            rowCount={showExpandedCalendar ? 3 : 1}
            currentPeriodStartDayIndex={CURRENT_PERIOD_START}
            psFilter={undefined}
            editedSinceSubmit={editedSinceSubmit}
            submittedWeeks={submittedEmptyWeeks}
            editingSelectedWeek={isEditingSubmittedWeek}
          />

          {/* Legend — entry states + late/incomplete warning (single line) */}
          <div className="flex items-center gap-2.5 mt-2.5 justify-center flex-nowrap whitespace-nowrap">
            <div className="flex items-center gap-1.5 shrink-0">
              <div className="w-1.5 h-1.5 rounded-full bg-[#7bb3d4]" />
              <span style={{ fontSize: 12, color: '#000000' }}>Entry added</span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <div style={{ width: 6, height: 6, borderRadius: '50%', border: '1.5px solid #6b7280', background: 'transparent' }} />
              <span style={{ fontSize: 12, color: '#000000' }}>No entry</span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" style={{ color: '#c2610c' }} />
              <span style={{ fontSize: 12, color: '#000000' }}>Late</span>
            </div>
          </div>

          {/* Expand / collapse toggle */}
          <div className="flex justify-center mt-2">
            <button
              onClick={() => setShowExpandedCalendar(v => !v)}
              className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white hover:bg-slate-50 active:bg-slate-100 transition-colors"
            >
              <svg width="13" height="13" viewBox="0 0 14 14" fill="none" className="shrink-0">
                <rect x="1" y="2.5" width="12" height="10.5" rx="1.5" stroke="#275a90" strokeWidth="1.2"/>
                <path d="M1 5.5h12" stroke="#275a90" strokeWidth="1.2"/>
                <path d="M4.5 1v3M9.5 1v3" stroke="#275a90" strokeWidth="1.2" strokeLinecap="round"/>
              </svg>
              <span className="text-xs" style={{ color: '#275a90' }}>
                {showExpandedCalendar ? 'Less' : 'More'}
              </span>
              {showExpandedCalendar
                ? <ChevronUp className="w-3 h-3" style={{ color: '#275a90' }} />
                : <ChevronDown className="w-3 h-3" style={{ color: '#275a90' }} />}
            </button>
          </div>
        </div>


        {/* ACGME Compliance card */}
        <button
          onClick={() => { setDrawerWeekIdx(null); setShowComplianceDrawer(true); }}
          className="w-full mt-3 flex items-center justify-between p-2.5 rounded-2xl transition-all active:scale-[0.98] hover:bg-slate-50"
          style={{ background: '#f8fafc', border: '1px solid #e2e8f0' }}
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: compHasViolation ? '#fee2e2' : compHasWarn ? '#fef3c7' : '#dcfce7' }}>
              <CheckCircle className="w-4 h-4" style={{ color: compHasViolation ? '#dc2626' : compHasWarn ? '#b45309' : '#15803d' }} />
            </div>
            <div className="text-left">
              <p className="text-sm font-semibold" style={{ color: '#000000' }}>Preview Compliance</p>
              <p className="text-sm mt-0.5" style={{ color: '#475569' }}>
                {compSummaryText}
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 shrink-0" style={{ color: '#64748b' }} />
        </button>

        {/* Log Time button — shown for unsubmitted editable weeks */}
        {(!displayIsSubmitted || isEditingSubmittedWeek) && !isReadOnlyWeek && (
          <button
            onClick={() => window.dispatchEvent(new CustomEvent('open-log-time-fab'))}
            className="w-full mt-3 py-4 px-6 rounded-xl flex items-center justify-center gap-2 border transition-all active:scale-[0.98]"
            style={{ background: '#ffffff', borderColor: '#275a90', color: '#000000', boxShadow: '0 2px 8px rgba(39,90,144,0.1)' }}
          >
            <Plus className="w-4 h-4" style={{ color: '#275a90' }} />
            <span className="text-sm font-semibold tracking-tight">Add Entry</span>
          </button>
        )}

        {isLockedSubmitted && (
          <button
            onClick={() => setShowRetractModal(true)}
            className="w-full mt-3 py-4 px-6 rounded-xl flex items-center justify-center gap-2 border transition-all active:scale-[0.98]"
            style={{ background: '#ffffff', borderColor: '#475569', color: '#000000', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}
          >
            <span className="text-sm font-semibold tracking-tight">Retract Timesheet</span>
          </button>
        )}

        {!isReadOnlyWeek && (
          <button onClick={handleSubmit}
            className="w-full mt-3 py-4 px-6 rounded-xl font-semibold flex items-center justify-center gap-3 transition-all duration-200 text-white hover:shadow-xl hover:scale-[1.01] active:scale-[0.99]"
            style={{ background: '#1b3950', boxShadow: '0 4px 14px rgba(27,57,80,0.35)' }}>
            {isEditingSubmittedWeek ? 'Review & Re-submit' : 'Review & Submit'}
          </button>
        )}

      </div>

      {/* ── Day cards (real or demo scenario entries) ─────────────────── */}
      <div className="space-y-3">
        {displayWeekDays.map((day, index) => {
          const isToday    = day.dateString === todayDateString;
          const isInactive = !!(day as any).isInactive;
          const isAdding   = !isReadOnlyWeek && !isInactive && addingEntryForDay === day.dateString;
          const hasEntries = day.entries.length > 0;
          const absence    = day.absenceEntry;
          const isApprovedAbsence = !!absence;

          // Per-suggestion visibility
          const daySuggestions = DAILY_SUGGESTIONS[day.date.getDay()] || [];
          const visibleSuggestions = daySuggestions
            .map((tpl, i) => ({ tpl, originalIndex: i }))
            .filter(({ originalIndex: i }) =>
              !dismissedSuggestions.has(`${day.dateString}-${i}`) &&
              !acceptedSuggestions.has(`${day.dateString}-${i}`)
            );
          const showSuggested = !isInactive && !isReadOnlyWeek && !isAdding && !isApprovedAbsence && (!displayIsSubmitted || isEditingSubmittedWeek) && visibleSuggestions.length > 0;
          const showFallback  = !isInactive && !isReadOnlyWeek && !isAdding && !isApprovedAbsence && (!displayIsSubmitted || isEditingSubmittedWeek) && !hasEntries && visibleSuggestions.length === 0;

          // Carryover entries arriving into this day from the previous day
          const dayCarryovers = carryovers.get(day.dateString) || [];

          return (
            <div key={index} data-date={day.dateString}
              className="bg-white rounded-2xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow duration-200">
              <div className="p-4">
                {/* Day header */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${isToday ? 'ring-2 ring-offset-1 ring-[#00548B]/30' : ''}`}
                      style={{ background: isToday ? '#1b3950' : '#f1f5f9' }}
                    >
                      <p className="text-base" style={{ color: isToday ? '#ffffff' : '#000000' }}>{day.dayNumber}</p>
                    </div>
                    <div>
                      <p className="text-sm" style={{ color: '#000000' }}>{day.date.toLocaleDateString('en-GB', { weekday: 'long' })}, {day.date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}</p>
                      <p className="text-xs" style={{ color: isInactive ? '#94a3b8' : isApprovedAbsence ? '#64748b' : day.totalHours > 0 ? '#000000' : '#64748b' }}>
                        {isInactive
                          ? 'Not active in program'
                          : isApprovedAbsence
                            ? (absence!.absenceType ?? 'Approved absence')
                            : day.totalHours > 0
                              ? `${day.totalHours.toFixed(1)}h`
                              : dayCarryovers.length > 0 ? 'Overnight hours only' : 'No entries yet'}
                      </p>
                    </div>
                  </div>
                  {!isInactive && !isReadOnlyWeek && (!displayIsSubmitted || isEditingSubmittedWeek) && !isAdding && (!isApprovedAbsence || absence?.absenceType === 'Away Conference') && (
                    <button onClick={() => openAddForm(day.dateString)}
                      className="w-11 h-11 rounded-lg flex items-center justify-center transition-all"
                      style={{ color: '#2c84c1', background: 'rgba(44,132,193,0.08)' }}>
                      <Plus className="w-4 h-4" />
                    </button>
                  )}

                </div>

                {/* Inactive day message */}
                {isInactive && (
                  <div className="flex items-center gap-2.5 px-3 py-3 rounded-xl"
                    style={{ background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                    <Info className="w-4 h-4 shrink-0" style={{ color: '#94a3b8' }} />
                    <p className="text-sm" style={{ color: '#64748b' }}>
                      You were not active in this program on this day
                    </p>
                  </div>
                )}


                {/* Carryover from previous day's cross-midnight entry */}
                {dayCarryovers.length > 0 && (
                  <div className={`space-y-2 mb-2${isApprovedAbsence ? ' mt-2' : ''}`}>
                    {dayCarryovers.map(sourceEntry => {
                      const { part2 } = crossMidnightSplit(sourceEntry.checkInTime, sourceEntry.checkOutTime!);
                      const prevDay = displayWeekDays.find(d => d.dateString === sourceEntry.date);
                      const fromLabel = prevDay
                        ? prevDay.date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
                        : '';
                      const isCarryEditable = isInEditWindow && (isEditingSubmittedWeek || !displayIsSubmitted);
                      return (
                        <div key={`carry-${sourceEntry.id}`}
                          onClick={isCarryEditable && editingEntryId !== sourceEntry.id ? () => handleEditClick(sourceEntry) : undefined}
                          className={`p-3 rounded-2xl border ${(!isInEditWindow || (displayIsSubmitted && !isEditingSubmittedWeek)) ? 'border-[#e2e8f0]' : 'border-slate-200'} ${isCarryEditable ? 'cursor-pointer active:scale-[0.99] transition-transform' : ''}`}
                          style={{ background: '#f8fafc' }}>
                          {/* Row 1: assignment + hours + lock/actions */}
                          <div className="flex items-center justify-between mb-0.5">
                            <p className="text-sm font-medium truncate pr-2" style={{ color: '#000000' }}>{sourceEntry.assignment || sourceEntry.rotation}</p>
                            <div className="flex items-center gap-1 shrink-0">
                              <span className="text-sm font-semibold" style={{ color: '#000000' }}>{formatHours(part2)}</span>
                              {!isInEditWindow ? (
                                <svg width={10} height={14} viewBox="0 0 12 17" fill="none" style={{ opacity: 0.5 }}>
                                  <path d="M3 4V6H9V4C9 2.34375 7.65625 1 6 1C4.34375 1 3 2.34375 3 4ZM2 6V4C2 1.79063 3.79063 0 6 0C8.20937 0 10 1.79063 10 4V6C11.1031 6 12 6.89688 12 8V15C12 16.1031 11.1031 17 10 17H2C0.896875 17 0 16.1031 0 15V8C0 6.89688 0.896875 6 2 6ZM1 8V15C1 15.5531 1.44687 16 2 16H10C10.5531 16 11 15.5531 11 15V8C11 7.44687 10.5531 7 10 7H2C1.44687 7 1 7.44687 1 8Z" fill="#334041" />
                                </svg>
                              ) : isCarryEditable ? (
                                <>
                                  <button onClick={e => { e.stopPropagation(); handleEditClick(sourceEntry); }} className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-[#1b3950] hover:bg-slate-100 transition-all"><Pencil className="w-3.5 h-3.5" /></button>
                                  <button onClick={e => { e.stopPropagation(); handleDeleteEntry(sourceEntry.id); }} className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-50 transition-all"><Trash2 className="w-3.5 h-3.5" /></button>
                                </>
                              ) : null}
                            </div>
                          </div>
                          {/* Row 2: overnight origin label */}
                          <p className="truncate mb-1.5" style={{ fontSize: 13, color: '#64748b' }}>
                            Overnight · from {fromLabel}
                          </p>
                          {/* Row 3: shift type chip */}
                          {sourceEntry.shiftType && sourceEntry.shiftType !== 'Approved' && (
                            <div className="mb-1.5">
                              <span className="inline-block px-2.5 py-0.5 rounded-lg" style={{ fontSize: 13, background: '#eef0f3', color: '#4b5563', fontWeight: 500 }}>{sourceEntry.shiftType}</span>
                            </div>
                          )}
                          {/* Row 4: time */}
                          <div className="flex items-center gap-1.5">
                            <Clock className="w-3 h-3 text-slate-400 shrink-0" />
                            <span className="tabular-nums" style={{ fontSize: 13, color: '#000000' }}>12:00 AM → {fmt12(sourceEntry.checkOutTime!)}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* EditEntryForm portal for carryover entries */}
                {editingEntryId && dayCarryovers.some(e => e.id === editingEntryId) && (
                  <EditEntryForm entryId={editingEntryId} entryDate={dayCarryovers.find(e => e.id === editingEntryId)!.date} />
                )}

                {hasEntries && (
                  <div className={`space-y-2 mb-2${isApprovedAbsence || dayCarryovers.length > 0 ? ' mt-2' : ''}`}>
                    {day.entries.map(entry =>
                        <div key={entry.id}
                          onClick={isInEditWindow && isEditingSubmittedWeek && editingEntryId !== entry.id ? () => handleEditClick(entry) : undefined}
                          className={`p-3 rounded-2xl border relative ${!entry.checkOutTime ? 'bg-amber-50/60 border-amber-200' : (!isInEditWindow || (displayIsSubmitted && !isEditingSubmittedWeek)) ? 'border-[#e2e8f0]' : 'bg-slate-50 border-slate-200'} ${isInEditWindow && isEditingSubmittedWeek ? 'cursor-pointer active:scale-[0.99] transition-transform' : ''}`}
                          style={(!isInEditWindow || (displayIsSubmitted && !isEditingSubmittedWeek)) ? { background: '#f8fafc' } : {}}>
                          {/* Row 1: assignment + hours + lock/actions */}
                          <div className="flex items-center justify-between mb-1.5">
                            <p className="text-sm font-medium truncate pr-2" style={{ color: '#000000' }}>{entry.assignment || entry.rotation}</p>
                            <div className="flex items-center gap-1 shrink-0">
                              {entry.totalHours != null && (
                                <span className="text-sm font-semibold" style={{ color: '#000000' }}>
                                  {parseFloat((isOvernight(entry) && entry.checkInTime && entry.checkOutTime
                                    ? crossMidnightSplit(entry.checkInTime, entry.checkOutTime).part1
                                    : entry.totalHours).toFixed(1))}h
                                </span>
                              )}
                              {!isInEditWindow ? (
                                <svg width={10} height={14} viewBox="0 0 12 17" fill="none" style={{ opacity: 0.5 }}>
                                  <path d="M3 4V6H9V4C9 2.34375 7.65625 1 6 1C4.34375 1 3 2.34375 3 4ZM2 6V4C2 1.79063 3.79063 0 6 0C8.20937 0 10 1.79063 10 4V6C11.1031 6 12 6.89688 12 8V15C12 16.1031 11.1031 17 10 17H2C0.896875 17 0 16.1031 0 15V8C0 6.89688 0.896875 6 2 6ZM1 8V15C1 15.5531 1.44687 16 2 16H10C10.5531 16 11 15.5531 11 15V8C11 7.44687 10.5531 7 10 7H2C1.44687 7 1 7.44687 1 8Z" fill="#334041" />
                                </svg>
                              ) : isEditingSubmittedWeek || !displayIsSubmitted ? (
                                <>
                                  <button onClick={e => { e.stopPropagation(); handleEditClick(entry); }} className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-[#1b3950] hover:bg-slate-100 transition-all"><Pencil className="w-3.5 h-3.5" /></button>
                                  <button onClick={e => { e.stopPropagation(); handleDeleteEntry(entry.id); }} className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-50 transition-all"><Trash2 className="w-3.5 h-3.5" /></button>
                                </>
                              ) : null}
                            </div>
                          </div>
                          {/* Row 2: location */}
                          {entry.location && (
                            <div className="flex items-center gap-1 mb-1.5" style={{ fontSize: 13, color: '#64748b' }}>
                              <MapPin className="w-3 h-3 shrink-0" />
                              <span>{entry.location}</span>
                            </div>
                          )}
                          {/* Row 3: work hours type chip */}
                          {entry.shiftType && entry.shiftType !== 'Approved' && (
                            <div className="mb-1.5">
                              <span className="inline-block px-2.5 py-0.5 rounded-lg" style={{ fontSize: 13, background: '#eef0f3', color: '#4b5563', fontWeight: 500 }}>{entry.shiftType}</span>
                            </div>
                          )}
                          {/* Row 4: time */}
                          {renderEntryTimeRow(entry)}
                        </div>
                    )}
                  </div>
                )}

                {/* Add form */}
                {isAdding && (
                  <AddEntryForm title="Add Entry" onClose={() => setAddingEntryForDay(null)} />
                )}

                {/* Edit form — portal bottom sheet, same interaction as Add */}
                {editingEntryId && day.entries.some(e => e.id === editingEntryId) && (
                  <EditEntryForm entryId={editingEntryId} entryDate={day.dateString} />
                )}

                {/* Suggested entry cards (multiple per day supported) */}
                {showSuggested && (
                  <div className={`mt-1 ${visibleSuggestions.length > 1 ? 'space-y-2' : ''}`}>
                    {visibleSuggestions.map(({ tpl, originalIndex: i }) => (
                      <SuggestedCard
                        key={`${day.dateString}-${i}`}
                        date={day.date}
                        weekOf={selectedWeekMonday}
                        rotation={currentRotation}
                        isSubmitted={isSubmitted}
                        template={tpl}
                        suggestionIndex={i}
                        totalSuggestions={daySuggestions.length}
                        existingDayEntries={day.entries}
                        onAccept={entry => {
                          onAddEntry(entry);
                          setAcceptedSuggestions(prev => new Set([...prev, `${day.dateString}-${i}`]));
                          frameToast.success('Entry confirmed');
                        }}
                        onDismiss={() => setDismissedSuggestions(prev => new Set([...prev, `${day.dateString}-${i}`]))}
                      />
                    ))}
                  </div>
                )}

                {/* Fallback after all suggestions dismissed (or weekend with no suggestions) */}
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Submission notes (shown for submitted weeks with saved notes) ── */}
      {displayIsSubmitted && (() => {
        const ref = weekEntries[0];
        const note = ref?.submissionNote;
        const vNotes: { message: string; reason: string; comment: string }[] | undefined =
          ref?.violationNotes ?? activeScenario?.submissionNotes;
        if (!note && (!vNotes || vNotes.length === 0)) return null;
        return (
          <div className="rounded-2xl overflow-hidden bg-white" style={{ border: '1px solid #e2e8f0' }}>
            {/* Header */}
            <div className="flex items-center gap-2 px-4 pt-3.5 pb-3">
              <div className="w-5 h-5 rounded-md flex items-center justify-center shrink-0" style={{ background: '#f1f5f9' }}>
                <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
                  <path d="M1 1.75C1 1.336 1.336 1 1.75 1h8.5c.414 0 .75.336.75.75v8.978a.25.25 0 01-.388.208L6 8.22l-4.612 2.716A.25.25 0 011 10.728V1.75z" fill="#64748b"/>
                </svg>
              </div>
              <p className="text-sm font-semibold" style={{ color: '#0f172a' }}>Submission notes</p>
            </div>

            {/* Violation note items */}
            {vNotes && vNotes.length > 0 && (
              <div className="px-4 pb-1 space-y-2">
                {vNotes.map((vn, i) => (
                  <div key={i} className="rounded-xl px-3 py-2.5" style={{ background: '#f8fafc', border: '1px solid #f1f5f9' }}>
                    {/* Flag label */}
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
                        <path d="M2 1v10M2 2l7 1.5L2 5" stroke="#94a3b8" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                      <p className="text-xs" style={{ color: '#94a3b8' }}>{vn.message}</p>
                    </div>
                    {/* Reason chip */}
                    <span className="inline-block text-xs px-2 py-0.5 rounded-full mb-1.5 font-medium" style={{ background: '#e0f2fe', color: '#0369a1' }}>
                      {vn.reason}
                    </span>
                    {/* Comment */}
                    {vn.comment && (
                      <p className="text-sm leading-snug" style={{ color: '#334155' }}>{vn.comment}</p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* General note */}
            {note && (
              <div className={`px-4 py-3 ${vNotes && vNotes.length > 0 ? 'border-t border-slate-100 mt-1' : ''}`}>
                <p className="text-xs mb-1" style={{ color: '#94a3b8' }}>Note to program</p>
                <p className="text-sm leading-snug" style={{ color: '#334155' }}>{note}</p>
              </div>
            )}
            <div className="h-3" />
          </div>
        );
      })()}

      {/* ACGME compliance drawer — list + week drill-down */}
      {showComplianceDrawer && createPortal(
        <div
          className="absolute inset-0 z-[200] flex items-end justify-center"
          style={{ background: 'rgba(15,23,42,0.55)', backdropFilter: 'blur(2px)' }}
          onClick={e => { if (e.target === e.currentTarget) { setShowComplianceDrawer(false); setDrawerWeekIdx(null); } }}
        >
          <div className="w-full bg-white rounded-t-2xl shadow-2xl flex flex-col" style={{ maxHeight: 'calc(100% - 64px)' }}>
            {/* Drag handle */}
            <div className="flex justify-center pt-3 pb-1 shrink-0">
              <div className="w-10 h-1 rounded-full bg-slate-200" />
            </div>

            {/* ── LIST VIEW header ── */}
            {drawerWeekIdx === null && (
              <div className="px-5 pt-2 pb-3 shrink-0 border-b border-slate-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-base" style={{ color: '#000000' }}>Timesheet breakdown</p>
                    <p className="text-xs mt-0.5" style={{ color: '#000000' }}>{(() => {
                      const start = new Date(drawerRawWeeks[0].weekOf);
                      const end = new Date(drawerRawWeeks[3].weekOf); end.setDate(end.getDate() + 6);
                      const fmt = (d: Date) => `${String(d.getDate()).padStart(2, '0')} ${d.toLocaleDateString('en-US', { month: 'short' })}, ${d.getFullYear()}`;
                      return `${fmt(start)} – ${fmt(end)}`;
                    })()}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => { setShowComplianceDrawer(false); setDrawerWeekIdx(null); }} className="w-11 h-11 rounded-full bg-slate-100 flex items-center justify-center hover:bg-slate-200 transition-colors">
                      <X className="w-4 h-4" style={{ color: '#000000' }} />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ── DETAIL VIEW header ── */}
            {drawerWeekIdx !== null && (() => {
              const w = drawerRotation4Weeks[drawerWeekIdx];
              return (
                <div className="px-5 pt-2 pb-3 shrink-0 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <button onClick={() => setDrawerWeekIdx(null)} className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center hover:bg-slate-200 transition-colors shrink-0">
                      <ChevronLeft className="w-4 h-4" style={{ color: '#000000' }} />
                    </button>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-base" style={{ color: '#000000' }}>Week {drawerWeekIdx + 1} Compliance</p>
                        {w.isSubmitted
                          ? <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: '#dcfce7', color: '#475569' }}>Submitted</span>
                          : <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: '#f1f5f9', color: '#475569' }}>Unsubmitted</span>
                        }
                      </div>
                      <p className="text-xs mt-0.5" style={{ color: '#000000' }}>{w.weekLabel}</p>
                    </div>
                    <button onClick={() => { setShowComplianceDrawer(false); setDrawerWeekIdx(null); }} className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center hover:bg-slate-200 transition-colors shrink-0">
                      <X className="w-4 h-4" style={{ color: '#000000' }} />
                    </button>
                  </div>
                </div>
              );
            })()}

            {/* ── LIST VIEW body ── */}
            {drawerWeekIdx === null && (
              <div className="flex-1 overflow-y-auto">

                {/* ── Weekly hours history ─────────────────────────────── */}
                <div className="px-5 pt-3 pb-4 space-y-2">
                {drawerRotation4Weeks.map((week, idx) => {
                  const curr = week.weekOf === drawerAnchorMonday;
                  const sc = week.scenarioOffset !== undefined ? PAST_SCENARIOS[week.scenarioOffset] : undefined;

                  // Build specific violation bullets for this week
                  const violationBullets: { icon: 'circle' | 'triangle' | 'potential'; text: string }[] = [];
                  const hasLongShift = sc?.perDayOverrides && Object.values(sc.perDayOverrides).some(d => d.totalHours > 24);
                  if (hasLongShift || sc?.hasBreakViolation) {
                    violationBullets.push({ icon: 'circle', text: 'Missed 14h break after 24h call' });
                  }
                  if (sc?.violationNote) {
                    violationBullets.push({ icon: 'circle', text: sc.violationNote });
                  }
                  if (sc && sc.pattern.filter(Boolean).length >= 7) {
                    violationBullets.push({ icon: 'circle', text: 'No day off in 7-day period' });
                  }
                  if (week.totalHours > 80) {
                    violationBullets.push({ icon: 'potential', text: 'Over 80h weekly limit' });
                  }
                  const hasBullets = violationBullets.length > 0;
                  const isPotential = !week.hasViolation && week.hasPotentialViolation;

                  const cardBg = curr ? 'rgba(0,84,139,0.04)' : '#f8fafc';
                  const cardBorder = curr ? '1px solid rgba(0,84,139,0.15)' : '1px solid #f1f5f9';

                  return (
                    <button
                      key={idx}
                      onClick={() => {
                        setShowComplianceDrawer(false);
                        setDrawerWeekIdx(null);
                        setActiveTab('log-hours');
                        handleSelectWeek(week.weekOf);
                      }}
                      className="w-full text-left rounded-xl p-3.5 transition-all active:scale-[0.98] hover:shadow-sm"
                      style={{ background: cardBg, border: cardBorder }}
                    >
                      {/* Row 1: week label + badge + hours + arrow */}
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm" style={{ color: '#000000' }}>Week {idx + 1}</span>
                          {week.isSubmitted ? (
                            <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: '#dcfce7', color: '#475569' }}>Submitted</span>
                          ) : week.totalHours > 0 ? (
                            <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: '#f1f5f9', color: '#475569' }}>Unsubmitted</span>
                          ) : null}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm" style={{ color: '#000000' }}>{week.totalHours.toFixed(1)}h</span>
                          <ChevronRight className="w-4 h-4" style={{ color: '#94a3b8' }} />
                        </div>
                      </div>
                      {/* Row 2: date range */}
                      <p className="mb-2" style={{ fontSize: 13, color: '#475569' }}>{week.weekLabel}</p>
                      {/* Row 3+: violation bullets or status */}
                      {!week.isSubmitted ? (
                        <span style={{ fontSize: 13, color: '#6b7280' }}>Rules will be checked after submission</span>
                      ) : hasBullets ? (
                        <div className="space-y-1">
                          {violationBullets.map((b, bi) => (
                            <div key={bi} className="flex items-center gap-1.5">
                              {b.icon === 'circle'
                                ? <AlertCircle className="w-3.5 h-3.5 shrink-0" style={{ color: '#dc2626' }} />
                                : b.icon === 'potential'
                                ? <HelpCircle className="w-3.5 h-3.5 shrink-0" style={{ color: '#d97706' }} />
                                : <AlertTriangle className="w-3.5 h-3.5 shrink-0" style={{ color: '#dc2626' }} />
                              }
                              <span style={{ fontSize: 13, color: '#000000' }}>{b.text}</span>
                            </div>
                          ))}
                        </div>
                      ) : isPotential ? (
                        <div className="flex items-center gap-1.5">
                          <HelpCircle className="w-3.5 h-3.5 shrink-0" style={{ color: '#d97706' }} />
                          <span style={{ fontSize: 13, color: '#000000' }}>Over 80h weekly limit</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <CheckCircle className="w-3.5 h-3.5 shrink-0" style={{ color: '#16a34a' }} />
                          <span style={{ fontSize: 13, color: '#000000' }}>All rules met</span>
                        </div>
                      )}
                    </button>
                  );
                })}
                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <div className="rounded-xl p-3" style={{ background: '#f8fafc', border: '1px solid #f1f5f9' }}>
                    <p className="text-xs uppercase tracking-wider mb-0.5" style={{ color: '#000000' }}>Average/Week</p>
                    <p className="text-sm" style={{ color: '#000000' }}>{drawerAvg4.toFixed(1)} <span className="text-xs" style={{ color: '#475569' }}>h</span></p>
                  </div>
                  <div className="rounded-xl p-3" style={{ background: '#f8fafc', border: '1px solid #f1f5f9' }}>
                    <p className="text-xs uppercase tracking-wider mb-0.5" style={{ color: '#000000' }}>Days Off</p>
                    <p className="text-sm" style={{ color: '#000000' }}>{drawerRawWeeks.reduce((s, w) => {
                      const sc = w.scenarioOffset !== undefined ? PAST_SCENARIOS[w.scenarioOffset] : CURRENT_PERIOD_SCENARIO;
                      const daysOff = sc ? sc.pattern.filter(v => !v).length : (7 - w.effectiveDays);
                      return s + daysOff;
                    }, 0)} <span className="text-xs" style={{ color: '#475569' }}>days</span></p>
                  </div>
                </div>
                </div>
              </div>
            )}

            {/* ── DETAIL VIEW body — 5 compliance rules for selected week ── */}
            {drawerWeekIdx !== null && (() => {
              const w = drawerRotation4Weeks[drawerWeekIdx];
              const realEntries = workEntries.filter(e => e.weekOf === w.weekOf && !e.isDayOff);
              const sc = w.scenarioOffset !== undefined ? PAST_SCENARIOS[w.scenarioOffset] : CURRENT_PERIOD_SCENARIO;
              // Fall back to scenario entries when no real data for past weeks
              const wEntries = realEntries.length > 0
                ? realEntries
                : (sc ? generateScenarioEntries(w.weekOf, sc) : []);
              const rawWTotalHours = wEntries.reduce((s, e) => s + (e.totalHours || 0), 0);
              const wTotalHours = sc?.weeklyHoursOverride ?? rawWTotalHours;
              const wWorkedDays = new Set(wEntries.map(e => e.date)).size;
              const wMaxShift   = wEntries.reduce((max, e) => Math.max(max, e.totalHours || 0), 0);
              const wSorted     = [...wEntries].filter(e => e.checkInTime && e.checkOutTime)
                .sort((a, b) => (a.date + a.checkInTime! < b.date + b.checkInTime! ? -1 : 1));

              const r1: CompRule = (() => {
                if (drawerAvg4 > 80) return { label: 'Max 80h/week avg', status: 'fail', detail: `${wTotalHours.toFixed(1)}h worked this week` };
                if (wTotalHours > 80) return { label: 'Max 80h/week avg', status: 'warn', detail: `${wTotalHours.toFixed(1)}h worked this week` };
                return { label: 'Max 80h/week avg', status: 'pass', detail: `${wTotalHours.toFixed(1)}h worked this week` };
              })();

              const r2: CompRule = wWorkedDays >= 7
                ? { label: '1 day off in 7', status: 'fail', detail: '0 days off recorded' }
                : { label: '1 day off in 7', status: 'pass', detail: `${7 - wWorkedDays} day${7 - wWorkedDays !== 1 ? 's' : ''} off recorded` };

              const r3: CompRule = (() => {
                if (wMaxShift > 24) return { label: 'Max 24h continuous duty', status: 'fail', detail: `${wMaxShift.toFixed(1)}h longest shift` };
                return { label: 'Max 24h continuous duty', status: 'pass', detail: wMaxShift > 0 ? `${wMaxShift.toFixed(1)}h longest shift` : 'No shifts added' };
              })();

              const r4: CompRule = (() => {
                const longShifts = wSorted.filter(e => (e.totalHours || 0) >= 16);
                if (longShifts.length === 0) return { label: '14h break after 24h call', status: 'pass', detail: 'No 24h calls' };
                let shortest = Infinity;
                for (const ls of longShifts) {
                  const idx2 = wSorted.findIndex(e => e.id === ls.id);
                  const next = wSorted[idx2 + 1];
                  if (!next) continue;
                  const [ph, pm] = ls.checkOutTime!.split(':').map(Number);
                  const [ch, cm] = next.checkInTime!.split(':').map(Number);
                  const gap = ((ch * 60 + cm) - (ph * 60 + pm) + 24 * 60) % (24 * 60) / 60;
                  shortest = Math.min(shortest, gap);
                }
                if (shortest === Infinity) return { label: '14h break after 24h call', status: 'pass', detail: 'No 24h calls' };
                if (shortest < 14) return { label: '14h break after 24h call', status: 'fail', detail: `${shortest.toFixed(1)}h shortest break` };
                return { label: '14h break after 24h call', status: 'pass', detail: `${shortest.toFixed(1)}h shortest break` };
              })();

              const r5: CompRule = (() => {
                if (wSorted.length < 2) return { label: '8h break after work period', status: 'pass', detail: 'No consecutive shifts' };
                let minBreak = Infinity;
                for (let i = 0; i < wSorted.length - 1; i++) {
                  const a = wSorted[i], b = wSorted[i + 1];
                  if (!a.checkOutTime || !b.checkInTime) continue;
                  const [ph, pm] = a.checkOutTime.split(':').map(Number);
                  const [ch, cm] = b.checkInTime.split(':').map(Number);
                  const gap = ((ch * 60 + cm) - (ph * 60 + pm) + 24 * 60) % (24 * 60) / 60;
                  minBreak = Math.min(minBreak, gap);
                }
                if (minBreak < 8) return { label: '8h break after work period', status: 'fail', detail: `${minBreak.toFixed(1)}h shortest break` };
                return { label: '8h break after work period', status: 'pass', detail: minBreak < Infinity ? `${minBreak.toFixed(1)}h shortest break` : 'No consecutive shifts' };
              })();

              const wRules: CompRule[] = [r1, r2, r3, r4, r5];
              const targetOffset = Math.round(
                (new Date(w.weekOf).getTime() - new Date(getMondayOfWeek(new Date())).getTime()) /
                (7 * 24 * 60 * 60 * 1000)
              );
              const navigateToWeek = () => {
                setShowComplianceDrawer(false);
                setDetailWeekOffset(targetOffset);
                setWindowAnchorOffset(targetOffset);
                setDetailPeriodOverride(null);
                setDetailPartialDayCount(7);
              };
              return (
                <div className="flex-1 overflow-y-auto px-5 py-4">
                  {!w.isSubmitted ? (
                    <div className="flex items-center gap-2 py-3">
                      <span className="text-sm" style={{ color: '#6b7280' }}>Rules will be checked after submission</span>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {wRules.map((rule, i) => {
                        const isPass = rule.status === 'pass';
                        const isWarn = rule.status === 'warn';
                        const isFail = rule.status === 'fail';
                        return (
                          <div key={i} className={`flex items-start gap-3 px-3 py-3 rounded-lg ${isFail ? 'bg-red-50' : isWarn ? 'bg-amber-50' : ''}`}>
                            <div className="shrink-0 mt-0.5">
                              {isPass && <IconCheck size={16} />}
                              {isWarn && <IconQuestion size={16} />}
                              {isFail && <IconAlert size={16} />}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm leading-snug" style={{ color: '#000000' }}>{rule.label}</p>
                              {(isFail || isWarn) && (
                                <p className="text-sm mt-0.5" style={{ color: '#475569' }}>{rule.detail}</p>
                              )}
                              {(isFail || isWarn) && (
                                <button
                                  onClick={navigateToWeek}
                                  className="flex items-center gap-1 mt-1 text-xs py-2 -mb-1"
                                  style={{ color: '#275a90' }}
                                >
                                  View submission details <ChevronRight className="w-3 h-3" />
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        </div>,
        document.getElementById('mobile-frame-container') ?? document.body
      )}



      {/* ── Submit button ────────────────────────────────────────────────── */}
      {(() => {
          const daysWorked = new Set(weekEntries.map(e => e.date)).size;
          const daysOff = 7 - daysWorked;
          const maxShift = weekEntries.length ? Math.max(...weekEntries.map(e => e.totalHours ?? 0)) : 0;
          const sorted = [...weekEntries].filter(e => e.checkOutTime).sort((a, b) => a.checkInTime.localeCompare(b.checkInTime));
          const minBreak = sorted.length > 1 ? sorted.slice(1).reduce((min, e, i) => {
            const gap = calculateTotalHours(sorted[i].checkOutTime!, e.checkInTime);
            return gap > 0 ? Math.min(min, gap) : min;
          }, Infinity) : Infinity;

          const has24hShift = maxShift > 24;
          const rules: { label: string; detail: string; status: 'pass' | 'warn' | 'fail' }[] = [
            { label: 'Max 80h/week avg', detail: `${average4WeekHours.toFixed(1)}h avg`, status: (average4WeekHours > 80 ? 'fail' : effectiveWeekHours > 80 ? 'warn' : 'pass') as 'pass' | 'warn' | 'fail' },
            (() => {
              if (daysOff < 1) return { label: '1 day off in 7', detail: '0 days off recorded', status: 'warn' as const };
              return { label: '1 day off in 7', detail: `${daysOff.toFixed(1)} days off recorded`, status: 'pass' as const };
            })(),
            (() => {
              if (maxShift > 24) return { label: 'Max 24h continuous duty', detail: `${maxShift.toFixed(1)}h longest shift`, status: 'fail' as const };
              if (maxShift > 20) return { label: 'Max 24h continuous duty', detail: `${maxShift.toFixed(1)}h longest shift`, status: 'warn' as const };
              return { label: 'Max 24h continuous duty', detail: maxShift > 0 ? `${maxShift.toFixed(1)}h longest shift` : 'No shifts added yet', status: 'pass' as const };
            })(),
            { label: '14h break after 24h call', detail: has24hShift ? `${maxShift.toFixed(1)}h shift logged` : 'No 24h calls', status: 'pass' as const },
            (() => {
              if (minBreak < Infinity && minBreak < 8) return { label: '8h break after work period', detail: `${minBreak.toFixed(1)}h shortest break`, status: 'fail' as const };
              return { label: '8h break after work period', detail: minBreak < Infinity ? `${minBreak.toFixed(1)}h shortest break` : 'No consecutive shifts', status: 'pass' as const };
            })(),
          ];

          const weekRangeLabel = formatWeekRange(selectedWeekMonday, detailPeriodStartDayIndex);

          return (
            <div className="mb-3 rounded-xl border border-slate-200 overflow-hidden bg-white">
              <div className="flex items-baseline justify-between px-3 pt-2.5 pb-1.5">
                <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#6b7280' }}>Compliance Check</p>
                <p className="text-xs" style={{ color: '#9ca3af' }}>{weekRangeLabel}</p>
              </div>
              <div className="divide-y divide-slate-100">
                {rules.map((rule, i) => {
                  const isFail = rule.status === 'fail';
                  const isWarn = rule.status === 'warn';
                  return (
                    <div key={i} className="flex items-start gap-3 px-3 py-3"
                      style={{ background: isFail ? '#fef2f2' : isWarn ? '#fffbeb' : 'transparent' }}>
                      <div className="shrink-0 mt-0.5">
                        {rule.status === 'pass' && <IconCheck size={16} />}
                        {rule.status === 'warn' && <IconQuestion size={16} />}
                        {rule.status === 'fail' && <IconAlert size={16} />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm" style={{ color: '#111827' }}>{rule.label}</p>
                        {(isFail || isWarn) && (
                          <p className="text-sm mt-0.5" style={{ color: '#6b7280' }}>{rule.detail}</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}

        {!isReadOnlyWeek && (
          <div className={isMobileView ? 'pb-4' : 'sticky bottom-4 z-20 pb-4 pointer-events-none'}>
            <button onClick={handleSubmit}
              className={`w-full py-4 px-6 rounded-xl font-semibold flex items-center justify-center gap-3 transition-all duration-200 text-white hover:shadow-xl hover:scale-[1.01] active:scale-[0.99] ${isMobileView ? '' : 'pointer-events-auto'}`}
              style={{ background: '#1b3950', boxShadow: isMobileView ? '0 4px 14px rgba(27,57,80,0.35)' : '0 8px 24px rgba(27,57,80,0.45)' }}>
              {isEditingSubmittedWeek ? 'Review & Re-submit' : 'Review & Submit'}
            </button>
          </div>
        )}

      {/* ── Retract timesheet confirmation modal ────────────────────────── */}
      {showRetractModal && createPortal(
        <div className={`absolute inset-0 z-[210] bg-slate-900/50 backdrop-blur-sm flex ${isMobileView ? 'items-end justify-center' : 'items-center justify-center p-6'}`}
          onClick={() => setShowRetractModal(false)}>
          <div onClick={e => e.stopPropagation()}
            className={`bg-white shadow-2xl w-full overflow-hidden ${isMobileView ? 'rounded-t-2xl' : 'max-w-sm rounded-2xl'}`}>
            {/* Header band */}
            <div className="px-5 py-3.5 border-b flex items-center justify-between gap-3" style={{ background: '#eef4fb', borderColor: '#dbe6f4' }}>
              <h3 className="font-semibold text-lg" style={{ color: '#1b3950' }}>Retract Timesheet?</h3>
              <button onClick={() => setShowRetractModal(false)} aria-label="Close"
                className="w-9 h-9 -mr-1.5 rounded-full flex items-center justify-center shrink-0 transition-colors hover:bg-white/60"
                style={{ color: '#1b3950' }}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="px-5 pt-4 pb-5">
              <p className="text-sm leading-snug" style={{ color: '#475569' }}>
                Retracting this timesheet will return it to an Unsubmitted status and make it editable again. Your existing entries will remain unchanged.
              </p>
              <div className="flex items-center gap-2.5 mt-3 rounded-lg px-3 py-2.5 border" style={{ background: '#eef4fb', borderColor: '#dbe6f4' }}>
                <div className="w-6 h-6 rounded-full flex items-center justify-center shrink-0" style={{ background: '#2563a8' }}>
                  <Info className="w-3.5 h-3.5" style={{ color: '#ffffff' }} />
                </div>
                <p className="text-sm leading-snug" style={{ color: '#1b3950' }}>
                  After making changes, you must review and resubmit the timesheet.
                </p>
              </div>
              <div className="mt-5">
                <button onClick={() => { setIsEditingSubmittedWeek(true); setShowRetractModal(false); setShowRetractBanner(true); }}
                  className="w-full py-4 px-6 rounded-xl font-semibold text-sm text-white transition-all active:scale-[0.98] hover:shadow-lg"
                  style={{ background: '#1b3950' }}>
                  Retract Timesheet
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.getElementById('mobile-frame-container') ?? document.body
      )}

      {/* ── Submit confirmation modal ──────────────────────────────────── */}
      {showNotesModal && createPortal(
        <div className={`absolute inset-0 z-[200] bg-slate-900/50 backdrop-blur-sm flex ${isMobileView ? 'items-end justify-center' : 'items-center justify-center p-6'}`}>
          <div className={`bg-white shadow-2xl w-full flex flex-col ${isMobileView ? 'rounded-t-2xl' : 'max-w-lg rounded-2xl max-h-[90vh]'}`} style={isMobileView ? { maxHeight: 'calc(100% - 64px)' } : {}}>

            {/* ── Scrollable body (header scrolls too) ─────────────────── */}
            <div className="flex-1 overflow-y-auto px-5 pt-5 pb-4 space-y-4">
              {/* Header row */}
              <div className="flex items-center justify-between mb-0">
                <div>
                  <h3 className="font-semibold" style={{ color: '#000000' }}>Review & Submit</h3>
                  <p className="text-sm mt-0.5" style={{ color: '#000000' }}>{formatWeekRange(selectedWeekMonday, detailWeekOffset >= CURRENT_PERIOD_MON_OFFSET ? CURRENT_PERIOD_START : (PAST_SCENARIOS[detailWeekOffset]?.periodStartDayIndex ?? 0))}</p>
                </div>
                <button onClick={closeModal}
                  className="w-11 h-11 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Hours summary pill */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-wide" style={{ color: '#000000' }}>Total hours</p>
                  <p className="font-semibold text-lg" style={{ color: '#000000' }}>{totalWeekHours.toFixed(1)} <span className="text-sm font-normal" style={{ color: '#000000' }}>h</span></p>
                </div>
                <div className="text-right">
                  <p className="text-xs uppercase tracking-wide" style={{ color: '#000000' }}>Entries</p>
                  <p className="font-semibold text-lg" style={{ color: '#000000' }}>{entriesLogged}<span className="text-sm font-normal" style={{ color: '#000000' }}> added</span></p>
                </div>
              </div>

              {/* ── Condensed per-day summary ────────────────────────── */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#000000' }}>{formatWeekRange(selectedWeekMonday, detailWeekOffset >= CURRENT_PERIOD_MON_OFFSET ? CURRENT_PERIOD_START : (PAST_SCENARIOS[detailWeekOffset]?.periodStartDayIndex ?? 0))}</p>
                  <button
                    onClick={closeModal}
                    className="flex items-center gap-1 px-3 min-h-[44px] rounded-lg text-xs border border-slate-200 bg-white hover:bg-slate-50 transition-colors"
                    style={{ color: '#000000' }}
                  >
                    <Pencil className="w-2.5 h-2.5" /> Edit
                  </button>
                </div>
                <div className="rounded-xl border border-slate-200 overflow-hidden divide-y divide-slate-100">
                  {weekDays.flatMap((day, dayIdx) => {
                    const dayLabel = `${day.date.toLocaleDateString('en-US', { weekday: 'short' })} ${day.date.getDate()}`;
                    const prevDay = dayIdx > 0 ? weekDays[dayIdx - 1] : null;
                    const continuationEntries = prevDay
                      ? prevDay.entries.filter(e => isOvernight(e))
                      : [];
                    const continuationRows = continuationEntries.map(entry => (
                      <div key={`cont-modal-${entry.id}`} className="px-3 py-2.5 flex items-center gap-2 bg-white">
                        <div className="shrink-0 w-12">
                          <p className="text-sm font-medium" style={{ color: '#000000' }}>{dayLabel}</p>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm font-medium truncate" style={{ color: '#000000' }}>{entry.assignment || entry.rotation}</p>
                            {entry.checkInTime && entry.checkOutTime && (
                              <p className="text-sm font-semibold shrink-0" style={{ color: '#000000' }}>
                                {parseFloat(crossMidnightSplit(entry.checkInTime, entry.checkOutTime).part2.toFixed(1))}<span className="text-xs font-normal">h</span>
                              </p>
                            )}
                          </div>
                          <p className="text-sm tabular-nums mt-0.5" style={{ color: '#374151' }}>12:00 AM – {fmt12(entry.checkOutTime!)}</p>
                        </div>
                      </div>
                    ));

                    if (day.entries.length === 0) {
                      return [...continuationRows, (
                        <div key={day.dateString} className="px-3 py-2.5 flex items-center gap-2 bg-slate-50">
                          <div className="shrink-0 w-12">
                            <p className="text-sm font-medium" style={{ color: '#000000' }}>{dayLabel}</p>
                          </div>
                          <p className="text-sm italic flex-1" style={{ color: '#000000' }}>No entry</p>
                          <p className="text-sm" style={{ color: '#000000' }}>—</p>
                        </div>
                      )];
                    }
                    return [...continuationRows, ...day.entries.map((entry, idx) => (
                      <div key={entry.id} className="px-3 py-2.5 flex items-center gap-2 bg-white">
                        {/* Day label — only on first entry of the day */}
                        <div className="shrink-0 w-12">
                          {idx === 0 ? (
                            <p className="text-sm font-medium" style={{ color: '#000000' }}>{dayLabel}</p>
                          ) : (
                            <div className="w-full flex justify-center">
                              <div style={{ width: 1, height: 12, background: '#e2e8f0' }} />
                            </div>
                          )}
                        </div>
                        {/* Assignment + time + site */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm font-medium truncate" style={{ color: '#000000' }}>
                              {entry.assignment || entry.rotation}
                            </p>
                            <p className="text-sm font-semibold shrink-0" style={{ color: '#000000' }}>
                              {parseFloat((isOvernight(entry) && entry.checkInTime && entry.checkOutTime
                                ? crossMidnightSplit(entry.checkInTime, entry.checkOutTime).part1
                                : entry.totalHours ?? 0).toFixed(1))}<span className="text-xs font-normal">h</span>
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                            <p className="text-sm tabular-nums" style={{ color: '#374151' }}>
                              {fmt12(entry.checkInTime)}{isOvernight(entry) ? ' – 12:00 AM' : entry.checkOutTime ? ` – ${fmt12(entry.checkOutTime)}` : ' – ?'}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                            {entry.location && (
                              <span className="text-xs px-1.5 py-0.5 rounded-md" style={{ background: '#f1f5f9', color: '#475569' }}>
                                {entry.location}
                              </span>
                            )}
                            <span className="text-xs px-1.5 py-0.5 rounded-md" style={{ background: '#f1f5f9', color: '#475569' }}>
                              {entry.shiftType || 'Standard'}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))];
                  })}
                </div>
              </div>

              {/* ── Overnight note ──────────────────────────────────── */}
              {weekEntries.some(e => isOvernight(e)) && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                  <div className="flex items-center gap-2 mb-1.5">
                    <Sunrise className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <p className="text-sm font-semibold" style={{ color: '#000000' }}>Includes overnight shifts</p>
                  </div>
                  <p className="text-sm" style={{ color: '#000000' }}>
                    {weekEntries.filter(e => isOvernight(e)).length} shift(s) span midnight and are split across two days.
                  </p>
                </div>
              )}

              {/* ── ACGME compliance summary ─────────────────────────── */}
              <div>

                <div className="rounded-xl border border-slate-200 overflow-hidden divide-y divide-slate-100">
                  {compRules.map((rule, i) => {
                    const isFail = rule.status === 'fail';
                    const isWarn = rule.status === 'warn';
                    const isPass = rule.status === 'pass';
                    return (
                      <div key={i} className={`flex items-center gap-3 px-3 py-2.5 ${isFail ? 'bg-red-50' : isWarn ? 'bg-amber-50' : 'bg-white'}`}>
                        <div className="shrink-0">
                          {isPass && <IconCheck size={16} />}
                          {isWarn && <IconQuestion size={16} />}
                          {isFail && <IconAlert size={16} />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm" style={{ color: '#000000' }}>{rule.label}</p>
                          {!isPass && <p className="text-sm mt-0.5" style={{ color: '#000000' }}>{rule.detail}</p>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* ── Per-violation response fields ── */}
              {violations.length > 0 ? (
                <div className="space-y-3">
                  {/* Section label */}
                  <p className="text-sm font-semibold" style={{ color: '#000000' }}>Response required</p>

                  {/* Apply to all toggle — shown once when there are multiple violations */}
                  {violations.length > 1 && (
                    <div
                      className="flex items-center justify-between rounded-lg px-3 cursor-pointer select-none"
                      style={{ minHeight: 48, background: applyAllActive ? '#f0f7ff' : '#f8fafc' }}
                      onClick={() => {
                        const next = !applyAllActive;
                        setApplyAllActive(next);
                        if (next) {
                          const first = violations.map((_, j) => violationResponses[j]).find(r => r?.reason || r?.comment?.trim());
                          if (first) {
                            setViolationResponses(prev => {
                              const updated = { ...prev };
                              violations.forEach((_, j) => { updated[j] = { ...first }; });
                              return updated;
                            });
                          }
                        }
                      }}
                    >
                      <span className="text-sm" style={{ color: applyAllActive ? '#275a90' : '#374151' }}>
                        Apply to all {violations.length} violations
                      </span>
                      <div className="relative rounded-full shrink-0 transition-colors" style={{ width: 36, height: 20, background: applyAllActive ? '#275a90' : '#dfe2e2' }}>
                        <div className="absolute top-0.5 rounded-full transition-all" style={{ width: 16, height: 16, background: applyAllActive ? '#ffffff' : '#869597', left: applyAllActive ? 18 : 2 }} />
                      </div>
                    </div>
                  )}

                  {violations.map((v, i) => {
                    const resp = violationResponses[i] ?? { reason: '', comment: '' };
                    const setField = (field: 'reason' | 'comment', value: string) => {
                      if (applyAllActive) {
                        setViolationResponses(prev => {
                          const updated = { ...prev };
                          violations.forEach((_, j) => { updated[j] = { ...(prev[j] ?? { reason: '', comment: '' }), [field]: value }; });
                          return updated;
                        });
                      } else {
                        setViolationResponses(prev => ({ ...prev, [i]: { ...(prev[i] ?? { reason: '', comment: '' }), [field]: value } }));
                      }
                    };
                    const borderColor = v.severity === 'high' ? '#fecaca' : '#fde68a';
                    const headerBg    = v.severity === 'high' ? '#fef2f2'  : '#fffbeb';
                    const iconEl      = v.severity === 'high'
                      ? <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: '#dc2626' }} />
                      : <HelpCircle  className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: '#d97706' }} />;
                    return (
                      <div key={i} className="rounded-xl overflow-hidden" style={{ border: `1px solid ${borderColor}` }}>
                        {/* Violation header */}
                        <div className="flex items-start gap-2.5 px-4 py-3" style={{ background: headerBg }}>
                          {iconEl}
                          <p className="text-sm flex-1" style={{ color: '#111827' }}>{v.message}</p>
                          <span className="text-xs font-medium shrink-0 mt-0.5" style={{ color: '#6b7280' }}>
                            {i + 1}/{violations.length}
                          </span>
                        </div>
                        {/* Response fields */}
                        <div className="px-4 py-3 bg-white space-y-2.5">
                          <div>
                            <label className="block text-sm font-medium mb-1.5" style={{ color: '#000000' }}>
                              Reason <span style={{ color: '#dc2626' }}>*</span>
                            </label>
                            <div className="relative">
                              <select
                                value={resp.reason}
                                onChange={e => setField('reason', e.target.value)}
                                className="w-full appearance-none px-3 py-2.5 pr-8 border rounded-xl text-sm bg-white focus:outline-none focus:ring-1 focus:ring-slate-300/50 border-slate-200"
                                style={{ color: resp.reason ? '#000000' : '#475569' }}
                              >
                                <option value="" disabled>(Select a reason)</option>
                                {VIOLATION_REASONS.map(r => (
                                  <option key={r} value={r}>{r}</option>
                                ))}
                              </select>
                              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                            </div>
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-1.5" style={{ color: '#000000' }}>
                              Brief explanation <span style={{ color: '#dc2626' }}>*</span>
                            </label>
                            <textarea
                              value={resp.comment}
                              onChange={e => setField('comment', e.target.value)}
                              placeholder=""
                              rows={2}
                              className="w-full p-3 border border-slate-200 rounded-xl text-sm bg-slate-50/60 focus:outline-none focus:ring-1 focus:ring-slate-300/50 resize-none placeholder:text-slate-500"
                              style={{ color: '#000000' }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : null}

              {/* ─�� Optional note to coordinator ────────────────���────── */}
              <div className="rounded-xl border border-slate-200 overflow-hidden">
                <button
                  onClick={() => setShowNoteInput(v => !v)}
                  className="flex items-center gap-2 w-full px-4 py-3 text-left hover:bg-slate-50 transition-colors"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="text-sm flex-1" style={{ color: '#000000' }}>Note to program</span>
                  <span className="text-xs px-1.5 py-0.5 rounded bg-slate-200" style={{ color: '#000000' }}>optional</span>
                  <ChevronDown className={`w-3.5 h-3.5 text-slate-400 ml-1 transition-transform duration-200 ${showNoteInput ? 'rotate-180' : ''}`} />
                </button>
                {showNoteInput && (
                  <div className="px-4 pb-3 border-t border-slate-100">
                    <textarea
                      value={programCoordinatorNotes}
                      onChange={e => setProgramCoordinatorNotes(e.target.value)}
                      placeholder=""
                      rows={3}
                      className="w-full mt-3 p-3 border border-slate-200 rounded-xl text-sm bg-slate-50 focus:outline-none focus:ring-1 focus:ring-[#00548B]/30 resize-none placeholder:text-slate-500"
                      style={{ color: '#000000' }}
                      autoFocus
                    />
                  </div>
                )}
              </div>

              {/* ── Attestation (inside scroll — user must reach bottom) ── */}
              <div className="pt-2 border-t border-slate-100 pb-2">
                <div
                  className="flex items-start gap-3 cursor-pointer select-none"
                  onClick={() => setAttestationChecked(v => !v)}
                >
                  <div
                    className="mt-0.5 rounded border-2 flex items-center justify-center shrink-0 transition-all"
                    style={{
                      width: 18, height: 18,
                      borderColor: attestationChecked ? '#1b3950' : '#cbd5e1',
                      background: attestationChecked ? '#1b3950' : 'white',
                    }}
                  >
                    {attestationChecked && <Check className="w-2.5 h-2.5 text-white" />}
                  </div>
                  <p className="text-sm leading-relaxed" style={{ color: '#000000' }}>
                    I attest that the entries above accurately reflect the hours I worked for these days.
                  </p>
                </div>
              </div>
            </div>

            {/* ── Fixed footer — buttons ────────────────────────────────── */}
            {(() => {
              const responsesIncomplete = violations.length > 0 && !violations.every((_, i) => violationResponses[i]?.reason && violationResponses[i]?.comment?.trim());
              const submitDisabled = !attestationChecked || responsesIncomplete;
              const disabledReason = responsesIncomplete
                ? 'Add a reason and explanation for each flagged issue before submitting.'
                : !attestationChecked
                  ? 'Check the attestation box to confirm your hours before submitting.'
                  : '';
              return (
            <div className="px-5 pt-3 pb-5 border-t border-slate-100 shrink-0">
              {submitDisabled && disabledReason && (
                <div className="flex items-start gap-1.5 mb-2.5">
                  <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: '#b45309' }} />
                  <p className="text-xs leading-snug" style={{ color: '#000000' }}>{disabledReason}</p>
                </div>
              )}
              <div className="flex gap-3">
                <button onClick={closeModal}
                  className="flex-1 py-3 bg-slate-100 rounded-xl text-sm hover:bg-slate-200 transition-colors" style={{ color: '#000000' }}>
                  Cancel
                </button>
                <button
                  onClick={handleConfirmSubmit}
                  disabled={submitDisabled}
                  title={submitDisabled ? disabledReason : undefined}
                  className="flex-1 py-3 text-white rounded-xl text-sm transition-all flex items-center justify-center gap-2"
                  style={{
                    background: submitDisabled ? '#6b7280' : '#1b3950',
                    cursor: submitDisabled ? 'not-allowed' : 'pointer',
                  }}
                >
                  <Send className="w-4 h-4" /> Submit
                </button>
              </div>
            </div>
              );
            })()}
          </div>
        </div>,
        document.getElementById('mobile-frame-container') ?? document.body
      )}
      </div>
      )}
    </div>
  );
}
