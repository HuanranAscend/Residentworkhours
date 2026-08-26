import React, { useState } from 'react';
import { AlertCircle, CalendarX2, ChevronRight } from 'lucide-react';
import { WorkEntry } from '../contexts/AppContext';
import { IconCheck, IconAlert, IconQuestion } from './StatusIcons';

// ── Types ──────────────────────────────────────────────────────────────────────
type RuleStatus = 'compliant' | 'potential' | 'confirmed';

type ContextRef = {
  dateRange: string;
  text: string;
  openNote?: string;
  navigateDate?: string;
};

type PeriodRule = {
  label: string;
  status: RuleStatus;
  detail?: string;
  contexts?: ContextRef[];
  occurrences?: { text: string; navigateDate?: string }[];  // multiple incidents of the same violation
};

type DayEntry = {
  hours: number | null;
  isDayOff?: boolean;
  isAbsence?: boolean;
  absenceType?: 'vacation' | 'sick' | string;
  hasViolation?: boolean;
  outOfPeriod?: boolean;  // cell belongs to adjacent period — renders blank
};

type WeekData = {
  label: string;
  startDate: Date;
  totalHours: number;
  isSubmitted: boolean;
  days: DayEntry[];     // 7 entries: index 0=Mo … 6=Su
  isPartialRow?: boolean; // true for carry-over rows that don't count as timesheets
};

type Period = {
  id: string;
  start: Date;
  end: Date;
  isOpen: boolean;
  rotation: string;
  avgHoursPerWeek: number | null;
  rules: PeriodRule[];
  weeks: WeekData[];
};

