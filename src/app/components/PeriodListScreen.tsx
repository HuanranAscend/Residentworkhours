import { useState } from 'react';
import { CheckCircle, AlertCircle, HelpCircle, ChevronDown } from 'lucide-react';

// ── Types ─────────────────────────────────────────────────────────────────────
type RuleStatus = 'compliant' | 'potential' | 'violation';

type Rule = {
  label: string;
  detail: string;
  status: RuleStatus;
};

type DayEntry = {
  hours: number | null;
  isDayOff?: boolean;
};

type WeekStrip = {
  label: string;       // "Week 1"
  start: string;       // "Apr 28"
  end: string;         // "May 3"
  totalHours: number;
  isSubmitted: boolean;
  // 7 entries: Sun=0 … Sat=6
  days: DayEntry[];
};

type Period = {
  id: string;
  isCurrent: boolean;
  start: string;
  end: string;
  rotation: string;
  avgHours: number;
  violationCount: number;
  potentialCount: number;
  rules: Rule[];
  weeks: WeekStrip[];
};

// ── Demo data ─────────────────────────────────────────────────────────────────
const PERIODS: Period[] = [
  {
    id: 'p1',
    isCurrent: true,
    start: '28 Apr 2026',
    end: '25 May 2026',
    rotation: 'NICU / Internal Medicine',
    avgHours: 82,
    violationCount: 0,
    potentialCount: 1,
    rules: [
      { label: 'Max 80h/week avg',        status: 'potential',  detail: '82.0h avg'               },
      { label: '1 day off in 7',           status: 'compliant',  detail: '1.0 days off recorded'   },
      { label: 'Max 24h continuous duty',  status: 'compliant',  detail: '14.0h longest shift'     },
      { label: '14h break after 24h call', status: 'compliant',  detail: 'No 24h calls'            },
      { label: '8h break after work period', status: 'compliant', detail: 'No consecutive shifts'  },
    ],
    weeks: [
      {
        label: 'Week 1', start: 'Apr 28', end: 'May 3', totalHours: 68, isSubmitted: true,
        days: [
          { hours: null }, { hours: 12 }, { hours: 11 }, { hours: 10 }, { hours: 12 }, { hours: 13 }, { hours: 10 },
        ],
      },
      {
        label: 'Week 2', start: 'May 4', end: 'May 10', totalHours: 35, isSubmitted: true,
        days: [
          { hours: null }, { hours: 8 }, { hours: 7 }, { hours: 7 }, { hours: 7 }, { hours: 6 }, { hours: null },
        ],
      },
      {
        label: 'Week 3', start: 'May 11', end: 'May 17', totalHours: 84, isSubmitted: true,
        days: [
          { hours: null }, { hours: 14 }, { hours: 14 }, { hours: 14 }, { hours: 14 }, { hours: 14 }, { hours: 14 },
        ],
      },
      {
        label: 'Week 4', start: 'May 18', end: 'May 25', totalHours: 84, isSubmitted: false,
        days: [
          { hours: null }, { hours: 12 }, { hours: 12 }, { hours: 13 }, { hours: 12 }, { hours: 14 }, { hours: 21 },
        ],
      },
    ],
  },
  {
    id: 'p2',
    isCurrent: false,
    start: '31 Mar 2026',
    end: '27 Apr 2026',
    rotation: 'Night Float',
    avgHours: 82,
    violationCount: 2,
    potentialCount: 0,
    rules: [
      { label: 'Max 80h/week avg',        status: 'violation',  detail: '82.0h avg'               },
      { label: '1 day off in 7',           status: 'violation',  detail: '0 days off recorded'     },
      { label: 'Max 24h continuous duty',  status: 'compliant',  detail: '13.0h longest shift'     },
      { label: '14h break after 24h call', status: 'compliant',  detail: 'No 24h calls'            },
      { label: '8h break after work period', status: 'compliant', detail: 'No consecutive shifts'  },
    ],
    weeks: [
      {
        label: 'Week 1', start: 'Mar 31', end: 'Apr 6', totalHours: 82, isSubmitted: true,
        days: [
          { hours: 12 }, { hours: 12 }, { hours: 12 }, { hours: 12 }, { hours: 12 }, { hours: 11 }, { hours: 11 },
        ],
      },
      {
        label: 'Week 2', start: 'Apr 7', end: 'Apr 13', totalHours: 86, isSubmitted: true,
        days: [
          { hours: 12 }, { hours: 13 }, { hours: 12 }, { hours: 13 }, { hours: 12 }, { hours: 12 }, { hours: 12 },
        ],
      },
      {
        label: 'Week 3', start: 'Apr 14', end: 'Apr 20', totalHours: 78, isSubmitted: true,
        days: [
          { hours: 11 }, { hours: 11 }, { hours: 11 }, { hours: 11 }, { hours: 12 }, { hours: 11 }, { hours: 11 },
        ],
      },
      {
        label: 'Week 4', start: 'Apr 21', end: 'Apr 27', totalHours: 82, isSubmitted: true,
        days: [
          { hours: 12 }, { hours: 12 }, { hours: 12 }, { hours: 12 }, { hours: 12 }, { hours: 11 }, { hours: 11 },
        ],
      },
    ],
  },
  {
    id: 'p3',
    isCurrent: false,
    start: '3 Mar 2026',
    end: '30 Mar 2026',
    rotation: 'Internal Medicine',
    avgHours: 71,
    violationCount: 0,
    potentialCount: 0,
    rules: [
      { label: 'Max 80h/week avg',        status: 'compliant',  detail: '71.0h avg'               },
      { label: '1 day off in 7',           status: 'compliant',  detail: '1.2 days off recorded'   },
      { label: 'Max 24h continuous duty',  status: 'compliant',  detail: '14.0h longest shift'     },
      { label: '14h break after 24h call', status: 'compliant',  detail: 'No 24h calls'            },
      { label: '8h break after work period', status: 'compliant', detail: 'No consecutive shifts'  },
    ],
    weeks: [
      {
        label: 'Week 1', start: 'Mar 3', end: 'Mar 9', totalHours: 70, isSubmitted: true,
        days: [
          { hours: null }, { hours: 14 }, { hours: 14 }, { hours: 14 }, { hours: 14 }, { hours: 14 }, { hours: null },
        ],
      },
      {
        label: 'Week 2', start: 'Mar 10', end: 'Mar 16', totalHours: 72, isSubmitted: true,
        days: [
          { hours: null }, { hours: 14 }, { hours: 14 }, { hours: 15 }, { hours: 14 }, { hours: 15 }, { hours: null },
        ],
      },
      {
        label: 'Week 3', start: 'Mar 17', end: 'Mar 23', totalHours: 70, isSubmitted: true,
        days: [
          { hours: null }, { hours: 14 }, { hours: 14 }, { hours: 14 }, { hours: 14 }, { hours: 14 }, { hours: null },
        ],
      },
      {
        label: 'Week 4', start: 'Mar 24', end: 'Mar 30', totalHours: 72, isSubmitted: true,
        days: [
          { hours: null }, { hours: 14 }, { hours: 15 }, { hours: 14 }, { hours: 15 }, { hours: 14 }, { hours: null },
        ],
      },
    ],
  },
  {
    id: 'p4',
    isCurrent: false,
    start: '3 Feb 2026',
    end: '2 Mar 2026',
    rotation: 'Emergency Medicine',
    avgHours: 68,
    violationCount: 0,
    potentialCount: 0,
    rules: [
      { label: 'Max 80h/week avg',        status: 'compliant',  detail: '68.0h avg'               },
      { label: '1 day off in 7',           status: 'compliant',  detail: '1.5 days off recorded'   },
      { label: 'Max 24h continuous duty',  status: 'compliant',  detail: '12.0h longest shift'     },
      { label: '14h break after 24h call', status: 'compliant',  detail: 'No 24h calls'            },
      { label: '8h break after work period', status: 'compliant', detail: 'No consecutive shifts'  },
    ],
    weeks: [
      {
        label: 'Week 1', start: 'Feb 3', end: 'Feb 9', totalHours: 60, isSubmitted: true,
        days: [
          { hours: null }, { hours: 12 }, { hours: 12 }, { hours: 12 }, { hours: 12 }, { hours: 12 }, { hours: null },
        ],
      },
      {
        label: 'Week 2', start: 'Feb 10', end: 'Feb 16', totalHours: 72, isSubmitted: true,
        days: [
          { hours: null }, { hours: 12 }, { hours: 12 }, { hours: 12 }, { hours: 12 }, { hours: 12 }, { hours: 12 },
        ],
      },
      {
        label: 'Week 3', start: 'Feb 17', end: 'Feb 23', totalHours: 68, isSubmitted: true,
        days: [
          { hours: null }, { hours: 12 }, { hours: 12 }, { hours: null, isDayOff: true }, { hours: 12 }, { hours: 12 }, { hours: 20 },
        ],
      },
      {
        label: 'Week 4', start: 'Feb 24', end: 'Mar 2', totalHours: 72, isSubmitted: true,
        days: [
          { hours: null }, { hours: 12 }, { hours: 12 }, { hours: 12 }, { hours: 12 }, { hours: 12 }, { hours: 12 },
        ],
      },
    ],
  },
];

