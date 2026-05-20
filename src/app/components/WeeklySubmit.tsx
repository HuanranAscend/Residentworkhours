import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { WorkEntry } from '../contexts/AppContext';
import { useLayout } from '../contexts/LayoutContext';
import { TimeInput12 } from './TimeInput12';
import {
  CheckCircle, Check, Clock, Send,
  ChevronLeft, ChevronRight, Plus, X, MapPin, Moon,
  ChevronDown, ChevronUp, Pencil, Trash2, MessageSquare,
  AlertTriangle, Info, ArrowRight, Sunrise, Umbrella, HeartPulse, BookOpen, Coffee, Plane,
} from 'lucide-react';
import { frameToast } from './FrameToast';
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
  onSubmitWeek: (weekOf: string, note?: string) => void;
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
  return `${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${end.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
}
function generateWeekDays(mondayISO: string, entries: WorkEntry[], periodStartDayIndex = 0) {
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
    };
  });
}
function isCrossMidnight(ci: string, co: string): boolean {
  if (!ci || !co) return false;
  const [ih, im] = ci.split(':').map(Number);
  const [oh, om] = co.split(':').map(Number);
  return (oh * 60 + om) < (ih * 60 + im);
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
    assignment.type === 'shift_call' ? `Shift / call${assignment.timeRange ? ` · ${assignment.timeRange}` : ''}` :
    assignment.type === 'clinic'     ? `Clinic${assignment.timeRange ? ` · ${assignment.timeRange}` : ''}` :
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
          <p style={{ fontSize: 11, color: '#6b7280', margin: '2px 0 0', lineHeight: 1.3 }}>{sublabel}</p>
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
      <div style={{ padding: '8px 14px 3px', fontSize: 10, fontWeight: 600, textTransform: 'uppercase' as const, letterSpacing: '0.07em', color: '#6b7280' }}>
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
            <span className="text-xs" style={{ color: isToday ? '#00548B' : '#000000' }}>{day.dayName}</span>
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs ${isToday ? 'ring-2 ring-[#00548B]/30 bg-[#e3f0fd]' : ''}`}>
              <span style={{ color: isToday ? '#275a90' : '#000000' }}>{day.dayNumber}</span>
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
type DotKind = 'logged' | 'empty' | 'sub-ok' | 'sub-warn' | 'sub-off';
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
};
const PAST_SCENARIOS: Record<number, ScenarioDef> = {
  // ── unsubmitted — entries logged but timesheet never submitted ───────────
  // Partial Mon-start week: Mon 11 / Tue 12 / Wed 13 logged, rest empty (period ended Wed)
  [-1]: { kind: 'unsubmitted', pattern: [true, true, true, false, false, false, false], hoursPerDay: 8.5, rotation: 'Internal Medicine', periodStartDayIndex: 0, partialDayCount: 3 },
  // ── submitted — violation: no day off in 7-day period ────────────────────
  // ── submitted — May 4-10, within edit window (still editable) ──────────
  [-2]: { kind: 'submitted', pattern: [true, true, true, false, true, false, false], hoursPerDay: 8.5, rotation: 'Internal Medicine' },
  // ── submitted — Apr 27-May 3, within 2-week edit window, no day off violation
  [-3]: { kind: 'submitted', pattern: [true, true, true, true, true, true, true], hoursPerDay: 8.0, rotation: 'Night Float', violationDayIndices: [0,1,2,3,4,5,6], violationNote: 'No day off in a 7-day period — ACGME requires at least 1 day off per week' },
  [-4]: { kind: 'submitted', pattern: [true, true, true, true, true, false, false],  hoursPerDay: 9.0,  rotation: 'Outpatient Clinic'  },
  [-5]: { kind: 'submitted', pattern: [true, true, true, true, true, true,  false],  hoursPerDay: 10.0, rotation: 'ICU'                },
  [-6]: { kind: 'submitted', pattern: [true, true, true, true, false, false, false], hoursPerDay: 7.5,  rotation: 'Consult Service'    },
  // ── submitted — violation: no day off in 7-day period ────────────────────
  [-7]: {
    kind: 'submitted',
    pattern: [true, true, true, true, true, true, true],
    hoursPerDay: 8.5,
    rotation: 'Night Float',
    violationDayIndices: [0, 1, 2, 3, 4, 5, 6],
    violationNote: 'No day off in a 7-day period — ACGME requires at least 1 day off per week',
  },
  // ── submitted — normal weeks ──────────────────────────────────────────────
  [-8]: { kind: 'submitted', pattern: [true, true, true, false, true, false, false], hoursPerDay: 8.0,  rotation: 'Outpatient Clinic'  },
  [-9]: { kind: 'submitted', pattern: [true, true, true, true, true, false, false],  hoursPerDay: 9.5,  rotation: 'Internal Medicine'  },
};

// Generate read-only demo entries for past scenario weeks
const DEMO_ASSIGNMENTS = ['Inpatient Ward', 'ICU', 'Outpatient Clinic', 'Emergency', 'Night Float', 'Consult Service'];
function generateScenarioEntries(weekMondayISO: string, scenario: ScenarioDef): WorkEntry[] {
  const weekStart = new Date(weekMondayISO);
  const ps = scenario.periodStartDayIndex ?? 0;
  return scenario.pattern.flatMap((logged, dayIdx): WorkEntry[] => {
    if (!logged) return [];
    // Map calendar-indexed dayIdx (Mon=0) to its position within the period
    const periodPos = (dayIdx - ps + 7) % 7;
    const day = new Date(weekStart);
    day.setDate(weekStart.getDate() + ps + periodPos);
    const dateStr = day.toLocaleDateString();
    const isLongWeek   = scenario.hoursPerDay > 12;
    const isCrossNight = isLongWeek && dayIdx === 3;
    const checkIn  = isCrossNight ? '05:00' : isLongWeek ? '06:00' : '07:00';
    const checkOut = isCrossNight ? '04:00' : isLongWeek ? '20:45' : '15:30';
    return [{
      id: `demo-${weekMondayISO}-${dayIdx}`,
      date: dateStr,
      weekOf: weekMondayISO,
      rotation: 'Internal Medicine',
      assignment: DEMO_ASSIGNMENTS[dayIdx % DEMO_ASSIGNMENTS.length],
      checkInTime: checkIn,
      checkOutTime: checkOut,
      totalHours: calculateTotalHours(checkIn, checkOut),
      submitted: scenario.kind === 'submitted',
      location: 'Main Hospital',
      shiftType: 'Standard',
      isDayOff: false,
    }];
  });
}