// ── Date helpers ───────────────────────────────────────────────────────────────
function fmtDate(d: Date) {
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}
function fmtShort(d: Date) {
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}
function addDays(d: Date, n: number): Date {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

// ── Status icons ───────────────────────────────────────────────────────────────
const GreenCheck    = ({ size = 16 }: { size?: number }) => <IconCheck    size={size} />;
const RedX          = ({ size = 16 }: { size?: number }) => <IconAlert    size={size} />;
const AmberQuestion = ({ size = 16 }: { size?: number }) => <IconQuestion size={size} />;

function ChevronIcon({ up }: { up: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none"
      style={{ transform: up ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}>
      <path d="M4 6L8 10L12 6" stroke="#6b7280" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

// ── Rule row ───────────────────────────────────────────────────────────────────
function RuleRow({ rule, onDateClick }: { rule: PeriodRule; onDateClick?: (iso: string) => void }) {
  const isFail = rule.status === 'confirmed';
  const isWarn = rule.status === 'potential';
  const occCount = rule.occurrences ? rule.occurrences.length : 0;

  // Format each occurrence as "2 Apr" using navigateDate when available
  const occurrenceDates = rule.occurrences?.map(occ =>
    occ.navigateDate ? fmtShort(new Date(occ.navigateDate)) : occ.text.split(/\s[–-]\s/)[0].trim()
  );

  return (
    <div style={{ background: isFail ? '#fef2f2' : isWarn ? '#fffbeb' : 'transparent' }}>
      {/* Main row */}
      <div className="flex items-center gap-3 px-3 py-2.5">
        <div className="shrink-0">
          {rule.status === 'compliant' && <GreenCheck    size={16} />}
          {rule.status === 'potential' && <AmberQuestion size={16} />}
          {rule.status === 'confirmed' && <RedX          size={16} />}
        </div>
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <p className="text-sm" style={{ color: '#111827' }}>{rule.label}</p>
          {occCount > 1 && (
            <span className="text-xs px-1.5 py-0.5 rounded-full font-semibold shrink-0"
              style={{ background: '#fecaca', color: '#991b1b', lineHeight: 1.2 }}>
              ×{occCount}
            </span>
          )}
        </div>
      </div>

      {/* Occurrence dates — just the day, no extra info */}
      {isFail && occurrenceDates && occurrenceDates.length > 0 && (
        <div className="pb-3 flex flex-wrap gap-x-3 gap-y-1" style={{ paddingLeft: 43, paddingRight: 12 }}>
          {occurrenceDates.map((date, i) => (
            <button
              key={i}
              onClick={rule.occurrences![i].navigateDate && onDateClick
                ? () => onDateClick!(rule.occurrences![i].navigateDate!)
                : undefined}
              className="text-xs"
              style={{
                color: '#374151',
                background: 'none',
                border: 'none',
                padding: 0,
                cursor: rule.occurrences![i].navigateDate && onDateClick ? 'pointer' : 'default',
                textDecoration: rule.occurrences![i].navigateDate && onDateClick ? 'underline' : 'none',
                textDecorationColor: '#9ca3af',
                textUnderlineOffset: 2,
              }}
            >
              {date}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Lock icon (from Figma import) ──────────────────────────────────────────────
const LOCK_PATH = "M3 4V6H9V4C9 2.34375 7.65625 1 6 1C4.34375 1 3 2.34375 3 4ZM2 6V4C2 1.79063 3.79063 0 6 0C8.20937 0 10 1.79063 10 4V6C11.1031 6 12 6.89688 12 8V15C12 16.1031 11.1031 17 10 17H2C0.896875 17 0 16.1031 0 15V8C0 6.89688 0.896875 6 2 6ZM1 8V15C1 15.5531 1.44687 16 2 16H10C10.5531 16 11 15.5531 11 15V8C11 7.44687 10.5531 7 10 7H2C1.44687 7 1 7.44687 1 8Z";
function LockIcon({ size = 12, color = '#94a3b8' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={Math.round(size * 17 / 12)} viewBox="0 0 12 17" fill="none">
      <path d={LOCK_PATH} fill={color} />
    </svg>
  );
}

// ── Day circle ─────────────────────────────────────────────────────────────────
const DOW_LABELS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

// Beach lounger vacation icon (inline SVG, 20×20)
function VacationIcon() {
  const c = '#d97706';
  const w = '1.15';
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
      {/* Umbrella dome */}
      <path d="M1.5 9.5 Q10 1 18.5 9.5 Z" fill={c} opacity="0.85" />
      {/* Umbrella ribs */}
      <line x1="10" y1="2.5" x2="1.5" y2="9.5" stroke={c} strokeWidth={w} strokeLinecap="round"/>
      <line x1="10" y1="2.5" x2="18.5" y2="9.5" stroke={c} strokeWidth={w} strokeLinecap="round"/>
      <line x1="10" y1="2.5" x2="5.5" y2="9.2" stroke={c} strokeWidth={w} strokeLinecap="round"/>
      <line x1="10" y1="2.5" x2="14.5" y2="9.2" stroke={c} strokeWidth={w} strokeLinecap="round"/>
      {/* Pole */}
      <line x1="10" y1="9.5" x2="10.5" y2="16.5" stroke={c} strokeWidth={w} strokeLinecap="round"/>
      {/* Person head */}
      <circle cx="15.5" cy="12" r="1.4" fill={c}/>
      {/* Person body on lounger */}
      <path d="M7.5 14.5 L15 12.5" stroke={c} strokeWidth="2.2" strokeLinecap="round"/>
      {/* Lounger seat */}
      <path d="M5 16 L17 13.2" stroke={c} strokeWidth={w} strokeLinecap="round"/>
      {/* Lounger back */}
      <path d="M5 16 L4.2 12.8" stroke={c} strokeWidth={w} strokeLinecap="round"/>
      {/* Lounger legs */}
      <line x1="6.5" y1="16" x2="6" y2="18.2" stroke={c} strokeWidth={w} strokeLinecap="round"/>
      <line x1="16" y1="13.8" x2="17" y2="16.5" stroke={c} strokeWidth={w} strokeLinecap="round"/>
    </svg>
  );
}

// Sick / hospital-bed icon (inline SVG, 20×20)
function SickIcon() {
  const c = '#d97706';
  const w = '1.15';
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
      {/* Person head */}
      <circle cx="4.5" cy="6" r="1.8" fill={c} />
      {/* Headboard */}
      <path d="M1.5 8.5 L1.5 16" stroke={c} strokeWidth="2" strokeLinecap="round" />
      {/* Bed platform */}
      <rect x="1.5" y="13" width="14" height="3" rx="0.8" fill={c} opacity="0.25" stroke={c} strokeWidth={w} />
      {/* Inclined backrest */}
      <path d="M1.5 8.5 L1.5 13 L8 13" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
      {/* Person body (lying) */}
      <path d="M3 11 L11 11" stroke={c} strokeWidth="2.2" strokeLinecap="round" />
      {/* Footboard */}
      <path d="M15.5 11 L15.5 16" stroke={c} strokeWidth="1.8" strokeLinecap="round" />
      {/* IV stand pole */}
      <line x1="18" y1="2.5" x2="18" y2="16" stroke={c} strokeWidth={w} strokeLinecap="round" />
      {/* IV stand arm */}
      <line x1="16" y1="2.5" x2="19.5" y2="2.5" stroke={c} strokeWidth={w} strokeLinecap="round" />
      {/* IV bag */}
      <path d="M17 2.5 L17 6 Q17 7 18 7 Q19 7 19 6 L19 2.5 Z" fill={c} />
      {/* IV drip line */}
      <line x1="18" y1="7" x2="18" y2="9.5" stroke={c} strokeWidth="0.9" strokeLinecap="round" />
    </svg>
  );
}

// Leave of Absence icon — person walking toward exit door (inline SVG, 20×20)
function LoaIcon() {
  const c = '#d97706';
  const w = '1.15';
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
      {/* Person head */}
      <circle cx="5.5" cy="4.5" r="1.8" fill={c} />
      {/* Person body */}
      <path d="M5.5 6.5 L5.5 12" stroke={c} strokeWidth="1.8" strokeLinecap="round" />
      {/* Arms — one forward toward door */}
      <path d="M3.5 8.5 L5.5 8 L8.5 9" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
      {/* Legs — walking stride */}
      <path d="M5.5 12 L3.5 16.5" stroke={c} strokeWidth="1.5" strokeLinecap="round" />
      <path d="M5.5 12 L8 16" stroke={c} strokeWidth="1.5" strokeLinecap="round" />
      {/* Door frame */}
      <path d="M12 2.5 L12 17.5 L18 17.5 L18 2.5 Z" stroke={c} strokeWidth={w} strokeLinejoin="round" />
      {/* Door knob */}
      <circle cx="13.5" cy="10" r="0.8" fill={c} />
      {/* Arrow through door opening */}
      <path d="M9 10 L15 10" stroke={c} strokeWidth={w} strokeLinecap="round" />
      <path d="M13 8 L15 10 L13 12" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Away Conference icon — person at podium with presentation waves (inline SVG, 20×20)
function ConferenceIcon() {
  const c = '#d97706';
  const w = '1.15';
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
      {/* Person head */}
      <circle cx="9" cy="3.5" r="1.8" fill={c} />
      {/* Person body */}
      <path d="M9 5.5 L9 9.5" stroke={c} strokeWidth="1.6" strokeLinecap="round" />
      {/* Arms resting on podium */}
      <path d="M6.5 8 L11.5 8" stroke={c} strokeWidth={w} strokeLinecap="round" />
      {/* Podium (trapezoid) */}
      <path d="M5 9.5 L13 9.5 L11.5 17 L6.5 17 Z" stroke={c} strokeWidth={w} strokeLinejoin="round" fill={c} fillOpacity="0.12" />
      {/* Podium centre line */}
      <path d="M6.5 13 L11.5 13" stroke={c} strokeWidth="0.8" />
      {/* Speech / projection waves on right */}
      <path d="M15 6 Q17.5 8 15 10" stroke={c} strokeWidth={w} fill="none" strokeLinecap="round" />
      <path d="M16.5 4 Q20 7.5 16.5 12" stroke={c} strokeWidth="0.9" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function DayCircle({ day, dateNum, fullDate, showMonthLabel }: { day: DayEntry; dateNum: number; fullDate?: Date; showMonthLabel?: boolean }) {
  if (day.outOfPeriod) return <div style={{ minHeight: 44 }} />;
  const isOff        = !!day.isDayOff;
  const isAbsence    = !!day.isAbsence;
  const hasViolation = !!day.hasViolation;
  const monthLabel   = showMonthLabel && fullDate
    ? fullDate.toLocaleDateString('en-GB', { month: 'short' })
    : null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, minHeight: 44 }}>
      {/* Month abbreviation — shown when month changes */}
      <span style={{ fontSize: 9, fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase', color: '#94a3b8', lineHeight: 1, minHeight: 10 }}>
        {monthLabel ?? ''}
      </span>
      {/* Date number */}
      <span style={{ fontSize: 12, color: monthLabel ? '#275a90' : '#6b7280', fontWeight: monthLabel ? 600 : 400, lineHeight: 1 }}>
        {dateNum}
      </span>

      {/* Icon row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 16 }}>
        {isOff     && <CalendarX2 size={14} color="#94a3b8" strokeWidth={1.5} />}
        {isAbsence && (
          day.absenceType === 'sick'       ? <SickIcon /> :
          day.absenceType === 'loa'        ? <LoaIcon /> :
          day.absenceType === 'conference' ? <ConferenceIcon /> :
          <VacationIcon />
        )}
        {hasViolation && !isAbsence && !isOff && <AlertCircle size={13} color="#d97706" strokeWidth={1.5} />}
      </div>
    </div>
  );
}

// ── Week strip ─────────────────────────────────────────────────────────────────
function WeekStrip({ week, isPast }: { week: WeekData; isPast: boolean }) {
  const overLimit = week.totalHours > 80;
  const endDate   = addDays(week.startDate, 6);

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 14 }}>
        <div>
          <p style={{ fontSize: 15, fontWeight: 500, color: '#111827', margin: 0 }}>{week.label}</p>
          <p style={{ fontSize: 12, color: '#6b7280', margin: '3px 0 0' }}>
            {fmtShort(week.startDate)} – {fmtShort(endDate)}
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingTop: 2 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            {overLimit && (isPast ? <RedX size={14} /> : <AmberQuestion size={14} />)}
            <span style={{ fontSize: 15, fontWeight: 500, color: '#111827' }}>
              {week.totalHours.toFixed(1)}h
            </span>
          </div>
          <span style={{
            fontSize: 12,
            fontWeight: 400,
            color: '#475569',
            background: week.isSubmitted ? '#dcfce7' : '#f1f5f9',
            borderRadius: 9999,
            padding: '2px 6px',
            whiteSpace: 'nowrap',
          }}>
            {week.isSubmitted ? 'Submitted' : 'Unsubmitted'}
          </span>
        </div>
      </div>

      {/* DOW labels */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', marginBottom: 4 }}>
        {DOW_LABELS.map(d => (
          <div key={d} style={{ display: 'flex', justifyContent: 'center' }}>
            <span style={{ fontSize: 12, color: '#6b7280' }}>{d}</span>
          </div>
        ))}
      </div>

      {/* Circles */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)' }}>
        {week.days.map((day, i) => {
          const d = addDays(week.startDate, i);
          return (
            <div key={i} style={{ display: 'flex', justifyContent: 'center' }}>
              <DayCircle
                day={day}
                dateNum={d.getDate()}
                fullDate={d}
                showMonthLabel={d.getDate() === 1}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Period card ────────────────────────────────────────────────────────────────
function PeriodCard({ period, onDateClick }: { period: Period; onDateClick?: (iso: string) => void }) {
  const confirmedCount  = period.rules.reduce((sum, r) => {
    if (r.status !== 'confirmed') return sum;
    return sum + (r.occurrences ? r.occurrences.length : 1);
  }, 0);
  const potentialCount  = period.rules.filter(r => r.status === 'potential').length;
  const isCompliant     = confirmedCount === 0 && potentialCount === 0;
  const timesheetWeeks  = period.weeks.filter(w => !w.isPartialRow);
  const submittedCount  = timesheetWeeks.filter(w => w.isSubmitted).length;
  const [expanded, setExpanded] = useState(!isCompliant);

  return (
    <div className="bg-white w-full overflow-hidden"
      style={{ borderRadius: 16, border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>

      {/* Header */}
      <div
        role="button" tabIndex={0}
        onClick={() => setExpanded(e => !e)}
        onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') setExpanded(v => !v); }}
        className="w-full text-left cursor-pointer"
        style={{ padding: '17.5px 16px 16px' }}
      >
        <div className="flex items-center justify-between">
          <span className="inline-block text-[12px] font-medium uppercase px-2 py-0.5 rounded-[10px]"
            style={{
              background: period.isOpen ? '#eff6ff' : '#f1f5f9',
              color: period.isOpen ? '#2563eb' : '#64748b',
              letterSpacing: '0.08em',
            }}>
            {period.isOpen ? 'Current' : 'Past'}
          </span>

          <div className="flex items-center gap-1.5">
            {isCompliant && period.isOpen  && <span className="text-sm" style={{ color: '#64748b' }}>In progress</span>}
            {isCompliant && !period.isOpen && <><GreenCheck size={16} /><span className="text-sm" style={{ color: '#0f172a' }}>All compliant</span></>}
            {confirmedCount > 0 && <><RedX size={16} /><span className="text-sm" style={{ color: '#0f172a' }}>{confirmedCount} violation{confirmedCount !== 1 ? 's' : ''}</span></>}
            {confirmedCount === 0 && potentialCount > 0 && <><AmberQuestion size={16} /><span className="text-sm" style={{ color: '#0f172a' }}>{potentialCount} potential</span></>}
            <ChevronIcon up={expanded} />
          </div>
        </div>

        <p style={{ color: '#111827', fontSize: 16, marginTop: 8 }}>
          {fmtDate(period.start)} – {fmtDate(period.end)}
        </p>
        <p style={{ color: '#64748b', fontSize: 14, marginTop: 2 }}>
          {submittedCount} of {timesheetWeeks.length} timesheets submitted
        </p>
      </div>

      {/* Expanded body */}
      {expanded && (
        <div style={{ borderTop: '1px solid #f1f5f9' }}>

          {/* Rules */}
          <div>
            {period.rules.map((rule, i) => (
              <RuleRow key={i} rule={rule} onDateClick={onDateClick} />
            ))}
          </div>

          {/* Unified calendar grid */}
          {period.weeks.length > 0 && (
            <div style={{ borderTop: '1px solid #f1f5f9', padding: 16 }}>
              {/* DOW headers — shown once */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)' }}>
                  {DOW_LABELS.map(d => (
                    <div key={d} style={{ display: 'flex', justifyContent: 'center' }}>
                      <span style={{ fontSize: 12, color: '#6b7280' }}>{d}</span>
                    </div>
                  ))}
                </div>
                <div style={{ width: 32 }} />
              </div>
              {/* Week rows — no per-week headers */}
              {(() => {
                const seenMonths = new Set<number>();
                return period.weeks.map((week, i) => {
                const isClickable = !week.isPartialRow && !!onDateClick;
                const weekDateISO = week.startDate.toISOString().slice(0, 10);
                return (
                  <div
                    key={i}
                    onClick={isClickable ? () => onDateClick!(weekDateISO) : undefined}
                    style={{
                      paddingTop: i === 0 ? 14 : 4,
                      display: 'flex', alignItems: 'flex-start', gap: 4,
                      cursor: isClickable ? 'pointer' : 'default',
                      borderRadius: 8,
                      marginLeft: -6, marginRight: -6, paddingLeft: 6, paddingRight: 6,
                      transition: 'background 0.15s',
                    }}
                    onMouseEnter={e => { if (isClickable) (e.currentTarget as HTMLElement).style.background = '#f8fafc'; }}
                    onMouseLeave={e => { if (isClickable) (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
                  >
                    <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)' }}>
                      {week.days.map((day, j) => {
                        const d = addDays(week.startDate, j);
                        const monthKey = d.getFullYear() * 100 + d.getMonth();
                        const isFirstOfMonth = d.getDate() === 1;
                        const isFirstAppearance = !day.outOfPeriod && !seenMonths.has(monthKey);
                        if (!day.outOfPeriod) seenMonths.add(monthKey);
                        const showMonth = isFirstOfMonth || isFirstAppearance;
                        return (
                        <div key={j} style={{ display: 'flex', justifyContent: 'center' }}>
                          <DayCircle day={day} dateNum={d.getDate()} fullDate={d} showMonthLabel={showMonth} />
                        </div>
                        );
                      })}
                    </div>
                    <div style={{ width: 32, flexShrink: 0, paddingTop: 4, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 3 }}>
                      {week.totalHours > 0 && (
                        <span style={{ fontSize: 11, color: '#6b7280', fontWeight: 500 }}>{week.totalHours}h</span>
                      )}
                      {isClickable && !week.isSubmitted && (
                        <ChevronRight size={12} color="#cbd5e1" strokeWidth={2} />
                      )}
                    </div>
                  </div>
                );
              });
              })()}

              {/* Legend */}
              <div style={{ marginTop: 16, paddingTop: 12, borderTop: '1px solid #f1f5f9', display: 'flex', flexWrap: 'wrap', gap: '8px 16px' }}>
                {([
                  { icon: <CalendarX2 size={14} color="#94a3b8" strokeWidth={1.5} />, label: 'Day off' },
                  { icon: <AlertCircle size={14} color="#d97706" strokeWidth={1.5} />, label: 'Violation' },
                  { icon: <VacationIcon />, label: 'Vacation' },
                  { icon: <SickIcon />, label: 'Sick day' },
                  { icon: <LoaIcon />, label: 'Leave of Absence' },
                  { icon: <ConferenceIcon />, label: 'Away Conference' },
                ] as { icon: React.ReactNode; label: string }[]).map(({ icon, label }) => (
                  <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{icon}</span>
                    <span style={{ fontSize: 11, color: '#6b7280', whiteSpace: 'nowrap' }}>{label}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── Compute rules from live entries ────────────────────────────────────────────
function computeOpenRules(entries: WorkEntry[]): PeriodRule[] {
  const real = entries.filter(e => !e.isDayOff && e.checkOutTime);
  const totalH = real.reduce((s, e) => s + (e.totalHours || 0), 0);
  const avgH   = totalH / 4;

  const rule1: PeriodRule = avgH > 80
    ? { label: 'Max 80h/week avg', status: 'confirmed', detail: `${avgH.toFixed(1)}h avg` }
    : avgH > 70
      ? { label: 'Max 80h/week avg', status: 'potential', detail: `${avgH.toFixed(1)}h avg` }
      : { label: 'Max 80h/week avg', status: 'compliant', detail: avgH > 0 ? `${avgH.toFixed(1)}h avg` : 'No data yet' };

  const today = new Date();
  const sevenAgo = new Date(today); sevenAgo.setDate(today.getDate() - 6);
  const window7 = real.filter(e => { const d = new Date(e.date); return d >= sevenAgo && d <= today; });
  const workedDays = new Set(window7.map(e => e.date)).size;
  const totalWorkedDays = new Set(real.map(e => e.date)).size;
  const avgDaysOff = (28 - totalWorkedDays) / 4;
  const daysOffDetail = totalWorkedDays > 0 ? `${avgDaysOff.toFixed(1)} days off recorded` : 'No data yet';

  const rule2: PeriodRule = workedDays >= 7
    ? { label: '1 day off in 7', status: 'potential', detail: '0 days off recorded' }
    : { label: '1 day off in 7', status: 'compliant', detail: daysOffDetail };

  const maxShift = real.reduce((m, e) => Math.max(m, e.totalHours || 0), 0);
  const rule3: PeriodRule = maxShift > 24
    ? { label: 'Max 24h continuous duty', status: 'confirmed', detail: `${maxShift.toFixed(1)}h longest shift` }
    : { label: 'Max 24h continuous duty', status: 'compliant', detail: maxShift > 0 ? `${maxShift.toFixed(1)}h longest shift` : 'No data yet' };

  return [
    rule1, rule2, rule3,
    { label: '14h break after 24h call',  status: 'compliant', detail: 'No 24h calls' },
    { label: '8h break after work period', status: 'compliant', detail: 'No consecutive shifts' },
  ];
}

// ── Demo week data ─────────────────────────────────────────────────────────────
// All periods start on Tuesday; week grids start the preceding Sunday.
// Apr 28, 2026 = Tuesday  |  Mar 31 = Tuesday  |  Mar 3 = Tuesday  |  Feb 3 = Tuesday

const P1_WEEKS: WeekData[] = [
  {
    // Partial intro row — same calendar week as P2 Week 4; Mo–Th belong to P2, Fr–Su are P1 pre-period
    label: '', startDate: new Date(2026, 3, 20), // Mon Apr 20
    totalHours: 0, isSubmitted: false, isPartialRow: true,
    days: [
      { hours: null, outOfPeriod: true }, // Mo Apr 20 → P2
      { hours: null, outOfPeriod: true }, // Tu Apr 21 → P2
      { hours: null, outOfPeriod: true }, // We Apr 22 → P2
      { hours: null, outOfPeriod: true }, // Th Apr 23 → P2
      { hours: null },                    // Fr Apr 24 – pre-period (no entries)
      { hours: null },                    // Sa Apr 25 – pre-period
      { hours: null },                    // Su Apr 26 – pre-period
    ],
  },
  {
    label: 'Week 1', startDate: new Date(2026, 3, 27), // Mon Apr 27
    totalHours: 58, isSubmitted: true,
    days: [
      { hours: null, isDayOff: true }, // Mo Apr 27 – day off (0h)
      { hours: 12 },                   // Tu Apr 28 – period start
      { hours: 11 },                   // We Apr 29
      { hours: 10 },                   // Th Apr 30
      { hours: 12 },                   // Fr May 1
      { hours: 13 },                   // Sa May 2
      { hours: 5, isDayOff: true },    // Su Apr 26 – day off 5h
    ],
  },
  {
    label: 'Week 2', startDate: new Date(2026, 4, 4), // Mon May 4
    totalHours: 45, isSubmitted: true,
    days: [
      { hours: 8 },           // Mo May 4
      { hours: 7 },           // Tu May 5
      { hours: 7 },           // We May 6
      { hours: null, isAbsence: true, absenceType: 'sick' },       // Th May 7 – sick day
      { hours: 6 },                                                 // Fr May 8
      { hours: null, isAbsence: true, absenceType: 'vacation' },   // Sa May 9 – vacation
      { hours: 10 },          // Su May 3
    ],
  },
  {
    // ⚠ Potential violation — 83h exceeds 80h/week limit
    label: 'Week 3', startDate: new Date(2026, 4, 11), // Mon May 11
    totalHours: 83, isSubmitted: true,
    days: [
      { hours: 14 },          // Mo May 11
      { hours: 14 },          // Tu May 12
      { hours: 13 },          // We May 13
      { hours: 14 },          // Th May 14
      { hours: 14 },          // Fr May 15
      { hours: 14 },          // Sa May 16
      { hours: null },        // Su May 10
    ],
  },
  {
    label: 'Week 4', startDate: new Date(2026, 4, 18), // Mon May 18
    totalHours: 37, isSubmitted: false,
    days: [
      { hours: 12 },          // Mo May 18
      { hours: 13 },          // Tu May 19
      { hours: 12 },          // We May 20
      { hours: null },        // Th May 21 – not yet worked
      { hours: null },        // Fr May 22
      { hours: null },        // Sa May 23
      { hours: null },        // Su May 17
    ],
  },
];

const P2_WEEKS: WeekData[] = [
  {
    label: 'Week 1', startDate: new Date(2026, 2, 30), // Mon Mar 30
    totalHours: 90, isSubmitted: true,
    days: [
      { hours: 14 },                              // Mo Mar 30
      { hours: 12 },                              // Tu Mar 31 – period start
      { hours: null, isDayOff: true },            // We Apr 1
      { hours: 20, hasViolation: true },          // Th Apr 2 – overnight call (14h break violation next day)
      { hours: null, hasViolation: true },        // Fr Apr 3 – returned after only 6h (14h break violation)
      { hours: 20 },                              // Sa Apr 4
      { hours: 14 },                              // Su Mar 29
    ],
  },
  {
    label: 'Week 2', startDate: new Date(2026, 3, 6), // Mon Apr 6
    totalHours: 72, isSubmitted: true,
    days: [
      { hours: 12 },                              // Mo Apr 6
      { hours: 12 },                              // Tu Apr 7
      { hours: 12 },                              // We Apr 8
      { hours: 12 },                              // Th Apr 9
      { hours: 12 },                              // Fr Apr 10
      { hours: 12 },                              // Sa Apr 11
      { hours: null, isDayOff: true },            // Su Apr 5
    ],
  },
  {
    label: 'Week 3', startDate: new Date(2026, 3, 13), // Mon Apr 13
    totalHours: 76, isSubmitted: true,
    days: [
      { hours: 11 },                                                      // Mo Apr 13
      { hours: 11 },                                                      // Tu Apr 14
      { hours: null, isAbsence: true, absenceType: 'loa' },              // We Apr 15 – LOA
      { hours: null, isAbsence: true, absenceType: 'conference' },       // Th Apr 16 – Away Conference
      { hours: 11 },                                                      // Fr Apr 17
      { hours: 10 },                                                      // Sa Apr 18
      { hours: 11 },                                                      // Su Apr 12
    ],
  },
  {
    // Period ends Thu Apr 23 — Fr/Sa/Su are out of this period
    label: 'Week 4', startDate: new Date(2026, 3, 20), // Mon Apr 20
    totalHours: 48, isSubmitted: true,
    days: [
      { hours: 12 },                     // Mo Apr 20
      { hours: 12 },                     // Tu Apr 21
      { hours: 12 },                     // We Apr 22
      { hours: 12 },                     // Th Apr 23 — period ends
      { hours: null, outOfPeriod: true }, // Fr Apr 24 → next period
      { hours: null, outOfPeriod: true }, // Sa Apr 25 → next period
      { hours: null, outOfPeriod: true }, // Su Apr 26 → next period
    ],
  },
];

const P3_WEEKS: WeekData[] = [
  {
    label: 'Week 1', startDate: new Date(2026, 2, 2), // Mon Mar 2
    totalHours: 70, isSubmitted: true,
    days: [
      { hours: 14 },          // Mo Mar 2
      { hours: 14 },          // Tu Mar 3 – period start
      { hours: 14 },          // We Mar 4
      { hours: 14 },          // Th Mar 5
      { hours: 14 },          // Fr Mar 6
      { hours: null },        // Sa Mar 7
      { hours: null },        // Su Mar 1
    ],
  },
  {
    label: 'Week 2', startDate: new Date(2026, 2, 9), // Mon Mar 9
    totalHours: 72, isSubmitted: true,
    days: [
      { hours: 14 },          // Mo Mar 9
      { hours: 14 },          // Tu Mar 10
      { hours: 15 },          // We Mar 11
      { hours: 14 },          // Th Mar 12
      { hours: 15 },          // Fr Mar 13
      { hours: null },        // Sa Mar 14
      { hours: null },        // Su Mar 8
    ],
  },
  {
    label: 'Week 3', startDate: new Date(2026, 2, 16), // Mon Mar 16
    totalHours: 70, isSubmitted: true,
    days: [
      { hours: 14 },          // Mo Mar 16
      { hours: 14 },          // Tu Mar 17
      { hours: 14 },          // We Mar 18
      { hours: 14 },          // Th Mar 19
      { hours: 14 },          // Fr Mar 20
      { hours: null },        // Sa Mar 21
      { hours: null },        // Su Mar 15
    ],
  },
  {
    label: 'Week 4', startDate: new Date(2026, 2, 23), // Mon Mar 23
    totalHours: 72, isSubmitted: true,
    days: [
      { hours: 14 },          // Mo Mar 23
      { hours: 15 },          // Tu Mar 24
      { hours: 14 },          // We Mar 25
      { hours: 15 },          // Th Mar 26
      { hours: 14 },          // Fr Mar 27
      { hours: null },        // Sa Mar 28
      { hours: null },        // Su Mar 22
    ],
  },
];

const P4_WEEKS: WeekData[] = [
  {
    label: 'Week 1', startDate: new Date(2026, 1, 2), // Mon Feb 2
    totalHours: 60, isSubmitted: true,
    days: [
      { hours: 12 },          // Mo Feb 2
      { hours: 12 },          // Tu Feb 3 – period start
      { hours: 12 },          // We Feb 4
      { hours: 12 },          // Th Feb 5
      { hours: 12 },          // Fr Feb 6
      { hours: null },        // Sa Feb 7
      { hours: null },        // Su Feb 1
    ],
  },
  {
    label: 'Week 2', startDate: new Date(2026, 1, 9), // Mon Feb 9
    totalHours: 72, isSubmitted: true,
    days: [
      { hours: 12 },          // Mo Feb 9
      { hours: 12 },          // Tu Feb 10
      { hours: 12 },          // We Feb 11
      { hours: 12 },          // Th Feb 12
      { hours: 12 },          // Fr Feb 13
      { hours: 12 },          // Sa Feb 14
      { hours: null, isAbsence: true },   // Su Feb 8 – absence
    ],
  },
  {
    label: 'Week 3', startDate: new Date(2026, 1, 16), // Mon Feb 16
    totalHours: 68, isSubmitted: true,
    days: [
      { hours: 12 },                  // Mo Feb 16
      { hours: 12 },                  // Tu Feb 17
      { hours: null, isDayOff: true },// We Feb 18 – day off
      { hours: 12 },                  // Th Feb 19
      { hours: 12 },                  // Fr Feb 20
      { hours: 20 },                  // Sa Feb 21 – long call
      { hours: null },                // Su Feb 15
    ],
  },
  {
    label: 'Week 4', startDate: new Date(2026, 1, 23), // Mon Feb 23
    totalHours: 72, isSubmitted: true,
    days: [
      { hours: 12 },          // Mo Feb 23
      { hours: 12 },          // Tu Feb 24
      { hours: 12 },          // We Feb 25
      { hours: 12 },          // Th Feb 26
      { hours: 12 },          // Fr Feb 27
      { hours: 12 },          // Sa Feb 28
      { hours: null },        // Su Feb 22
    ],
  },
];

// ── Main export ────────────────────────────────────────────────────────────────
export function ReviewPeriodView({ workEntries, onDateClick }: {
  workEntries: WorkEntry[];
  onDateClick?: (isoDate: string) => void;
  calendarEntries?: WorkEntry[];
}) {
  const hasEntries = workEntries.some(e => !e.isDayOff && e.checkOutTime);
  const openRules  = hasEntries ? computeOpenRules(workEntries) : [
    { label: 'Max 80h/week avg',          status: 'potential' as RuleStatus, detail: '82.0h avg' },
    { label: '1 day off in 7',            status: 'compliant' as RuleStatus, detail: '1.0 days off recorded' },
    { label: 'Max 24h continuous duty',   status: 'compliant' as RuleStatus, detail: '14.0h longest shift' },
    { label: '14h break after 24h call',  status: 'compliant' as RuleStatus, detail: 'No 24h calls' },
    { label: '8h break after work period',status: 'compliant' as RuleStatus, detail: 'No consecutive shifts' },
  ];

  const periods: Period[] = [
    {
      id: 'p1',
      start: new Date(2026, 3, 28), end: new Date(2026, 4, 25),
      isOpen: true, rotation: 'NICU / Internal Medicine',
      avgHoursPerWeek: 82, rules: openRules, weeks: P1_WEEKS,
    },
    {
      id: 'p2',
      start: new Date(2026, 2, 31), end: new Date(2026, 3, 27),
      isOpen: false, rotation: 'Night Float', avgHoursPerWeek: 82,
      rules: [
        { label: 'Max 80h/week avg',          status: 'confirmed', detail: '82.0h avg' },
        { label: '1 day off in 7',            status: 'confirmed', detail: '0 days off recorded' },
        { label: 'Max 24h continuous duty',   status: 'compliant', detail: '13.0h longest shift' },
        { label: '14h break after 24h call',  status: 'confirmed', occurrences: [
          { text: 'Thu Apr 2 – Fri Apr 3 · Only 6h rest before next shift',  navigateDate: '2026-03-30' },
          { text: 'Mon Apr 7 – Tue Apr 8 · Only 4h rest before next shift',  navigateDate: '2026-04-06' },
          { text: 'Wed Apr 16 – Thu Apr 17 · Only 9h rest before next shift', navigateDate: '2026-04-13' },
        ]},
        { label: '8h break after work period',status: 'compliant', detail: 'No consecutive shifts' },
      ],
      weeks: P2_WEEKS,
    },
    {
      id: 'p3',
      start: new Date(2026, 2, 3), end: new Date(2026, 2, 30),
      isOpen: false, rotation: 'Internal Medicine', avgHoursPerWeek: 71,
      rules: [
        { label: 'Max 80h/week avg',          status: 'compliant', detail: '71.0h avg' },
        { label: '1 day off in 7',            status: 'compliant', detail: '1.2 days off recorded' },
        { label: 'Max 24h continuous duty',   status: 'compliant', detail: '14.0h longest shift' },
        { label: '14h break after 24h call',  status: 'compliant', detail: 'No 24h calls' },
        { label: '8h break after work period',status: 'compliant', detail: 'No consecutive shifts' },
      ],
      weeks: P3_WEEKS,
    },
    {
      id: 'p4',
      start: new Date(2026, 1, 3), end: new Date(2026, 2, 2),
      isOpen: false, rotation: 'Emergency Medicine', avgHoursPerWeek: 68,
      rules: [
        { label: 'Max 80h/week avg',          status: 'compliant', detail: '68.0h avg' },
        { label: '1 day off in 7',            status: 'compliant', detail: '1.5 days off recorded' },
        { label: 'Max 24h continuous duty',   status: 'compliant', detail: '12.0h longest shift' },
        { label: '14h break after 24h call',  status: 'compliant', detail: 'No 24h calls' },
        { label: '8h break after work period',status: 'compliant', detail: 'No consecutive shifts' },
      ],
      weeks: P4_WEEKS,
    },
  ];

  return (
    <div className="flex flex-col gap-3 p-4 pb-6">
      {periods.map(p => (
        <PeriodCard key={p.id} period={p} onDateClick={onDateClick} />
      ))}
    </div>
  );
}