// ── Helpers ───────────────────────────────────────────────────────────────────
const DOW = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const HOUR_LIMIT = 80 / 5; // 16h per day threshold for "over-limit" highlight

// ── Day circle ────────────────────────────────────────────────────────────────
function DayCircle({ entry, weekOverLimit }: { entry: DayEntry; weekOverLimit: boolean }) {
  const isEmpty   = entry.hours === null && !entry.isDayOff;
  const isDayOff  = entry.isDayOff === true;
  const isOver    = !isDayOff && entry.hours !== null && entry.hours > HOUR_LIMIT;

  let bg = 'transparent';
  let textColor = '#9ca3af';
  let label: string | null = null;

  if (isDayOff) {
    bg = '#dcfce7';
    textColor = '#16a34a';
    label = '—';
  } else if (entry.hours !== null) {
    if (isOver || weekOverLimit) {
      bg = '#fee2e2';
      textColor = '#dc2626';
    } else {
      bg = '#1b3950';
      textColor = '#ffffff';
    }
    label = String(entry.hours);
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
      <div style={{
        width: 28, height: 28, borderRadius: '50%',
        background: bg,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0,
      }}>
        {!isEmpty && (
          <span style={{ fontSize: 10, fontWeight: 500, color: textColor, lineHeight: 1 }}>
            {label}
          </span>
        )}
      </div>
      {entry.hours !== null && !isDayOff && (
        <span style={{ fontSize: 10, fontWeight: 400, color: '#9ca3af', lineHeight: 1 }}>
          {entry.hours}h
        </span>
      )}
      {isDayOff && (
        <span style={{ fontSize: 10, fontWeight: 400, color: '#16a34a', lineHeight: 1 }}>off</span>
      )}
      {isEmpty && <span style={{ fontSize: 10, color: 'transparent', lineHeight: 1 }}>·</span>}
    </div>
  );
}