function MultiWeekCalendar({ workEntries, todayStr, windowAnchorMonday, selectedWeekMonday, selectedPeriodOverride, onSelectWeek, rowCount = 4, currentPeriodStartDayIndex = 0 }: {
  workEntries: WorkEntry[];
  todayStr: string;
  windowAnchorMonday: string;
  selectedWeekMonday: string;
  selectedPeriodOverride: number | null;
  onSelectWeek: (weekMondayISO: string, periodStartOverride?: number, partialDayCount?: number) => void;
  rowCount?: number;
  currentPeriodStartDayIndex?: number;  // 0=Mon…6=Sun
}) {
  const DOW_BASE = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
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
    let scenarioKind: 'submitted' | 'unsubmitted' | 'no-entry' | 'current';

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
      dotKinds = Array(7).fill('empty' as DotKind);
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

    // When the user has selected a partial row (override set), only the partial row
    // itself should get the selected style — not the current-period row that shares the same Monday.
    const isSelected = weekMondayISO === selectedWeekMonday && selectedPeriodOverride === null;

    const sc = weekOffset < calCPMO ? PAST_SCENARIOS[weekOffset] : undefined;
    const partialDayCount = sc?.partialDayCount ?? 7;

    return { weekMondayISO, days, isCurrentWeek, isSelected, dotKinds, scenarioKind, periodStartDayIndex, partialDayCount, weekOffset };
  });

  const DOT_CLS: Record<DotKind, string> = {
    logged:     'bg-[#7bb3d4]',
    empty:      'bg-[#e2e8f0]',
    'sub-ok':   'bg-[#7bb3d4]',
    'sub-warn': 'bg-[#7bb3d4]',
    'sub-off':  'bg-slate-200',
  };

  const SCENARIO_LABEL: Record<string, { text: string; color: string; bg: string } | null> = {
    submitted:   { text: 'Submitted', color: '#000000', bg: '#dcfce7' },
    unsubmitted: null,
    current:     null,
    'no-entry':  null,
  };

  // ── Render a single week row ───────────────────────────────────────────────
  function renderWeekRow(week: typeof weeksData[number], wi: number) {
    const scenLabel = SCENARIO_LABEL[week.scenarioKind];
    let btnBg     = 'transparent';
    let btnBorder = '1.5px solid transparent';
    let btnShadow = 'none';

    if (week.isSelected) {
      btnBg     = week.isCurrentWeek ? '#dbeafe' : '#eef4fb';
      btnBorder = '2px solid #275a90';
      btnShadow = '0 0 0 2px rgba(39,90,144,0.12)';
    } else if (week.isCurrentWeek) {
      btnBg     = '#e3f0fd';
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
              const dateStr = day.toLocaleDateString();
              const isToday = dateStr === todayStr;
              const kind    = week.dotKinds[di];
              return (
                <div key={di} className="flex flex-col items-center gap-1 py-1.5">
                  <div
                    className="w-7 h-7 rounded-full flex items-center justify-center text-xs"
                    style={isToday ? { background: '#275a90' } : {}}
                  >
                    <span style={{
                      color:      isToday            ? '#ffffff'
                                : week.isSelected    ? '#1b3950'
                                : week.isCurrentWeek ? '#275a90'
                                : '#000000',
                      fontWeight: isToday || week.isSelected || week.isCurrentWeek ? 600 : 400,
                    }}>
                      {day.getDate()}
                    </span>
                  </div>
                  {kind === 'sub-off'
                    ? <div className="w-3 h-0.5 rounded-full bg-slate-200" />
                    : <div className={`w-1.5 h-1.5 rounded-full ${DOT_CLS[kind]}`} />
                  }
                </div>
              );
            })}
            {Array.from({ length: 7 - week.partialDayCount }, (_, i) => (
              <div key={`sp-${i}`} />
            ))}
          </div>

          <div className="flex flex-col items-end justify-center pr-2 pl-1 gap-0.5 shrink-0" style={{ width: 84 }}>
            {scenLabel && (
              <span
                className="text-xs px-1.5 py-0.5 rounded-full whitespace-nowrap"
                style={{ color: scenLabel.color, background: scenLabel.bg, fontWeight: 600 }}
              >
                {scenLabel.text}
              </span>
            )}
            {isPastUnsubmitted && (
              <span
                className="text-xs px-1.5 py-0.5 rounded-full whitespace-nowrap"
                style={{ color: '#000000', background: '#fef3c7', fontWeight: 600 }}
              >
                Unsubmitted
              </span>
            )}
            <ChevronRight
              className="w-3 h-3"
              style={{ color: week.isSelected ? '#275a90' : '#d1d5db' }}
            />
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
      <div className="grid grid-cols-7 mb-0.5" style={{ paddingRight: 84 }}>
        {dow.map((d, di) => (
          <div key={d} className="flex justify-center">
            <span
              className="text-xs"
              style={{ color: di === 0 ? PILL.color : '#475569', fontWeight: di === 0 ? 600 : 400 }}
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
      const partialRow: WeekRow = {
        weekMondayISO: week.weekMondayISO,
        days:          pDays,
        isCurrentWeek: false,
        isSelected:    week.weekMondayISO === selectedWeekMonday && selectedPeriodOverride === pPs,
        dotKinds:      pDotKinds,
        scenarioKind:  'unsubmitted',
        periodStartDayIndex: pPs,
        partialDayCount: pastSc.partialDayCount,
        weekOffset:    week.weekOffset,
      };
      return [partialRow, week];
    }
    return [week];
  });

  // ── Collapsed (single row) ─────────────────────────────────────────────────
  if (rowCount === 1) {
    // Show the row that matches the current selection (respecting period override).
    const week = selectedPeriodOverride !== null
      ? (allRows.find(w => w.weekMondayISO === selectedWeekMonday && w.periodStartDayIndex === selectedPeriodOverride)
          ?? allRows.find(w => w.isCurrentWeek)
          ?? allRows[allRows.length - 1])
      : (allRows.find(w => w.weekMondayISO === selectedWeekMonday && w.partialDayCount === 7)
          ?? allRows.find(w => w.isCurrentWeek)
          ?? allRows[allRows.length - 1]);
    return (
      <div>
        {renderDowHeader(week.periodStartDayIndex)}
        {renderWeekRow(week, 0)}
      </div>
    );
  }

  // ── Expanded: group contiguous rows by periodStartDayIndex ────────────────
  type WeekGroup = { ps: number; weeks: Array<{ week: WeekRow; origIdx: number }> };
  const periodGroups: WeekGroup[] = [];
  for (let i = 0; i < allRows.length; i++) {
    const week = allRows[i];
    const last = periodGroups[periodGroups.length - 1];
    if (last && last.ps === week.periodStartDayIndex) {
      last.weeks.push({ week, origIdx: i });
    } else {
      periodGroups.push({ ps: week.periodStartDayIndex, weeks: [{ week, origIdx: i }] });
    }
  }

  return (
    <div>
      {periodGroups.map((group, gi) => {
        return (
          <div key={gi} className={gi > 0 ? 'mt-2' : ''}>
            {renderDowHeader(group.ps)}
            {group.weeks.map(({ week, origIdx }) => renderWeekRow(week, origIdx))}
          </div>
        );
      })}

      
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
  const [overlapError,    setOverlapError]    = useState<string | null>(null);

  const handleAssignmentChange = (id: string) => {
    setLocalAssignment(id);
    const sites = getSitesForAssignment(id);
    if (!sites.includes(localSite)) setLocalSite(sites[0]);
    const types = getWorkHoursTypesForAssignment(id);
    if (!types.includes(localHoursType)) setLocalHoursType(types[0]);
  };

  const crossMidnight = isCrossMidnight(localCheckIn, localCheckOut);
  const totalHours    = calculateTotalHours(localCheckIn, localCheckOut);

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

  const styledSelectWrap: React.CSSProperties = { position: 'relative', width: '100%' };
  const styledSelect: React.CSSProperties = {
    width: '100%', height: 32, paddingLeft: 10, paddingRight: 28,
    background: '#ffffff', border: '1px solid #d1d5db',
    borderRadius: 10, fontSize: 12, color: '#111827',
    cursor: 'pointer', appearance: 'none', outline: 'none',
    boxSizing: 'border-box', transition: 'border-color 0.1s',
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm" style={{ overflow: 'visible' }}>
      <div className="px-3.5 pt-3 pb-2.5">
        {/* Header — "Suggested Entry" + optional "1 of 2" badge */}
        <div className="flex items-center justify-between mb-2.5">
          <p className="text-xs font-medium uppercase tracking-wide" style={{ color: '#000000' }}>
            Suggested Entry
          </p>
          {totalSuggestions > 1 && (
            <span className="text-xs px-1.5 py-0.5 rounded-full bg-[#e3f0fd] font-semibold" style={{ color: '#275a90' }}>
              {suggestionIndex + 1} of {totalSuggestions}
            </span>
          )}
        </div>

        {/* Assignment */}
        <div className="mb-3">
          <p className="text-sm mb-1.5" style={{ color: '#6b7280' }}>Assignment</p>
          <AssignmentDropdown value={localAssignment} onChange={handleAssignmentChange} />
        </div>
        {/* Site */}
        <div className="mb-3">
          <p className="text-sm mb-1.5" style={{ color: '#6b7280' }}>Site</p>
          <div style={styledSelectWrap}>
            <select value={localSite} onChange={e => setLocalSite(e.target.value)} style={styledSelect}>
              {getSitesForAssignment(localAssignment).map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <ChevronDown style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', width: 13, height: 13, color: '#6b7280', pointerEvents: 'none' }} />
          </div>
        </div>
        {/* Hours Type */}
        <div className="mb-3">
          <p className="text-sm mb-1.5" style={{ color: '#6b7280' }}>Hours Type</p>
          <div style={styledSelectWrap}>
            <select value={localHoursType} onChange={e => setLocalHoursType(e.target.value)} style={styledSelect}>
              {getWorkHoursTypesForAssignment(localAssignment).map(t => <option key={t} value={t}>{t}</option>)}
            </select>
            <ChevronDown style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', width: 13, height: 13, color: '#6b7280', pointerEvents: 'none' }} />
          </div>
        </div>
        {/* Time */}
        <div className="space-y-1.5">
          <span className="text-sm" style={{ color: '#000000' }}>Time</span>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <p className="text-sm text-slate-600 mb-1">From</p>
              <TimeInput12 value={localCheckIn} onChange={v => { setLocalCheckIn(v); setOverlapError(null); }} className="w-full" />
            </div>
            <div>
              <p className="text-sm text-slate-600 mb-1">
                To {crossMidnight && <span className="text-xs bg-slate-100 text-slate-600 px-1 py-0.5 rounded font-semibold border border-slate-200">+1</span>}
              </p>
              <TimeInput12 value={localCheckOut} onChange={v => { setLocalCheckOut(v); setOverlapError(null); }} className="w-full" />
            </div>
          </div>
          <span className="text-sm tabular-nums" style={{ color: '#475569' }}>
            {parseFloat(totalHours.toFixed(1))}h logged{crossMidnight ? ' · crosses midnight' : ''}
          </span>
          {overlapError && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg mt-1" style={{ background: '#fef2f2', border: '1px solid #fecaca' }}>
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" style={{ color: '#dc2626' }} />
              <p className="text-sm" style={{ color: '#374151' }}>{overlapError}</p>
            </div>
          )}
        </div>
      </div>

      {/* Action row */}
      {!isSubmitted && (
        <div className="border-t border-slate-100 grid grid-cols-2 divide-x divide-slate-100">
          <button onClick={onDismiss} className="py-2.5 text-xs hover:bg-slate-50 active:bg-slate-100 transition-colors flex items-center justify-center gap-1" style={{ color: '#000000' }}>
            <X className="w-3 h-3" /><span>Dismiss</span>
          </button>
          <button
            onClick={handleConfirm}
            className="py-2.5 text-xs font-semibold flex items-center justify-center gap-1 hover:bg-[#e3f0fd]/60 active:bg-[#e3f0fd] transition-colors"
            style={{ color: '#275a90' }}
          >
            <Check className="w-3.5 h-3.5" /><span>Confirm</span>
          </button>
        </div>
      )}
    </div>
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
  const [detailWeekOffset,      setDetailWeekOffset]      = useState(CURRENT_PERIOD_MON_OFFSET);
  const [detailPeriodOverride,  setDetailPeriodOverride]  = useState<number | null>(null);
  const [detailPartialDayCount, setDetailPartialDayCount] = useState(7);
  const [showExpandedCalendar, setShowExpandedCalendar] = useState(false);

  // Add form
  const [addingEntryForDay,    setAddingEntryForDay]    = useState<string | null>(null);
  const [addFormAssignment,    setAddFormAssignment]    = useState(DEFAULT_ASSIGNMENT);
  const [addFormSite,          setAddFormSite]          = useState(DEFAULT_SITE);
  const [addFormWorkHoursType, setAddFormWorkHoursType] = useState(DEFAULT_HOURS_TYPE);
  const [addFormCheckIn,       setAddFormCheckIn]       = useState('09:00');
  const [addFormCheckOut,      setAddFormCheckOut]      = useState('17:00');
  const [addFormOverlapError,  setAddFormOverlapError]  = useState<string | null>(null);

  // Edit form
  const [editingEntryId,        setEditingEntryId]        = useState<string | null>(null);
  const [editFormAssignment,    setEditFormAssignment]    = useState(DEFAULT_ASSIGNMENT);
  const [editFormSite,          setEditFormSite]          = useState(DEFAULT_SITE);
  const [editFormWorkHoursType, setEditFormWorkHoursType] = useState(DEFAULT_HOURS_TYPE);
  const [editFormCheckIn,       setEditFormCheckIn]       = useState('09:00');
  const [editFormCheckOut,      setEditFormCheckOut]      = useState('17:00');
  const [editFormRotation,      setEditFormRotation]      = useState(currentRotation);

  // Per-suggestion tracking (key: `${dateStr}-${suggestionIndex}`)
  const [dismissedSuggestions, setDismissedSuggestions] = useState<Set<string>>(new Set());
  const [acceptedSuggestions,  setAcceptedSuggestions]  = useState<Set<string>>(new Set());

  // When user clicks "Edit Timesheet" on a submitted-but-editable week
  const [isEditingSubmittedWeek, setIsEditingSubmittedWeek] = useState(false);

  const [showComplianceDrawer,    setShowComplianceDrawer]    = useState(false);
  const [drawerWeekIdx,           setDrawerWeekIdx]           = useState<number | null>(null);
  const [showNotesModal,          setShowNotesModal]          = useState(false);
  const [programCoordinatorNotes, setProgramCoordinatorNotes] = useState('');
  const [showNoteInput,           setShowNoteInput]           = useState(false);
  const [violationReason,         setViolationReason]         = useState('');
  const [violationComment,        setViolationComment]        = useState('');
  const [attestationChecked,      setAttestationChecked]      = useState(false);

  const todayDateString = new Date().toLocaleDateString();

  // ── Week calculation ───────────────────────────────────────────────────────

  // windowAnchorMonday: bottom row of the 4-week calendar window
  const windowAnchorDate = new Date(today);
  windowAnchorDate.setDate(today.getDate() + windowAnchorOffset * 7);
  const windowAnchorMonday = getMondayOfWeek(windowAnchorDate);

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
  const isSubmitted    = weekEntries.length > 0 && weekEntries.every(e => e.submitted);
  const daysLogged     = weekDays.filter(d => d.entries.length > 0).length;
  const entriesLogged  = weekEntries.length;
  const unloggedDays   = weekDays.filter(d => d.entries.length === 0);

  // ── Cross-midnight carryover map (built after displayWeekDays is known) ──
  // Computed in render below using displayWeekDays.

  // ── Clicking a row: update detailWeekOffset only — window stays fixed ──────
  const handleSelectWeek = (weekMondayISO: string, periodStartOverride?: number, partialDayCount?: number) => {
    const todayMonday  = new Date(getMondayOfWeek(new Date()));
    const targetMonday = new Date(weekMondayISO);
    const offset = Math.round((targetMonday.getTime() - todayMonday.getTime()) / (7 * 24 * 60 * 60 * 1000));
    setDetailWeekOffset(offset);
    setDetailPeriodOverride(periodStartOverride ?? null);
    setDetailPartialDayCount(partialDayCount ?? 7);
    setIsEditingSubmittedWeek(false);
    // Do NOT touch windowAnchorOffset — the visible 4-week rows stay the same
  };

  // ── Calendar window range label (for expanded mode header) ──────────────
  const todayMondayISO     = getMondayOfWeek(new Date());
  const expandedBlockStart = (() => { const d = new Date(windowAnchorMonday); d.setDate(d.getDate() - 21); return d; })();
  const expandedBlockEnd   = new Date(windowAnchorMonday);
  const expandedRangeLabel = `${expandedBlockStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${expandedBlockEnd.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;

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
    const sc = offset < 0 ? PAST_SCENARIOS[offset] : undefined;
    const scenarioEntries = (wes.length === 0 && sc) ? generateScenarioEntries(wm, sc) : [];
    const scenarioHours = scenarioEntries.reduce((s, e) => s + (e.totalHours || 0), 0);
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
    const sc = offset < 0 ? PAST_SCENARIOS[offset] : undefined;
    const scenarioEntries = (wes.length === 0 && sc) ? generateScenarioEntries(wm, sc) : [];
    const scenarioHours = scenarioEntries.reduce((s, e) => s + (e.totalHours || 0), 0);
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
    const hasViolation = drawerAvg4 > 80 || w.effectiveDays >= 7 || (w.hasScenarioNote && w.totalHours <= 80);
    const hasPotentialViolation = !hasViolation && w.totalHours > 80;
    return { weekOf: w.weekOf, weekLabel: w.weekLabel, totalHours: w.totalHours, isSubmitted: w.isSubmitted, scenarioOffset: w.scenarioOffset, hasViolation, hasPotentialViolation };
  });

  // ── Violations ─────────────────────────────────────────────────────────────
  const violations: Violation[] = [];
  // Rule 1: 80-hr average over 4-week period
  if (average4WeekHours > 80)       violations.push({ message: `4-week avg (${average4WeekHours.toFixed(1)} hrs/wk) exceeds 80h — confirmed violation`, severity: 'high' });
  else if (totalWeekHours > 80)     violations.push({ message: `This week (${totalWeekHours.toFixed(1)} hrs) exceeds 80h — potential violation if average rises`, severity: 'notice' });
  else if (average4WeekHours > 75)  violations.push({ message: `4-week avg (${average4WeekHours.toFixed(1)} hrs/wk) approaching 80h limit`, severity: 'notice' });
  // Rule 2: max continuous duty 24h + 4h transitions = 28h per shift
  weekEntries.forEach(entry => {
    if (entry.totalHours && entry.totalHours > 28)      violations.push({ message: `Shift on ${entry.date} exceeded 28 hrs continuous duty`, severity: 'high' });
    else if (entry.totalHours && entry.totalHours > 24) violations.push({ message: `Shift on ${entry.date} exceeded 24 hrs — up to 4 hrs for handoffs only`, severity: 'notice' });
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
    if (gapHours < 8) violations.push({ message: `Less than 8 hrs rest between ${prev.date} and ${curr.date} (${gapHours.toFixed(1)} hrs)`, severity: 'high' });
    else if (gapHours < 10) violations.push({ message: `Less than 10 hrs rest between ${prev.date} and ${curr.date} — 10 hrs recommended`, severity: 'notice' });
  }

  // ── 5 ACGME real-time compliance checks ───────────────────────────────────
  const maxSingleShiftHours = weekEntries.reduce((max, e) => Math.max(max, e.totalHours || 0), 0);
  const daysWorked = uniqueWorkedDays.size;

  type CompRule = { label: string; status: 'pass' | 'warn' | 'fail'; detail: string };

  // Rule 1 — Max 80 hrs averaged over 4-week period (not per-week)
  const compRule1: CompRule = (() => {
    if (average4WeekHours > 80)
      return { label: 'Max 80 hours/week (4-week rolling average)', status: 'fail', detail: `4-week avg: ${average4WeekHours.toFixed(1)} hrs/wk — confirmed violation` };
    if (totalWeekHours > 80)
      return { label: 'Max 80 hours/week (4-week rolling average)', status: 'warn', detail: `This week: ${totalWeekHours.toFixed(1)} hrs — potential violation (avg: ${average4WeekHours.toFixed(1)} hrs/wk)` };
    if (average4WeekHours > 75)
      return { label: 'Max 80 hours/week (4-week rolling average)', status: 'warn', detail: `4-week avg: ${average4WeekHours.toFixed(1)} hrs/wk — approaching 80h limit` };
    return { label: 'Max 80 hours/week (4-week rolling average)', status: 'pass', detail: `4-week avg: ${average4WeekHours.toFixed(1)} hrs/wk` };
  })();

  // Rule 2 — 1 day off in 7
  const compRule2: CompRule = daysWorked >= 7
    ? { label: '1 day off in 7', status: 'fail', detail: 'No day off logged — 1 required per 7-day period' }
    : { label: '1 day off in 7', status: 'pass', detail: `${7 - daysWorked} day${7 - daysWorked !== 1 ? 's' : ''} off this week` };

  // Rule 3 — Max 24-hour continuous duty
  const compRule3: CompRule = (() => {
    if (maxSingleShiftHours > 24)
      return { label: 'Max 24-hour continuous duty', status: 'fail', detail: `${maxSingleShiftHours.toFixed(1)} hrs logged — over limit` };
    if (maxSingleShiftHours >= 20)
      return { label: 'Max 24-hour continuous duty', status: 'warn', detail: `${maxSingleShiftHours.toFixed(1)} hrs logged (approaching limit)` };
    return { label: 'Max 24-hour continuous duty', status: 'pass', detail: maxSingleShiftHours > 0 ? `${maxSingleShiftHours.toFixed(1)} hrs max shift` : 'No shifts logged yet' };
  })();

  // Rule 4 — 14-hour break after 24-hour call
  const compRule4: CompRule = (() => {
    const longShifts = sortedForRest.filter(e => (e.totalHours || 0) >= 16);
    if (longShifts.length === 0) return { label: '14-hour break after 24-hour call', status: 'pass', detail: 'No extended call this week' };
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
    if (shortest === Infinity) return { label: '14-hour break after 24-hour call', status: 'pass', detail: 'No next shift after extended call' };
    if (shortest < 14) return { label: '14-hour break after 24-hour call', status: 'fail', detail: `${shortest.toFixed(1)} hr break logged (need ≥14)` };
    return { label: '14-hour break after 24-hour call', status: 'pass', detail: `${shortest.toFixed(1)} hr break after extended call` };
  })();

  // Rule 5 — Max 28-hour shift (24h duty + 4h handoff)
  const compRule5: CompRule = (() => {
    if (maxSingleShiftHours > 28)
      return { label: 'Max 28-hour shift (with 4-hour handoff)', status: 'fail', detail: `${maxSingleShiftHours.toFixed(1)} hrs — over 28-hr limit` };
    if (maxSingleShiftHours >= 24)
      return { label: 'Max 28-hour shift (with 4-hour handoff)', status: 'warn', detail: `${maxSingleShiftHours.toFixed(1)} hrs — handoff window only` };
    return { label: 'Max 28-hour shift (with 4-hour handoff)', status: 'pass', detail: maxSingleShiftHours > 0 ? `${maxSingleShiftHours.toFixed(1)} hrs max shift` : 'No shifts logged yet' };
  })();

  const compRules: CompRule[] = [compRule1, compRule2, compRule3, compRule4, compRule5];
  // Also surface violations from other weeks in the 4-week rotation window
  const windowHasViolation   = rotation4Weeks.some(w => w.hasViolation);
  const windowHasPotential   = !windowHasViolation && rotation4Weeks.some(w => w.hasPotentialViolation);
  const compHasViolation = compRules.some(r => r.status === 'fail') || windowHasViolation;
  const compHasWarn      = !compHasViolation && (compRules.some(r => r.status === 'warn') || windowHasPotential);

  // ── Selected week scenario (demo weeks with no real entries) ──────────────
  // MUST be declared after `violations` since it references violations.length
  // Only show demo data for weeks OUTSIDE the 2-week edit window.
  // Edit window = current period (CURRENT_PERIOD_MON_OFFSET) + 1 period back.
  // Edit window: current period + 2 periods back (3 calendar weeks)
  const isInEditWindow = detailWeekOffset >= CURRENT_PERIOD_MON_OFFSET - 2;
  // Show demo data for all past weeks without real entries (including edit window)
  // Also show demo data when viewing the partial-week override (same offset as current period)
  const activeScenario = weekEntries.length === 0 && (detailWeekOffset < CURRENT_PERIOD_MON_OFFSET || detailPeriodOverride !== null)
    ? (PAST_SCENARIOS[detailWeekOffset] ?? null) : null;
  // For scenario weeks, generate fake entries so real day cards can render
  const scenarioEntries = activeScenario ? generateScenarioEntries(selectedWeekMonday, activeScenario) : null;
  const displayWeekDays = scenarioEntries ? generateWeekDays(selectedWeekMonday, scenarioEntries, detailPeriodStartDayIndex).slice(0, detailPartialDayCount) : weekDays;
  const isUnsubmittedScenario = activeScenario?.kind === 'unsubmitted';
  // Scenario weeks: always show actual logged data (submitted or unsubmitted)
  const scenarioDaysCount = activeScenario?.pattern.filter(Boolean).length ?? 0;
  const displayDaysLogged    = activeScenario ? scenarioDaysCount : daysLogged;
  const displayEntriesLogged = activeScenario ? scenarioDaysCount : entriesLogged;
  const displayTotalHours    = activeScenario
    ? scenarioDaysCount * activeScenario.hoursPerDay
    : totalWeekHours;
  const displayIsSubmitted  = activeScenario ? activeScenario.kind === 'submitted' : isSubmitted;
  const displayHasViolation = activeScenario
    ? (!isUnsubmittedScenario && (activeScenario.violationDayIndices?.length ?? 0) > 0)
    : violations.length > 0;
  // Read-only when: demo week outside edit window, OR submitted week not yet unlocked for editing
  const isLockedSubmitted = displayIsSubmitted && isInEditWindow && !isEditingSubmittedWeek;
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
    const totalHours = calculateTotalHours(addFormCheckIn, addFormCheckOut);
    const assignmentLabel = getAssignmentLabel(addFormAssignment);
    onAddEntry({ id: Date.now().toString(), date: addingEntryForDay, weekOf: selectedWeekMonday, rotation: currentRotation, assignment: assignmentLabel, checkInTime: addFormCheckIn, checkOutTime: addFormCheckOut, totalHours, submitted: false, location: addFormSite, shiftType: addFormWorkHoursType });
    saveLastUsedTimes(addFormAssignment, addFormCheckIn, addFormCheckOut);
    setAddFormOverlapError(null);
    setAddingEntryForDay(null);
    frameToast.success('Entry added', { description: `${totalHours.toFixed(1)} hrs · ${assignmentLabel}` });
  };
  const handleDeleteEntry = (id: string) => {
    onDeleteEntry(id);
    if (editingEntryId === id) setEditingEntryId(null);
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
    const totalHours = calculateTotalHours(editFormCheckIn, editFormCheckOut);
    const assignmentLabel = getAssignmentLabel(editFormAssignment);
    onUpdateEntry(entryId, { rotation: editFormRotation, assignment: assignmentLabel, checkInTime: editFormCheckIn, checkOutTime: editFormCheckOut, totalHours, location: editFormSite, shiftType: editFormWorkHoursType, isDayOff: false });
    frameToast.success('Entry updated', { description: `${totalHours.toFixed(1)} hrs logged` });
    setEditingEntryId(null);
  };
  const VIOLATION_REASONS = [
    'Continuity of Care',
    'Clinical Volume',
    'Dictation/Documentation',
    'Conference/Education',
    'Procedures',
    'Other...',
    '1 in 7 Day Off',
  ];

  const closeModal = () => {
    setShowNotesModal(false);
    setProgramCoordinatorNotes('');
    setShowNoteInput(false);
    setViolationReason('');
    setViolationComment('');
    setAttestationChecked(false);
  };

  const handleSubmit = () => {
    if (weekEntries.length === 0) { frameToast.error('No entries to submit', { description: 'Add at least one entry before submitting' }); return; }
    setShowNotesModal(true);
  };
  const handleConfirmSubmit = () => {
    if (violations.length > 0 && (!violationReason || !violationComment.trim())) {
      frameToast.error('Please complete the hours notice section');
      return;
    }
    if (!attestationChecked) { frameToast.error('Please confirm the attestation to submit'); return; }
    onSubmitWeek(selectedWeekMonday, programCoordinatorNotes || undefined);
    closeModal();
    frameToast.success('Week submitted', { description: `${totalWeekHours.toFixed(1)} hours submitted` });
  };

  useEffect(() => {
    if (initialDate) {
      const initialMonday = getMondayOfWeek(new Date(initialDate));
      const offset = Math.floor((new Date(initialMonday).getTime() - new Date().getTime()) / (7 * 24 * 60 * 60 * 1000));
      setWindowAnchorOffset(offset);
      setDetailWeekOffset(offset);
      setTimeout(() => setAddingEntryForDay(initialDate), 100);
    }
  }, [initialDate]);

  // ── Cross-midnight helper: entry display in day card ──────────────────────
  const renderEntryTimeRow = (entry: WorkEntry) => {
    const crossM = entry.checkInTime && entry.checkOutTime && isCrossMidnight(entry.checkInTime, entry.checkOutTime);
    if (crossM && entry.checkInTime && entry.checkOutTime) {
      const { part1, part2 } = crossMidnightSplit(entry.checkInTime, entry.checkOutTime);
      return (
        <div className="space-y-1">
          {/* Part 1: checkIn → midnight */}
          <div className="flex items-center gap-1.5">
            <Clock className="w-3 h-3 text-slate-400 shrink-0" />
            <span className="text-xs font-mono" style={{ color: '#000000' }}>{fmt12(entry.checkInTime)} → Midnight</span>
            <span className="text-xs bg-slate-100 text-slate-500 px-1 rounded">Day 1 · {formatHours(part1)}</span>
          </div>
          {/* Part 2: midnight → checkOut */}
          <div className="flex items-center gap-1.5 pl-4">
            <Sunrise className="w-3 h-3 text-slate-400 shrink-0" />
            <span className="text-xs font-mono" style={{ color: '#000000' }}>Midnight → {fmt12(entry.checkOutTime!)}</span>
            <span className="text-xs bg-slate-100 border border-slate-200 px-1 rounded text-[#000000]">+1 day · {formatHours(part2)}</span>
          </div>
        </div>
      );
    }
    return (
      <div className="flex items-center gap-1">
        <Clock className="w-3 h-3 text-slate-400 shrink-0" />
        <span className="text-xs font-mono" style={{ color: '#000000' }}>{fmt12(entry.checkInTime)} – {entry.checkOutTime ? fmt12(entry.checkOutTime) : '…'}</span>
      </div>
    );
  };

  // ── Add-entry form ─────────────────────────────────────────────────────────
  const addCrossM  = isCrossMidnight(addFormCheckIn,  addFormCheckOut);
  const editCrossM = isCrossMidnight(editFormCheckIn, editFormCheckOut);

  const AddEntryForm = ({ title, onClose }: { title: string; onClose: () => void }) => (
    <div className="space-y-3 bg-white rounded-xl p-3.5 border border-slate-200 shadow-sm">
      <div className="flex items-center justify-between">
        <h4 className="text-sm" style={{ color: '#000000' }}>{title}</h4>
        <button onClick={onClose} className="p-1 hover:bg-slate-100 rounded-lg transition-all"><X className="w-4 h-4 text-slate-400" /></button>
      </div>
      <CheckInSelectionForm
        assignment={addFormAssignment} site={addFormSite} workHoursType={addFormWorkHoursType}
        onAssignmentChange={(id) => {
          setAddFormAssignment(id);
          setAddFormOverlapError(null);
          const last = getLastUsedTimes(id);
          if (last) {
            const dayHasEntries = workEntries.some(e => e.date === addingEntryForDay && !e.isDayOff && e.checkOutTime);
            if (!dayHasEntries) {
              // No existing entries — apply last-used in full
              setAddFormCheckIn(last.checkIn); setAddFormCheckOut(last.checkOut);
            } else {
              // Keep smart start, apply last-used duration
              const durMins = Math.round(calculateTotalHours(last.checkIn, last.checkOut) * 60);
              setAddFormCheckOut(prev => {
                const startMins = timeToMinutes(addFormCheckIn);
                const endMins = startMins + durMins;
                const endH = Math.floor((endMins % (24 * 60)) / 60);
                const endM = endMins % 60;
                return `${String(endH).padStart(2, '0')}:${String(endM).padStart(2, '0')}`;
              });
            }
          }
        }}
        onSiteChange={setAddFormSite} onWorkHoursTypeChange={setAddFormWorkHoursType} size="sm"
      />
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-sm mb-1.5" style={{ color: '#000000' }}>Check In</label>
          <TimeInput12 value={addFormCheckIn} onChange={v => { setAddFormCheckIn(v); setAddFormOverlapError(null); }} className="w-full" />
        </div>
        <div>
          <label className="block text-sm mb-1.5" style={{ color: '#000000' }}>
            Check Out {addCrossM && <span className="ml-1 text-xs bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-semibold border border-slate-200">+1 day</span>}
          </label>
          <TimeInput12 value={addFormCheckOut} onChange={v => { setAddFormCheckOut(v); setAddFormOverlapError(null); }} className="w-full" />
        </div>
      </div>
      {addFormOverlapError && (
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg" style={{ background: '#fef2f2', border: '1px solid #fecaca' }}>
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" style={{ color: '#dc2626' }} />
          <p className="text-sm" style={{ color: '#374151' }}>{addFormOverlapError}</p>
        </div>
      )}
      {addCrossM && (() => {
        const { part1, part2 } = crossMidnightSplit(addFormCheckIn, addFormCheckOut);
        return (
          <div className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 space-y-1">
            <div className="flex items-center gap-1.5">
              <Clock className="w-3 h-3 text-slate-400 shrink-0" />
              <span className="text-sm text-slate-600 font-medium">Overnight shift</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-500 pl-4">
              <span>Day 1: {fmt12(addFormCheckIn)} → Midnight ({formatHours(part1)})</span>
              <span>Day 2: Midnight → {fmt12(addFormCheckOut)} ({formatHours(part2)})</span>
            </div>
          </div>
        );
      })()}
      {!addCrossM && (
        <div className="bg-slate-50 px-3 py-2 rounded-lg border border-slate-200 flex items-center justify-between">
          <span className="text-sm" style={{ color: '#000000' }}>Total duration</span>
          <span className="text-sm font-semibold" style={{ color: '#000000' }}>{calculateTotalHours(addFormCheckIn, addFormCheckOut).toFixed(1)} hrs</span>
        </div>
      )}
      <div className="flex gap-2">
        <button onClick={onClose} className="px-3 py-2 bg-slate-100 rounded-lg text-sm" style={{ color: '#000000' }}>Dismiss</button>
        <button
          onClick={handleAddEntry}
          disabled={!addFormAssignment || !addFormSite || !addFormWorkHoursType}
          className="flex-1 text-white py-2 px-3 rounded-lg text-sm transition-opacity"
          style={{ background: '#1b3950', opacity: (!addFormAssignment || !addFormSite || !addFormWorkHoursType) ? 0.38 : 1 }}
        >Save Entry</button>
      </div>
    </div>
  );

  // ── Cross-midnight carryover map (uses displayWeekDays incl. scenario) ────
  const carryovers = new Map<string, WorkEntry[]>();
  displayWeekDays.forEach((day, idx) => {
    day.entries.forEach(entry => {
      if (entry.checkInTime && entry.checkOutTime && isCrossMidnight(entry.checkInTime, entry.checkOutTime)) {
        if (idx + 1 < displayWeekDays.length) {
          const nextStr = displayWeekDays[idx + 1].dateString;
          carryovers.set(nextStr, [...(carryovers.get(nextStr) || []), entry]);
        }
      }
    });
  });

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="max-w-5xl mx-auto p-4 space-y-3">

      {/* ── Status card ───────────────────────────────────────────────── */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4">

        {/* Week navigation */}
        <div className="flex items-center justify-between mb-3">
          <button
            onClick={() => {
              setIsEditingSubmittedWeek(false);
              if (showExpandedCalendar) {
                const n = windowAnchorOffset - 4;
                setWindowAnchorOffset(n);
                setDetailWeekOffset(n);
                setDetailPeriodOverride(null);
                setDetailPartialDayCount(7);
              } else {
                // If currently on the current-period row (no override), and a partial week
                // exists at the same offset, step into it first before going to prev week.
                const hasPartialHere = !!(PAST_SCENARIOS[detailWeekOffset]?.partialDayCount);
                if (detailPeriodOverride === null && hasPartialHere) {
                  const sc = PAST_SCENARIOS[detailWeekOffset]!;
                  setDetailPeriodOverride(sc.periodStartDayIndex ?? 0);
                  setDetailPartialDayCount(sc.partialDayCount!);
                  // offset stays the same; windowAnchor stays the same
                } else {
                  const n = detailWeekOffset - 1;
                  setDetailWeekOffset(n);
                  setWindowAnchorOffset(n);
                  setDetailPeriodOverride(null);
                  setDetailPartialDayCount(7);
                }
              }
            }}
            className="w-11 h-11 rounded-lg flex items-center justify-center hover:bg-slate-100 transition-colors relative">
            <ChevronLeft className="w-4 h-4 text-slate-500" />
            {(() => {
              const hasPartialHere = !!(PAST_SCENARIOS[detailWeekOffset]?.partialDayCount);
              const showDot = detailPeriodOverride === null && hasPartialHere
                ? PAST_SCENARIOS[detailWeekOffset]?.kind === 'unsubmitted'
                : PAST_SCENARIOS[detailWeekOffset - 1]?.kind === 'unsubmitted';
              return showDot ? (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full" style={{ background: '#c0614a' }} />
              ) : null;
            })()}
          </button>
          <div className="text-center">
            <p className="text-sm" style={{ color: '#000000' }}>
              {showExpandedCalendar ? expandedRangeLabel : (() => {
                const mon = new Date(detailWeekMonday);
                const start = new Date(mon); start.setDate(mon.getDate() + detailPeriodStartDayIndex);
                const end   = new Date(start); end.setDate(start.getDate() + detailPartialDayCount - 1);
                return `${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${end.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
              })()}
            </p>
            {showExpandedCalendar ? (
              null
            ) : (
              detailPeriodOverride !== null
                ? null
                : detailWeekOffset === CURRENT_PERIOD_MON_OFFSET
                  ? null
                  : detailWeekOffset < CURRENT_PERIOD_MON_OFFSET
                    ? null
                    : null
            )}
          </div>
          <button
            onClick={() => {
              setIsEditingSubmittedWeek(false);
              if (showExpandedCalendar) {
                const n = windowAnchorOffset + 4;
                setWindowAnchorOffset(n);
                setDetailWeekOffset(n);
                setDetailPeriodOverride(null);
                setDetailPartialDayCount(7);
              } else {
                // If currently viewing a partial-week override, step back to the main period row.
                if (detailPeriodOverride !== null) {
                  setDetailPeriodOverride(null);
                  setDetailPartialDayCount(7);
                  // offset stays the same
                } else {
                  const n = detailWeekOffset + 1;
                  setDetailWeekOffset(n);
                  setWindowAnchorOffset(n);
                  setDetailPeriodOverride(null);
                  setDetailPartialDayCount(7);
                }
              }
            }}
            className="w-11 h-11 rounded-lg flex items-center justify-center hover:bg-slate-100 transition-colors">
            <ChevronRight className="w-4 h-4 text-slate-500" />
          </button>
        </div>

        {/* Calendar strip — same row style in both collapsed (1 row) and expanded (4 rows) */}
        <div className="mt-3 pt-3 border-t border-slate-100">
          <MultiWeekCalendar
            workEntries={workEntries}
            todayStr={todayDateString}
            windowAnchorMonday={windowAnchorMonday}
            selectedWeekMonday={detailWeekMonday}
            selectedPeriodOverride={detailPeriodOverride}
            onSelectWeek={handleSelectWeek}
            rowCount={showExpandedCalendar ? 4 : 1}
            currentPeriodStartDayIndex={CURRENT_PERIOD_START}
          />

          {/* Legend — 2 states: logged and no entry */}
          <div className="flex items-center gap-3 mt-2.5 justify-center flex-wrap">
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-[#7bb3d4]" />
              <span className="text-xs" style={{ color: '#000000' }}>Logged</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-slate-200" />
              <span className="text-xs" style={{ color: '#000000' }}>No entry</span>
            </div>
          </div>

          {/* Expand / collapse toggle */}
          <div className="flex justify-center mt-2">
            <button
              onClick={() => setShowExpandedCalendar(v => !v)}
              className="flex items-center gap-1 px-3 py-1 rounded-full border border-slate-200 bg-white hover:bg-slate-50 active:bg-slate-100 transition-colors shadow-sm"
            >
              {showExpandedCalendar
                ? <ChevronUp className="w-3 h-3" style={{ color: '#275a90' }} />
                : <ChevronDown className="w-3 h-3" style={{ color: '#275a90' }} />}
              <span className="text-xs" style={{ color: '#275a90' }}>
                {showExpandedCalendar ? 'Less' : 'More'}
              </span>
            </button>
          </div>
        </div>

        {/* Entries logged + status badge */}
        <div className="flex items-center justify-between mt-3 mb-2">
          <div className="flex items-baseline gap-1.5">
            <span className="text-[26px] font-semibold leading-none" style={{ color: '#000000' }}>{displayEntriesLogged}</span>
            <span className="text-xs" style={{ color: '#64748b' }}>entries</span>
          </div>
        </div>

        {/* Hours bar */}
        <div className="mb-3">
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm" style={{ color: '#64748b' }}>Hours this week</span>
            <span className="text-sm tabular-nums" style={{ color: '#000000', fontWeight: 600 }}>
              {parseFloat(displayTotalHours.toFixed(1))}h&nbsp;/&nbsp;80h
            </span>
          </div>
          <div className="w-full bg-[#f1f5f9] rounded-full h-2 overflow-hidden">
            <div className="h-full rounded-full transition-all duration-500"
              style={{ width: `${Math.min((displayTotalHours / 80) * 100, 100)}%`, background: displayTotalHours >= 80 ? '#f59e0b' : displayIsSubmitted ? '#00d492' : 'rgba(0,84,139,0.5)' }} />
          </div>
        </div>

        {/* ACGME Compliance card */}
        <button
          onClick={() => { setDrawerWeekIdx(null); setShowComplianceDrawer(true); }}
          className="w-full flex items-center justify-between p-2.5 rounded-2xl transition-all active:scale-[0.98] hover:bg-slate-50"
          style={{ background: '#f8fafc', border: '1px solid #e2e8f0' }}
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: compHasViolation ? '#fee2e2' : compHasWarn ? '#fef3c7' : '#dcfce7' }}>
              <CheckCircle className="w-4 h-4" style={{ color: compHasViolation ? '#dc2626' : compHasWarn ? '#b45309' : '#15803d' }} />
            </div>
            <div className="text-left">
              <p className="text-sm font-semibold" style={{ color: '#000000' }}>ACGME Compliance</p>
              <p className="text-sm mt-0.5" style={{ color: '#475569' }}>
                4-wk avg {average4WeekHours.toFixed(1)}/80 hrs
                {compHasViolation ? (windowHasViolation && !compRules.some(r => r.status === 'fail') ? ' · Violation in window' : ' · Violation') : compHasWarn ? ' · Needs review' : ' · All rules met'}
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 shrink-0" style={{ color: '#64748b' }} />
        </button>

        {/* Log Time button — shown for unsubmitted editable weeks */}
        {(!displayIsSubmitted || isEditingSubmittedWeek) && !isReadOnlyWeek && (
          <button
            onClick={() => window.dispatchEvent(new CustomEvent('open-log-time-fab'))}
            className="w-full mt-3 h-11 rounded-full flex items-center justify-center gap-2 border transition-all active:scale-[0.98]"
            style={{ background: '#ffffff', borderColor: '#275a90', color: '#000000', boxShadow: '0 2px 8px rgba(39,90,144,0.1)' }}
          >
            <Plus className="w-4 h-4" style={{ color: '#275a90' }} />
            <span className="text-sm font-semibold tracking-tight">Log Time</span>
          </button>
        )}

        {/* Edit Timesheet button — shown for submitted weeks within the 2-week edit window */}
        {isLockedSubmitted && (
          <button
            onClick={() => setIsEditingSubmittedWeek(true)}
            className="w-full mt-3 h-11 rounded-full flex items-center justify-center gap-2 border transition-all active:scale-[0.98]"
            style={{ background: '#ffffff', borderColor: '#475569', color: '#000000', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}
          >
            <Pencil className="w-4 h-4" style={{ color: '#475569' }} />
            <span className="text-sm font-semibold tracking-tight">Edit Timesheet</span>
          </button>
        )}

      </div>

      {/* ── Day cards (real or demo scenario entries) ─────────────────── */}
      <div className="space-y-3">
        {displayWeekDays.map((day, index) => {
          const isToday    = day.dateString === todayDateString;
          const isAdding   = !isReadOnlyWeek && addingEntryForDay === day.dateString;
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
          const showSuggested = !isReadOnlyWeek && !isAdding && !isApprovedAbsence && (!displayIsSubmitted || isEditingSubmittedWeek) && visibleSuggestions.length > 0;
          const showFallback  = !isReadOnlyWeek && !isAdding && !isApprovedAbsence && (!displayIsSubmitted || isEditingSubmittedWeek) && !hasEntries && visibleSuggestions.length === 0;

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
                      <p className="text-sm" style={{ color: '#000000' }}>{day.date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
                      <p className="text-xs" style={{ color: isApprovedAbsence ? '#64748b' : day.totalHours > 0 ? '#000000' : '#64748b' }}>
                        {isApprovedAbsence
                          ? (absence!.absenceType ?? 'Approved absence')
                          : day.totalHours > 0
                            ? `${day.totalHours.toFixed(1)} hrs logged${dayCarryovers.length > 0 ? ' + overnight hrs' : ''}`
                            : dayCarryovers.length > 0 ? 'Overnight hours only' : 'No entries yet'}
                      </p>
                    </div>
                  </div>
                  {!isReadOnlyWeek && (!displayIsSubmitted || isEditingSubmittedWeek) && !isAdding && (!isApprovedAbsence || absence?.absenceType === 'Away Conference') && (
                    <button onClick={() => openAddForm(day.dateString)}
                      className="w-11 h-11 rounded-lg flex items-center justify-center transition-all"
                      style={{ color: '#2c84c1', background: 'rgba(44,132,193,0.08)' }}>
                      <Plus className="w-4 h-4" />
                    </button>
                  )}

                </div>

                {/* Approved absence card */}
                {isApprovedAbsence && (() => {
                  const ABSENCE_ICON_MAP: Record<string, React.ElementType> = {
                    'Vacation': Umbrella,
                    'Sick Leave': HeartPulse,
                    'Educational Leave': BookOpen,
                    'Personal Day': Coffee,
                    'Away Conference': Plane,
                    'Conference': BookOpen,
                  };
                  const AbsenceIcon = ABSENCE_ICON_MAP[absence!.absenceType ?? ''] ?? Umbrella;
                  const isAwayConf = absence!.absenceType === 'Away Conference';
                  return (
                  <div className="rounded-xl p-3.5 flex items-center gap-3"
                    style={{ background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                    <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                      style={{ background: '#f1f5f9' }}>
                      <AbsenceIcon className="w-4 h-4" style={{ color: '#64748b' }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium" style={{ color: '#1e293b' }}>
                          {absence!.absenceType ?? absence!.assignment ?? 'Approved Absence'}
                        </p>
                        <span className="text-xs px-1.5 py-0.5 rounded-full font-medium"
                          style={{ background: '#e2e8f0', color: '#475569' }}>
                          {absence!.shiftType === 'Approved' ? 'Approved' : absence!.shiftType ?? 'Approved'}
                        </span>
                      </div>
                      <p className="text-xs mt-0.5" style={{ color: '#64748b' }}>
                        {isAwayConf ? 'Absence on record · hours can still be logged' : 'No hours required · absence on record'}
                      </p>
                    </div>
                  </div>
                  );
                })()}

                {/* Carryover from previous day's cross-midnight entry */}
                {dayCarryovers.length > 0 && (
                  <div className="space-y-2 mb-2">
                    {dayCarryovers.map(sourceEntry => {
                      const { part2 } = crossMidnightSplit(sourceEntry.checkInTime, sourceEntry.checkOutTime!);
                      return (
                        <div key={`carry-${sourceEntry.id}`}
                          className="p-3 rounded-xl border border-slate-200 bg-slate-50/60 bg-[#ffffff99]">
                          <div className="flex items-center gap-1.5 mb-1.5">
                            <Sunrise className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span className="text-xs font-medium text-slate-600">
                              Overnight · continued from {new Date(sourceEntry.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                              <Clock className="w-3 h-3 text-slate-400 shrink-0 bg-[#00000000]" />
                              <span className="text-xs font-mono" style={{ color: '#000000' }}>Midnight → {fmt12(sourceEntry.checkOutTime!)}</span>
                            </div>
                            <span className="text-xs font-semibold text-[#000000]">{formatHours(part2)}</span>
                          </div>
                          <p className="text-xs mt-1 pl-4 text-[#000000]">{sourceEntry.assignment || sourceEntry.rotation}</p>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Existing entries */}
                {hasEntries && (
                  <div className="space-y-2 mb-2">
                    {day.entries.map(entry =>
                      editingEntryId === entry.id ? (
                        <div key={entry.id} className="p-3 bg-white border border-slate-200 rounded-xl shadow-sm space-y-3">
                          <div className="flex items-center justify-between">
                            <h4 className="text-sm" style={{ color: '#000000' }}>Edit Entry</h4>
                            <div className="flex items-center gap-1">
                              <button onClick={() => handleDeleteEntry(entry.id)} className="w-11 h-11 flex items-center justify-center hover:bg-red-50 rounded-lg text-slate-500 hover:text-red-400 transition-all"><Trash2 className="w-3.5 h-3.5" /></button>
                              <button onClick={() => setEditingEntryId(null)} className="w-11 h-11 flex items-center justify-center hover:bg-slate-100 rounded-lg transition-all"><X className="w-4 h-4 text-slate-400" /></button>
                            </div>
                          </div>
                          <CheckInSelectionForm
                            assignment={editFormAssignment} site={editFormSite} workHoursType={editFormWorkHoursType}
                            onAssignmentChange={setEditFormAssignment} onSiteChange={setEditFormSite} onWorkHoursTypeChange={setEditFormWorkHoursType} size="sm"
                          />
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="block text-sm mb-1.5" style={{ color: '#000000' }}>Check In</label>
                              <TimeInput12 value={editFormCheckIn} onChange={setEditFormCheckIn} className="w-full" />
                            </div>
                            <div>
                              <label className="block text-sm mb-1.5" style={{ color: '#000000' }}>
                                Check Out {editCrossM && <span className="ml-1 text-xs bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-semibold border border-slate-200">+1 day</span>}
                              </label>
                              <TimeInput12 value={editFormCheckOut} onChange={setEditFormCheckOut} className="w-full" />
                            </div>
                          </div>
                          {editCrossM && (() => {
                            const { part1, part2 } = crossMidnightSplit(editFormCheckIn, editFormCheckOut);
                            return (
                              <div className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 space-y-1">
                                <p className="text-sm font-medium text-slate-600">Overnight shift split</p>
                                <div className="flex items-center gap-3 text-sm text-slate-500">
                                  <span>Day 1: {fmt12(editFormCheckIn)} → Midnight ({formatHours(part1)})</span>
                                  <span>Day 2: Midnight → {fmt12(editFormCheckOut)} ({formatHours(part2)})</span>
                                </div>
                              </div>
                            );
                          })()}
                          {!editCrossM && (
                            <div className="bg-slate-50 px-3 py-2 rounded-lg border border-slate-200 flex items-center justify-between">
                              <span className="text-slate-600 text-sm">Total</span>
                              <span className="text-sm font-semibold" style={{ color: '#000000' }}>{calculateTotalHours(editFormCheckIn, editFormCheckOut).toFixed(1)} hrs</span>
                            </div>
                          )}
                          <div className="flex gap-2 pt-1">
                            <button onClick={() => setEditingEntryId(null)} className="px-3 py-2 bg-slate-100 rounded-lg text-sm" style={{ color: '#000000' }}>Dismiss</button>
                            <button onClick={() => handleSaveEdit(entry.id)} className="flex-1 text-white py-2 px-3 rounded-lg text-sm" style={{ background: '#1b3950' }}>Save</button>
                          </div>
                        </div>
                      ) : (
                        <div key={entry.id}
                          className={`p-3 rounded-xl border relative ${!entry.checkOutTime ? 'bg-amber-50/60 border-amber-200' : 'bg-slate-50 border-slate-200'} bg-[#ffffff4d]`}>
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex-1 min-w-0 pr-2">
                              <p className="text-sm" style={{ color: '#000000' }}>{entry.assignment || entry.rotation}</p>
                              {entry.assignment && <p className="text-slate-600 text-sm">{entry.rotation}</p>}
                            </div>
                            <div className="flex items-center gap-0.5 shrink-0">
                              {entry.totalHours != null && (
                                <span className="text-sm font-semibold mr-1" style={{ color: '#000000' }}>{entry.totalHours.toFixed(1)}h</span>
                              )}
                              {!isReadOnlyWeek && (
                                <>
                                  <button onClick={() => handleEditClick(entry)} className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-[#1b3950] hover:bg-slate-100 transition-all"><Pencil className="w-3.5 h-3.5" /></button>
                                  <button onClick={() => handleDeleteEntry(entry.id)} className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-50 transition-all"><Trash2 className="w-3.5 h-3.5" /></button>
                                </>
                              )}
                            </div>
                          </div>
                          {/* Time display (handles cross-midnight split) */}
                          {renderEntryTimeRow(entry)}
                          {/* Location + shift type */}
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-sm text-slate-600">
                            {entry.location && (
                              <div className="flex items-center gap-1"><MapPin className="w-3 h-3" /><span style={{ color: '#000000' }}>{entry.location}</span></div>
                            )}
                            {entry.shiftType && entry.shiftType !== 'Standard' && (
                              <div className="flex items-center gap-1"><Moon className="w-3 h-3" /><span>{entry.shiftType}</span></div>
                            )}
                          </div>
                        </div>
                      )
                    )}
                  </div>
                )}

                {/* Add form */}
                {isAdding && (
                  <AddEntryForm title={hasEntries ? 'Add Another Entry' : 'Log Entry'} onClose={() => setAddingEntryForDay(null)} />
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
                {showFallback && (
                  <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-dashed border-slate-200">
                    <span className="w-4 h-4 rounded-full border border-slate-300 flex items-center justify-center shrink-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                    </span>
                    <span className="text-slate-600 text-sm italic">No entry logged for this day</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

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
                    <p className="font-semibold text-base" style={{ color: '#000000' }}>Rotation Period Breakdown</p>
                    <p className="text-xs mt-0.5" style={{ color: '#000000' }}>{currentRotation}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full text-xs" style={{ background: '#f1f5f9', color: '#000000' }}>
                      Avg: {drawerAvg4.toFixed(1)} hrs/wk
                    </span>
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
                          ? <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: '#dcfce7', color: '#000000' }}>Submitted</span>
                          : <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: '#fef3c7', color: '#000000' }}>Unsubmitted</span>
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
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">Weekly Hours</p>
                {drawerRotation4Weeks.map((week, idx) => {
                  const over = week.totalHours > 80;
                  const warn = !over && week.totalHours > 75;
                  const wp = Math.min((week.totalHours / 80) * 100, 100);
                  const curr = week.weekOf === drawerAnchorMonday;
                  const sc = week.scenarioOffset !== undefined ? PAST_SCENARIOS[week.scenarioOffset] : undefined;
                  // Compute violation description from scenario data or real entries
                  const violationDesc = (() => {
                    if (!week.hasViolation) return null;
                    if (sc?.violationNote) return sc.violationNote;
                    const daysWorked = sc ? sc.pattern.filter(Boolean).length : 0;
                    if (daysWorked >= 7) return 'No day off in a 7-day period — ACGME requires at least 1 day off per week';
                    if (week.totalHours > 80) return `${week.totalHours.toFixed(0)} hrs this week exceeds 80-hour limit`;
                    if (drawerAvg4 > 80) return `4-week average ${drawerAvg4.toFixed(1)} hrs/wk exceeds 80-hour limit`;
                    return 'Compliance rule violation detected';
                  })();
                  return (
                    <button
                      key={idx}
                      onClick={() => setDrawerWeekIdx(idx)}
                      className="w-full text-left rounded-xl p-3.5 transition-all active:scale-[0.98] hover:shadow-sm"
                      style={{ background: curr ? 'rgba(0,84,139,0.05)' : '#f8fafc', border: curr ? '1px solid rgba(0,84,139,0.15)' : week.hasViolation ? '1px solid #fca5a5' : (!week.isSubmitted && week.hasPotentialViolation) ? '1px solid #fde68a' : '1px solid #f1f5f9' }}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-sm" style={{ color: '#000000' }}>Week {idx + 1}</span>
                          {curr && !week.isSubmitted && (
                            <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: '#fef3c7', color: '#000000' }}>Unsubmitted</span>
                          )}
                          {curr && week.isSubmitted && (
                            <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: '#dcfce7', color: '#000000' }}>Submitted</span>
                          )}
                          {!curr && !week.isSubmitted && week.totalHours > 0 && (
                            <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: '#fef3c7', color: '#000000' }}>Unsubmitted</span>
                          )}
                          {!curr && week.isSubmitted && !week.hasViolation && (
                            <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: '#dcfce7', color: '#000000' }}>Submitted</span>
                          )}
                          {week.hasViolation && (
                            <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: '#fee2e2', color: '#000000' }}>
                              Violation
                            </span>
                          )}
                          {week.hasPotentialViolation && !week.isSubmitted && (
                            <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: '#f1f5f9', color: '#000000' }}>Potential violation</span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm" style={{ color: '#000000' }}>{week.totalHours.toFixed(1)} hrs</span>
                          <ChevronRight className="w-4 h-4" style={{ color: '#000000', opacity: 0.4 }} />
                        </div>
                      </div>
                      <div className="flex items-center gap-2 mb-1.5">
                        <div className="flex-1 rounded-full overflow-hidden" style={{ height: '5px', background: '#e2e8f0' }}>
                          <div className="h-full rounded-full transition-all duration-500" style={{ width: `${wp}%`, background: week.hasViolation ? '#ef4444' : week.hasPotentialViolation || over || warn ? '#f59e0b' : '#10b981' }} />
                        </div>
                        <span className="text-xs tabular-nums w-7 text-right" style={{ color: '#000000' }}>{wp.toFixed(0)}%</span>
                      </div>
                      <p className="text-xs" style={{ color: '#000000' }}>{week.weekLabel}</p>
                      {violationDesc && (
                        <div className="flex items-start gap-1.5 mt-1.5">
                          <AlertTriangle className="w-3 h-3 shrink-0 mt-0.5" style={{ color: '#dc2626' }} />
                          <p className="text-xs" style={{ color: '#000000' }}>{violationDesc}</p>
                        </div>
                      )}
                    </button>
                  );
                })}
                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <div className="rounded-xl p-3" style={{ background: '#f8fafc', border: '1px solid #f1f5f9' }}>
                    <p className="text-xs uppercase tracking-wider mb-0.5" style={{ color: '#000000' }}>Total (4 weeks)</p>
                    <p className="text-sm font-semibold" style={{ color: '#000000' }}>{drawerTotal4.toFixed(1)} <span className="text-xs font-normal" style={{ color: '#000000' }}>hrs</span></p>
                  </div>
                  <div className="rounded-xl p-3" style={{ background: '#f8fafc', border: '1px solid #f1f5f9' }}>
                    <p className="text-xs uppercase tracking-wider mb-0.5" style={{ color: '#000000' }}>Average/Week</p>
                    <p className="text-sm font-semibold" style={{ color: '#000000' }}>{drawerAvg4.toFixed(1)} <span className="text-xs font-normal" style={{ color: '#000000' }}>hrs</span></p>
                  </div>
                </div>
                </div>
              </div>
            )}

            {/* ── DETAIL VIEW body — 5 compliance rules for selected week ── */}
            {drawerWeekIdx !== null && (() => {
              const w = drawerRotation4Weeks[drawerWeekIdx];
              const realEntries = workEntries.filter(e => e.weekOf === w.weekOf && !e.isDayOff);
              const sc = w.scenarioOffset !== undefined ? PAST_SCENARIOS[w.scenarioOffset] : undefined;
              // Fall back to scenario entries when no real data for past weeks
              const wEntries = realEntries.length > 0
                ? realEntries
                : (sc ? generateScenarioEntries(w.weekOf, sc) : []);
              const wTotalHours = wEntries.reduce((s, e) => s + (e.totalHours || 0), 0);
              const wWorkedDays = new Set(wEntries.map(e => e.date)).size;
              const wMaxShift   = wEntries.reduce((max, e) => Math.max(max, e.totalHours || 0), 0);
              const wSorted     = [...wEntries].filter(e => e.checkInTime && e.checkOutTime)
                .sort((a, b) => (a.date + a.checkInTime! < b.date + b.checkInTime! ? -1 : 1));

              const r1: CompRule = (() => {
                if (drawerAvg4 > 80) return { label: 'Max 80 hours/week (4-week rolling average)', status: 'fail', detail: `4-week avg: ${drawerAvg4.toFixed(1)} hrs/wk — confirmed violation` };
                if (wTotalHours > 80) {
                  if (w.isSubmitted) return { label: 'Max 80 hours/week (4-week rolling average)', status: 'pass', detail: `This week: ${wTotalHours.toFixed(1)} hrs · 4-week avg: ${drawerAvg4.toFixed(1)} hrs/wk — within limit` };
                  return { label: 'Max 80 hours/week (4-week rolling average)', status: 'warn', detail: `This week: ${wTotalHours.toFixed(1)} hrs — above per-week average (4-week avg: ${drawerAvg4.toFixed(1)} hrs/wk)` };
                }
                if (drawerAvg4 > 75 && !w.isSubmitted) return { label: 'Max 80 hours/week (4-week rolling average)', status: 'warn', detail: `4-week avg: ${drawerAvg4.toFixed(1)} hrs/wk — approaching 80h limit` };
                return { label: 'Max 80 hours/week (4-week rolling average)', status: 'pass', detail: `4-week avg: ${drawerAvg4.toFixed(1)} hrs/wk · this week: ${wTotalHours.toFixed(1)} hrs` };
              })();

              const r2: CompRule = wWorkedDays >= 7
                ? { label: '1 day off in 7', status: 'fail', detail: 'No day off — 1 required per 7-day period' }
                : { label: '1 day off in 7', status: 'pass', detail: `${7 - wWorkedDays} day${7 - wWorkedDays !== 1 ? 's' : ''} off this week` };

              const r3: CompRule = (() => {
                if (wMaxShift > 24) return { label: 'Max 24-hour continuous duty', status: 'fail', detail: `${wMaxShift.toFixed(1)} hrs logged — over limit` };
                if (wMaxShift >= 20) return { label: 'Max 24-hour continuous duty', status: 'warn', detail: `${wMaxShift.toFixed(1)} hrs logged (approaching limit)` };
                return { label: 'Max 24-hour continuous duty', status: 'pass', detail: wMaxShift > 0 ? `${wMaxShift.toFixed(1)} hrs max shift` : 'No shifts logged' };
              })();

              const r4: CompRule = (() => {
                const longShifts = wSorted.filter(e => (e.totalHours || 0) >= 16);
                if (longShifts.length === 0) return { label: '14-hour break after 24-hour call', status: 'pass', detail: 'No extended call this week' };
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
                if (shortest === Infinity) return { label: '14-hour break after 24-hour call', status: 'pass', detail: 'No next shift after extended call' };
                if (shortest < 14) return { label: '14-hour break after 24-hour call', status: 'fail', detail: `${shortest.toFixed(1)} hr break (need ≥14)` };
                return { label: '14-hour break after 24-hour call', status: 'pass', detail: `${shortest.toFixed(1)} hr break after extended call` };
              })();

              const r5: CompRule = (() => {
                if (wMaxShift > 28) return { label: 'Max 28-hour shift (with 4-hour handoff)', status: 'fail', detail: `${wMaxShift.toFixed(1)} hrs — over 28-hr limit` };
                if (wMaxShift >= 24) return { label: 'Max 28-hour shift (with 4-hour handoff)', status: 'warn', detail: `${wMaxShift.toFixed(1)} hrs — handoff window only` };
                return { label: 'Max 28-hour shift (with 4-hour handoff)', status: 'pass', detail: wMaxShift > 0 ? `${wMaxShift.toFixed(1)} hrs max shift` : 'No shifts logged' };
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
                <div className="flex-1 overflow-y-auto px-5 py-4 space-y-2">
                  {wRules.map((rule, i) => {
                    const isPass = rule.status === 'pass';
                    const isWarn = rule.status === 'warn';
                    const isFail = rule.status === 'fail';
                    return (
                      <div key={i} className="flex items-start gap-3 py-2.5">
                        <div className="shrink-0 mt-0.5">
                          {isPass && (
                            <div className="w-5 h-5 rounded-full flex items-center justify-center" style={{ background: '#15803d' }}>
                              <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
                                <path d="M2.5 5.5l2 2 4-4" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                              </svg>
                            </div>
                          )}
                          {isWarn && (
                            <div className="w-5 h-5 rounded-full flex items-center justify-center" style={{ background: '#b45309' }}>
                              <span style={{ color: 'white', fontSize: '12px', fontWeight: 700, lineHeight: 1 }}>!</span>
                            </div>
                          )}
                          {isFail && (
                            <div className="w-5 h-5 rounded-full flex items-center justify-center" style={{ background: '#dc2626' }}>
                              <span style={{ color: 'white', fontSize: '12px', fontWeight: 700, lineHeight: 1 }}>!</span>
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium leading-snug" style={{ color: '#000000' }}>{rule.label}</p>
                          {!isPass && (
                            <p className="text-sm mt-0.5" style={{ color: '#475569' }}>{rule.detail}</p>
                          )}
                          {(isFail || isWarn) && (
                            <button
                              onClick={navigateToWeek}
                              className="flex items-center gap-1 mt-1.5 text-xs"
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
              );
            })()}
          </div>
        </div>,
        document.getElementById('mobile-frame-container') ?? document.body
      )}


      {/* ── ACGME compliance tracker (editable + submitted weeks) ──────────── */}
      {!isReadOnlyWeek && (
        <div className="mb-4 rounded-2xl bg-white p-4" style={{ border: '1px solid #e2e8f0' }}>
          <div className="mb-3">
            <p className="text-xs uppercase tracking-wider" style={{ color: '#475569', fontWeight: 600 }}>
              ACGME · This Week
            </p>
          </div>
          <div className="space-y-2">
            {compRules.map((rule, i) => {
              const isFail = rule.status === 'fail';
              const isWarn = rule.status === 'warn';
              const isPass = rule.status === 'pass';
              const hideDetailWhenPass = i === 3 || i === 4;
              const isConfirmed = isFail && displayIsSubmitted && !isEditingSubmittedWeek;
              return (
                <div key={i} className="flex items-start gap-2.5">
                  <div className="w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                    style={{ background: isFail ? '#dc2626' : isWarn ? '#b45309' : '#15803d' }}>
                    {isPass
                      ? <span style={{ color: 'white', fontSize: '9px', fontWeight: 700, lineHeight: 1 }}>✓</span>
                      : <span style={{ color: 'white', fontSize: '10px', fontWeight: 700, lineHeight: 1 }}>!</span>
                    }
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm" style={{ color: '#000000', fontWeight: isFail || isWarn ? 600 : 400 }}>{rule.label}</p>
                      {isConfirmed && (
                        <span className="text-xs px-1.5 py-0.5 rounded-full" style={{ background: '#fee2e2', color: '#000000', fontWeight: 600 }}>
                          Violation
                        </span>
                      )}
                    </div>
                    {!(hideDetailWhenPass && isPass) && (
                      <p className="text-sm mt-0.5" style={{ color: '#475569' }}>{rule.detail}</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Submit button ────────────────────────────────────────────────── */}
      {!isReadOnlyWeek && (
        <div className="pb-4">
          <button onClick={handleSubmit}
            className="w-full py-4 px-6 rounded-xl font-semibold flex items-center justify-center gap-3 transition-all duration-200 text-white hover:shadow-xl hover:scale-[1.01] active:scale-[0.99]"
            style={{ background: '#1b3950', boxShadow: '0 4px 14px rgba(27,57,80,0.35)' }}>
            <Send className="w-4 h-4" />
            {isEditingSubmittedWeek ? 'Re-submit Timesheet' : 'Review & Submit'}
          </button>
        </div>
      )}

      {/* ── Submit confirmation modal ──────────────────────────────────── */}
      {showNotesModal && createPortal(
        <div className={`absolute inset-0 z-[200] bg-slate-900/50 backdrop-blur-sm flex ${isMobileView ? 'items-end justify-center' : 'items-center justify-center p-6'}`}>
          <div className={`bg-white shadow-2xl w-full flex flex-col ${isMobileView ? 'rounded-t-2xl' : 'max-w-lg rounded-2xl max-h-[90vh]'}`} style={isMobileView ? { maxHeight: 'calc(100% - 64px)' } : {}}>

            {/* ── Fixed header ─────────────────────────────────────────── */}
            <div className="px-5 pt-5 pb-4 border-b border-slate-100 shrink-0">
              <div className="flex items-center justify-between">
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
              <div className="flex items-center gap-3 mt-3">
                <div className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 flex items-center justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-wide" style={{ color: '#000000' }}>Total hours</p>
                    <p className="font-semibold text-lg" style={{ color: '#000000' }}>{totalWeekHours.toFixed(1)} <span className="text-sm font-normal" style={{ color: '#000000' }}>hrs</span></p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs uppercase tracking-wide" style={{ color: '#000000' }}>Entries</p>
                    <p className="font-semibold text-lg" style={{ color: '#000000' }}>{entriesLogged}<span className="text-sm font-normal" style={{ color: '#000000' }}> logged</span></p>
                  </div>
                </div>
              </div>
            </div>

            {/* ── Scrollable body ──────────────────────────────────────── */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">

              {/* ── Condensed per-day summary ────────────────────────── */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#000000' }}>This Week's Hours</p>
                  <button
                    onClick={closeModal}
                    className="flex items-center gap-1 px-3 min-h-[44px] rounded-lg text-xs border border-slate-200 bg-white hover:bg-slate-50 transition-colors"
                    style={{ color: '#000000' }}
                  >
                    <Pencil className="w-2.5 h-2.5" /> Edit
                  </button>
                </div>
                <div className="rounded-xl border border-slate-200 overflow-hidden divide-y divide-slate-100">
                  {weekDays.flatMap(day => {
                    const dayLabel = `${day.date.toLocaleDateString('en-US', { weekday: 'short' })} ${day.date.getDate()}`;
                    if (day.entries.length === 0) {
                      return [(
                        <div key={day.dateString} className="px-3 py-2.5 flex items-center gap-2 bg-slate-50">
                          <div className="shrink-0 w-12">
                            <p className="text-sm font-medium" style={{ color: '#000000' }}>{dayLabel}</p>
                          </div>
                          <p className="text-sm italic flex-1" style={{ color: '#000000' }}>No entry</p>
                          <p className="text-sm" style={{ color: '#000000' }}>—</p>
                        </div>
                      )];
                    }
                    return day.entries.map((entry, idx) => (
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
                        {/* Assignment + time */}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate" style={{ color: '#000000' }}>
                            {entry.assignment || entry.rotation}
                          </p>
                          <p className="text-sm font-mono mt-0.5" style={{ color: '#000000' }}>
                            {fmt12(entry.checkInTime)}{entry.checkOutTime ? ` – ${fmt12(entry.checkOutTime)}` : ' – ?'}
                          </p>
                        </div>
                        {/* Per-entry hours + type */}
                        <div className="shrink-0 flex flex-col items-end gap-1">
                          <p className="text-sm font-semibold" style={{ color: '#000000' }}>
                            {(entry.totalHours ?? 0).toFixed(1)}<span className="text-xs font-normal" style={{ color: '#000000' }}>h</span>
                          </p>
                          <span className="text-xs px-1.5 py-0.5 rounded-md" style={{ background: '#f1f5f9', color: '#000000' }}>
                            {entry.shiftType || 'Standard'}
                          </span>
                        </div>
                      </div>
                    ));
                  })}
                </div>
              </div>

              {/* ── Overnight note ──────────────────────────────────── */}
              {weekEntries.some(e => e.checkInTime && e.checkOutTime && isCrossMidnight(e.checkInTime, e.checkOutTime)) && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                  <div className="flex items-center gap-2 mb-1.5">
                    <Sunrise className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <p className="text-sm font-semibold" style={{ color: '#000000' }}>Includes overnight shifts</p>
                  </div>
                  <p className="text-sm" style={{ color: '#000000' }}>
                    {weekEntries.filter(e => e.checkInTime && e.checkOutTime && isCrossMidnight(e.checkInTime, e.checkOutTime)).length} shift(s) span midnight and are split across two days.
                  </p>
                </div>
              )}

              {/* ── ACGME compliance summary ─────────────────────────── */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: '#000000' }}>ACGME Compliance</p>
                <div className="rounded-xl border border-slate-200 overflow-hidden divide-y divide-slate-100">
                  {compRules.map((rule, i) => {
                    const isFail = rule.status === 'fail';
                    const isWarn = rule.status === 'warn';
                    const isPass = rule.status === 'pass';
                    return (
                      <div key={i} className={`flex items-center gap-3 px-3 py-2.5 ${isFail ? 'bg-red-50' : isWarn ? 'bg-amber-50' : 'bg-white'}`}>
                        <div className="w-4 h-4 rounded-full flex items-center justify-center shrink-0"
                          style={{ background: isFail ? '#dc2626' : isWarn ? '#b45309' : '#15803d' }}>
                          {isPass
                            ? <span style={{ color: 'white', fontSize: '8px', fontWeight: 700 }}>✓</span>
                            : <span style={{ color: 'white', fontSize: '9px', fontWeight: 700 }}>!</span>}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm" style={{ color: '#000000', fontWeight: isFail || isWarn ? 600 : 400 }}>{rule.label}</p>
                          {!isPass && <p className="text-sm mt-0.5" style={{ color: '#000000' }}>{rule.detail}</p>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* ── Hours notices + required reason (amber, only if violation) ── */}
              {violations.length > 0 ? (
                <div className="rounded-xl border border-amber-200 overflow-hidden">
                  {/* Friendly header */}
                  <div className="flex items-start gap-2.5 px-4 py-3 bg-amber-50 border-b border-amber-100">
                    <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-semibold" style={{ color: '#000000' }}>Response required</p>
                      <p className="text-sm mt-0.5" style={{ color: '#000000' }}>
                        Hours logged this week exceed the per-week average the program allows. This is not a confirmed violation, but if a similar pattern continues through the review period it may become one.
                      </p>
                    </div>
                  </div>
                  {/* Reason + explanation */}
                  <div className="px-4 py-3 bg-white space-y-2.5">
                    <div>
                      <label className="block text-sm font-medium mb-1.5" style={{ color: '#000000' }}>
                        Reason <span style={{ color: '#000000' }}>*</span>
                      </label>
                      <div className="relative">
                        <select
                          value={violationReason}
                          onChange={e => setViolationReason(e.target.value)}
                          className="w-full appearance-none px-3 py-2.5 pr-8 border rounded-xl text-sm bg-white focus:outline-none focus:ring-1 focus:ring-slate-300/50 border-slate-200"
                          style={{
                            color: violationReason ? '#000000' : '#475569',
                          }}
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
                        Brief explanation <span style={{ color: '#000000' }}>*</span>
                      </label>
                      <textarea
                        value={violationComment}
                        onChange={e => setViolationComment(e.target.value)}
                        placeholder="e.g. Continuity of care for a complex patient..."
                        rows={3}
                        className="w-full p-3 border border-slate-200 rounded-xl text-sm bg-slate-50/60 focus:outline-none focus:ring-1 focus:ring-slate-300/50 resize-none placeholder:text-slate-500"
                        style={{ color: '#000000' }}
                      />
                    </div>
                  </div>
                </div>
              ) : null}

              {/* ─�� Optional note to coordinator ────────────────���────── */}
              <div className="rounded-xl border border-slate-200 overflow-hidden">
                <button
                  onClick={() => setShowNoteInput(v => !v)}
                  className="flex items-center gap-2 w-full px-4 py-3 text-left hover:bg-slate-50 transition-colors"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="text-sm flex-1" style={{ color: '#000000' }}>Note to program coordinator</span>
                  <span className="text-xs px-1.5 py-0.5 rounded bg-slate-200" style={{ color: '#000000' }}>optional</span>
                  <ChevronDown className={`w-3.5 h-3.5 text-slate-400 ml-1 transition-transform duration-200 ${showNoteInput ? 'rotate-180' : ''}`} />
                </button>
                {showNoteInput && (
                  <div className="px-4 pb-3 border-t border-slate-100">
                    <textarea
                      value={programCoordinatorNotes}
                      onChange={e => setProgramCoordinatorNotes(e.target.value)}
                      placeholder="E.g. emergency coverage, attending request..."
                      rows={3}
                      className="w-full mt-3 p-3 border border-slate-200 rounded-xl text-sm bg-slate-50 focus:outline-none focus:ring-1 focus:ring-[#00548B]/30 resize-none placeholder:text-slate-500"
                      style={{ color: '#000000' }}
                      autoFocus
                    />
                  </div>
                )}
              </div>
            </div>

            {/* ── Fixed footer — attestation + actions ─────────────────── */}
            <div className="px-5 pt-3 pb-5 border-t border-slate-100 shrink-0 space-y-3">
              {/* Attestation */}
              <label className="flex items-start gap-3 cursor-pointer">
                <div className="mt-0.5 shrink-0">
                  <input
                    type="checkbox"
                    checked={attestationChecked}
                    onChange={e => setAttestationChecked(e.target.checked)}
                    className="sr-only"
                  />
                  <div
                    className="w-4.5 h-4.5 rounded border-2 flex items-center justify-center transition-all"
                    style={{
                      width: 18, height: 18,
                      borderColor: attestationChecked ? '#1b3950' : '#cbd5e1',
                      background: attestationChecked ? '#1b3950' : 'white',
                    }}
                  >
                    {attestationChecked && <Check className="w-2.5 h-2.5 text-white" />}
                  </div>
                </div>
                <p className="text-sm leading-relaxed" style={{ color: '#000000' }}>
                  I confirm that the entries above accurately reflect the hours I worked during this period to the best of my knowledge.
                </p>
              </label>
              {/* Buttons */}
              <div className="flex gap-3">
                <button onClick={closeModal}
                  className="flex-1 py-3 bg-slate-100 rounded-xl text-sm hover:bg-slate-200 transition-colors" style={{ color: '#000000' }}>
                  Dismiss
                </button>
                <button
                  onClick={handleConfirmSubmit}
                  disabled={!attestationChecked || (violations.length > 0 && (!violationReason || !violationComment.trim()))}
                  className="flex-1 py-3 text-white rounded-xl text-sm transition-all flex items-center justify-center gap-2"
                  style={{
                    background: (!attestationChecked || (violations.length > 0 && (!violationReason || !violationComment.trim()))) ? '#6b7280' : '#1b3950',
                    cursor: (!attestationChecked || (violations.length > 0 && (!violationReason || !violationComment.trim()))) ? 'not-allowed' : 'pointer',
                  }}
                >
                  <Send className="w-4 h-4" /> Review & Submit
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.getElementById('mobile-frame-container') ?? document.body
      )}
    </div>
  );
}
