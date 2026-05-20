import { useMemo, useState } from 'react';
import { Layout } from '../components/Layout';
import { useApp, WorkEntry } from '../contexts/AppContext';
import { MonthlyOverview } from '../components/MonthlyOverview';
import { TimeInput24 } from '../components/TimeInput24';
import {
  CheckInSelectionForm,
  getAssignmentLabel,
  getSitesForAssignment,
  SCHEDULE_ASSIGNMENTS,
} from '../components/CheckInSelectionForm';
import {
  ChevronRight, ClipboardList, Users, Plus, X, Check,
  LayoutList, CalendarDays,
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';

// ── Helpers ──────────────────────────────────────────────────────────────────
function to12h(t: string): string {
  if (!t) return '';
  const [hStr, mStr] = t.split(':');
  let h = parseInt(hStr, 10);
  const m = mStr ?? '00';
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${h}:${m} ${ampm}`;
}

function toDateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function parseEntryDateKey(entry: WorkEntry): string {
  const d = new Date(entry.date);
  if (!isNaN(d.getTime())) return toDateKey(d);
  const parts = entry.date.split('/');
  if (parts.length === 3) return toDateKey(new Date(+parts[2], +parts[0] - 1, +parts[1]));
  return entry.date;
}

function getMondayOfWeek(date: Date): string {
  const d = new Date(date);
  const dow = d.getDay();
  d.setDate(d.getDate() - (dow === 0 ? 6 : dow - 1));
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

function calcHours(ci: string, co: string): number {
  const [ih, im] = ci.split(':').map(Number);
  const [oh, om] = co.split(':').map(Number);
  let h = oh - ih, m = om - im;
  if (m < 0) { h--; m += 60; }
  if (h < 0) h += 24;
  return h + m / 60;
}

function formatDayHeader(d: Date): string {
  return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}

const DEFAULT_ASSIGNMENT = SCHEDULE_ASSIGNMENTS[0].id;

// ── Entry row icon ────────────────────────────────────────────────────────────
function EntryIcon({ entry }: { entry: WorkEntry }) {
  const isGroup =
    entry.shiftType === 'Conference' ||
    (entry.assignment ?? '').toLowerCase().includes('rounds') ||
    (entry.assignment ?? '').toLowerCase().includes('conference');
  if (isGroup) {
    return (
      <div className="w-9 h-9 flex items-center justify-center rounded-lg shrink-0" style={{ background: '#e3f0fd' }}>
        <Users className="w-5 h-5" style={{ color: '#275a90' }} />
      </div>
    );
  }
  return (
    <div className="w-9 h-9 flex items-center justify-center rounded-lg shrink-0" style={{ background: '#eef2f7' }}>
      <ClipboardList className="w-5 h-5" style={{ color: '#4a6080' }} />
    </div>
  );
}

// ── Quick-add inline form ─────────────────────────────────────────────────────
function QuickAddForm({
  dateKey,
  dateLocalStr,
  weekOf,
  currentRotation,
  onAdd,
  onCancel,
}: {
  dateKey: string;
  dateLocalStr: string;
  weekOf: string;
  currentRotation: string;
  onAdd: (e: WorkEntry) => void;
  onCancel: () => void;
}) {
  const [assignment,    setAssignment]    = useState(DEFAULT_ASSIGNMENT);
  const [site,          setSite]          = useState(getSitesForAssignment(DEFAULT_ASSIGNMENT)[0]);
  const [workHoursType, setWorkHoursType] = useState('Standard');
  const [startTime,     setStartTime]     = useState('07:00');
  const [endTime,       setEndTime]       = useState('17:00');

  const handleSave = () => {
    const totalHours = calcHours(startTime, endTime);
    onAdd({
      id:           `${Date.now()}`,
      date:         dateLocalStr,
      weekOf,
      rotation:     currentRotation,
      assignment:   getAssignmentLabel(assignment),
      checkInTime:  startTime,
      checkOutTime: endTime,
      totalHours,
      submitted:    false,
      location:     site,
      shiftType:    workHoursType,
    });
    toast.success('Entry added', { description: `${totalHours.toFixed(1)} hrs · ${getAssignmentLabel(assignment)}` });
  };

  const duration = (() => {
    const h = calcHours(startTime, endTime);
    const hrs = Math.floor(h); const min = Math.round((h - hrs) * 60);
    return hrs > 0 ? `${hrs}h${min > 0 ? ` ${min}m` : ''}` : `${min}m`;
  })();

  return (
    <div className="px-4 py-3 bg-white border-b border-slate-100 space-y-3" onClick={e => e.stopPropagation()}>
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium" style={{ color: '#1b3950' }}>Add Entry</p>
        <button onClick={onCancel} className="p-1 rounded-md hover:bg-slate-100 transition-colors">
          <X className="w-3.5 h-3.5 text-slate-400" />
        </button>
      </div>

      <CheckInSelectionForm
        assignment={assignment} site={site} workHoursType={workHoursType}
        onAssignmentChange={val => { setAssignment(val); setSite(getSitesForAssignment(val)[0]); }}
        onSiteChange={setSite} onWorkHoursTypeChange={setWorkHoursType} size="xs"
      />

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-xs text-slate-700 mb-1">Start</label>
          <TimeInput24 value={startTime} onChange={setStartTime}
            className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1b3950]/30 bg-white font-mono" />
        </div>
        <div>
          <label className="block text-xs text-slate-700 mb-1">End</label>
          <TimeInput24 value={endTime} onChange={setEndTime}
            className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1b3950]/30 bg-white font-mono" />
        </div>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-xs text-slate-600">{duration}</span>
        <div className="flex gap-2">
          <button onClick={onCancel} className="px-3 py-1.5 text-xs bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 transition-colors">
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-3 py-1.5 text-xs text-white rounded-lg transition-colors flex items-center gap-1"
            style={{ background: '#1b3950' }}
          >
            <Check className="w-3 h-3" /> Save
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export default function CalendarPage() {
  const { workEntries, currentRotation, addWorkEntry } = useApp();
  const [view, setView] = useState<'list' | 'calendar'>('list');
  const [quickAddDate, setQuickAddDate] = useState<string | null>(null);

  // Build entry map keyed by YYYY-MM-DD
  const entryMap = useMemo(() => {
    const map: Record<string, WorkEntry[]> = {};
    for (const e of workEntries) {
      const k = parseEntryDateKey(e);
      (map[k] ??= []).push(e);
    }
    return map;
  }, [workEntries]);

  // 14 days starting from Monday of current week
  const days = useMemo(() => {
    const today = new Date();
    const dow = today.getDay();
    const monday = new Date(today);
    monday.setDate(today.getDate() - (dow === 0 ? 6 : dow - 1));
    monday.setHours(0, 0, 0, 0);
    return Array.from({ length: 14 }, (_, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      return d;
    });
  }, []);

  return (
    <Layout title="Calendar">
      <div className="flex flex-col h-full" style={{ background: '#eef0f3' }}>

        {/* ── View toggle bar ──────────────────────────────────────── */}
        <div className="shrink-0 px-4 py-2.5 bg-white border-b border-slate-200 flex items-center gap-2">
          <button
            onClick={() => setView('list')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              view === 'list' ? 'text-white' : 'text-slate-500 hover:bg-slate-100'
            }`}
            style={view === 'list' ? { background: '#1b3950' } : {}}
          >
            <LayoutList className="w-3.5 h-3.5" />
            List
          </button>
          <button
            onClick={() => setView('calendar')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              view === 'calendar' ? 'text-white' : 'text-slate-500 hover:bg-slate-100'
            }`}
            style={view === 'calendar' ? { background: '#1b3950' } : {}}
          >
            <CalendarDays className="w-3.5 h-3.5" />
            Calendar
          </button>
        </div>

        <div className="flex-1 overflow-y-auto scrollbar-hide">

          {/* ══ CALENDAR VIEW ══════════════════════════════════════ */}
          {view === 'calendar' && (
            <div className="p-4">
              <MonthlyOverview workEntries={workEntries} />
            </div>
          )}

          {/* ══ LIST VIEW ══════════════════════════════════════════ */}
          {view === 'list' && days.map((day) => {
            const key      = toDateKey(day);
            const entries  = entryMap[key] ?? [];
            const isAdding = quickAddDate === key;
            const localStr = day.toLocaleDateString();
            const weekOf   = getMondayOfWeek(day);

            return (
              <div key={key}>
                {/* Date section header */}
                <div
                  className="flex items-center justify-between px-4 py-2 border-b border-t"
                  style={{ background: '#dce0e6', borderColor: '#cdd1d8' }}
                >
                  <span className="text-sm" style={{ color: '#2c3e50', fontFamily: 'Roboto, sans-serif', fontWeight: 600 }}>
                    {formatDayHeader(day)}
                  </span>
                  {!isAdding && (
                    <button
                      onClick={() => setQuickAddDate(key)}
                      className="w-6 h-6 rounded-full flex items-center justify-center transition-colors"
                      style={{ background: 'rgba(27,57,80,0.12)', color: '#1b3950' }}
                      title="Add entry for this day"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Quick-add form */}
                {isAdding && (
                  <QuickAddForm
                    dateKey={key}
                    dateLocalStr={localStr}
                    weekOf={weekOf}
                    currentRotation={currentRotation}
                    onAdd={(e) => { addWorkEntry(e); setQuickAddDate(null); }}
                    onCancel={() => setQuickAddDate(null)}
                  />
                )}

                {/* Activity rows or empty */}
                {entries.length === 0 && !isAdding ? (
                  <div
                    className="px-4 py-3.5 border-b"
                    style={{ background: '#f5f6f8', borderColor: '#dde1e7' }}
                  >
                    <span className="text-sm" style={{ color: '#8a96a3', fontFamily: 'Roboto, sans-serif' }}>
                      (No activities)
                    </span>
                  </div>
                ) : (
                  entries.map((entry, idx) => {
                    const timeLabel = entry.isDayOff
                      ? 'No Shift Scheduled'
                      : entry.checkOutTime
                        ? `${to12h(entry.checkInTime)} – ${to12h(entry.checkOutTime)}`
                        : `${to12h(entry.checkInTime)} – In progress`;
                    const title    = entry.isDayOff ? 'No Shift Scheduled' : (entry.assignment ?? entry.rotation);
                    const subtitle = entry.isDayOff ? '24-hour rest period' : (entry.location ?? null);
                    const isLast   = idx === entries.length - 1;

                    return (
                      <div
                        key={entry.id}
                        className={`flex items-center gap-3 px-4 py-3 ${!isLast ? 'border-b' : 'border-b'}`}
                        style={{ background: '#ffffff', borderColor: '#dde1e7' }}
                      >
                        <EntryIcon entry={entry} />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs mb-0.5" style={{ color: '#7a8694', fontFamily: 'Roboto, sans-serif' }}>
                            {timeLabel}
                          </p>
                          <p className="text-sm truncate" style={{ color: '#1e2d3d', fontFamily: 'Roboto, sans-serif', fontWeight: 600 }}>
                            {title}
                          </p>
                          {subtitle && (
                            <p className="text-xs truncate mt-0.5" style={{ color: '#8a96a3', fontFamily: 'Roboto, sans-serif' }}>
                              {subtitle}
                            </p>
                          )}
                        </div>
                        <ChevronRight className="w-4 h-4 shrink-0" style={{ color: '#9aa5b1' }} />
                      </div>
                    );
                  })
                )}
              </div>
            );
          })}
        </div>
      </div>
    </Layout>
  );
}