// ── Weekly strip ──────────────────────────────────────────────────────────────
function WeekStrip({ week }: { week: WeekStrip }) {
  const overLimit = week.totalHours > 80;

  return (
    <div>
      {/* Header row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <div>
          <span style={{ fontSize: 13, fontWeight: 500, color: '#111827' }}>{week.label}</span>
          <span style={{ fontSize: 12, fontWeight: 400, color: '#9ca3af', marginLeft: 6 }}>
            {week.start} – {week.end}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{
            fontSize: 13, fontWeight: 500,
            color: overLimit ? '#dc2626' : '#111827',
          }}>
            {week.totalHours.toFixed(1)}h
          </span>
          <span style={{
            fontSize: 11, fontWeight: 400,
            color: week.isSubmitted ? '#16a34a' : '#9ca3af',
            background: week.isSubmitted ? '#f0fdf4' : '#f3f4f6',
            border: `0.5px solid ${week.isSubmitted ? '#bbf7d0' : '#e5e7eb'}`,
            borderRadius: 6,
            padding: '2px 7px',
          }}>
            {week.isSubmitted ? 'Submitted' : 'Unsubmitted'}
          </span>
        </div>
      </div>

      {/* DOW labels */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', marginBottom: 6 }}>
        {DOW.map(d => (
          <div key={d} style={{ display: 'flex', justifyContent: 'center' }}>
            <span style={{ fontSize: 10, fontWeight: 400, color: '#9ca3af' }}>{d}</span>
          </div>
        ))}
      </div>

      {/* Day circles */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)' }}>
        {week.days.map((day, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: 'center' }}>
            <DayCircle entry={day} weekOverLimit={overLimit} />
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Rule row ──────────────────────────────────────────────────────────────────
function RuleItem({ rule }: { rule: Rule }) {
  const icon =
    rule.status === 'violation' ? (
      <AlertCircle size={15} color="#dc2626" strokeWidth={2} />
    ) : rule.status === 'potential' ? (
      <HelpCircle size={15} color="#d97706" strokeWidth={2} />
    ) : (
      <CheckCircle size={15} color="#16a34a" strokeWidth={2} />
    );

  const bg =
    rule.status === 'violation' ? '#fef2f2' :
    rule.status === 'potential' ? '#fffbeb' :
    'transparent';

  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, background: bg, borderRadius: 8, padding: '6px 8px', margin: '0 -8px' }}>
      <div style={{ marginTop: 1, flexShrink: 0 }}>{icon}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontSize: 12, fontWeight: 500, color: '#111827', margin: 0 }}>{rule.label}</p>
        <p style={{ fontSize: 11, fontWeight: 400, color: '#9ca3af', margin: '2px 0 0' }}>{rule.detail}</p>
      </div>
    </div>
  );
}

// ── Compliance pill ───────────────────────────────────────────────────────────
function CompliancePill({ period }: { period: Period }) {
  if (period.violationCount > 0) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', gap: 5,
        background: '#fef2f2', border: '0.5px solid #fecaca',
        borderRadius: 8, padding: '3px 9px',
      }}>
        <AlertCircle size={13} color="#dc2626" strokeWidth={2} />
        <span style={{ fontSize: 12, fontWeight: 500, color: '#dc2626' }}>
          {period.violationCount} violation{period.violationCount !== 1 ? 's' : ''}
        </span>
      </div>
    );
  }
  if (period.potentialCount > 0) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', gap: 5,
        background: '#fffbeb', border: '0.5px solid #fde68a',
        borderRadius: 8, padding: '3px 9px',
      }}>
        <HelpCircle size={13} color="#d97706" strokeWidth={2} />
        <span style={{ fontSize: 12, fontWeight: 500, color: '#d97706' }}>
          {period.potentialCount} potential
        </span>
      </div>
    );
  }
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 5,
      background: '#f0fdf4', border: '0.5px solid #bbf7d0',
      borderRadius: 8, padding: '3px 9px',
    }}>
      <CheckCircle size={13} color="#16a34a" strokeWidth={2} />
      <span style={{ fontSize: 12, fontWeight: 500, color: '#16a34a' }}>All compliant</span>
    </div>
  );
}

// ── Period card ───────────────────────────────────────────────────────────────
function PeriodCard({ period }: { period: Period }) {
  const hasIssue = period.violationCount > 0 || period.potentialCount > 0;
  const [expanded, setExpanded] = useState(hasIssue);

  return (
    <div style={{
      background: '#ffffff',
      borderRadius: 12,
      border: '0.5px solid #e5e7eb',
      overflow: 'hidden',
    }}>
      {/* Header */}
      <button
        onClick={() => setExpanded(v => !v)}
        style={{
          display: 'block', width: '100%', textAlign: 'left',
          padding: '14px 16px', background: 'transparent', border: 'none', cursor: 'pointer',
        }}
      >
        {/* Row 1: tag + compliance + chevron */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {/* Current / Past pill */}
            <span style={{
              fontSize: 11, fontWeight: 500,
              borderRadius: 8, padding: '2px 8px',
              background: period.isCurrent ? '#eff6ff' : '#f3f4f6',
              color: period.isCurrent ? '#2563eb' : '#6b7280',
              border: `0.5px solid ${period.isCurrent ? '#bfdbfe' : '#e5e7eb'}`,
            }}>
              {period.isCurrent ? 'Current' : 'Past'}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <CompliancePill period={period} />
            <ChevronDown
              size={16}
              color="#9ca3af"
              strokeWidth={1.8}
              style={{ transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s', flexShrink: 0 }}
            />
          </div>
        </div>

        {/* Row 2: Date range */}
        <p style={{ fontSize: 15, fontWeight: 500, color: '#111827', margin: '10px 0 0' }}>
          {period.start} – {period.end}
        </p>

        {/* Row 3: Rotation + avg hours */}
        <p style={{ fontSize: 12, fontWeight: 400, color: '#9ca3af', margin: '3px 0 0' }}>
          {period.rotation} · {period.avgHours}h/wk avg
        </p>
      </button>

      {/* Expanded body */}
      {expanded && (
        <div style={{ borderTop: '0.5px solid #f3f4f6' }}>
          {/* Rules section */}
          <div style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 12 }}>
            {period.rules.map((rule, i) => (
              <div key={i}>
                {i > 0 && (
                  <div style={{ borderTop: '0.5px solid #f3f4f6', marginBottom: 12 }} />
                )}
                <RuleItem rule={rule} />
              </div>
            ))}
          </div>

          {/* Weeks section */}
          <div style={{ borderTop: '0.5px solid #f3f4f6' }}>
            {period.weeks.map((week, i) => (
              <div key={i}>
                {i > 0 && <div style={{ borderTop: '0.5px solid #f3f4f6' }} />}
                <div style={{ padding: '14px 16px' }}>
                  <WeekStrip week={week} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Screen ────────────────────────────────────────────────────────────────────
export function PeriodListScreen() {
  return (
    <div style={{ background: '#f9fafb', minHeight: '100%', padding: '16px 16px 40px' }}>
      {/* Page header */}
      <div style={{ marginBottom: 16 }}>
        <p style={{ fontSize: 12, fontWeight: 500, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.06em', margin: 0 }}>
          MedHub
        </p>
        <h1 style={{ fontSize: 20, fontWeight: 500, color: '#111827', margin: '4px 0 0' }}>
          Work Hours
        </h1>
      </div>

      {/* Period cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {PERIODS.map(period => (
          <PeriodCard key={period.id} period={period} />
        ))}
      </div>
    </div>
  );
}
