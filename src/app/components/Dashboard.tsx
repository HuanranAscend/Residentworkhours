import { WorkEntry } from '../contexts/AppContext';
import { Clock, MapPin, Calendar, TrendingUp, Stethoscope, Plus, X, Play } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { MonthlyOverview } from './MonthlyOverview';
import { useNavigate } from 'react-router';
import {
  CheckInSelectionForm,
  getAssignmentLabel,
  getSitesForAssignment,
  SCHEDULE_ASSIGNMENTS,
} from './CheckInSelectionForm';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { QuickLogButton } from './QuickLogButton';
import { TimeInput24 } from './TimeInput24';

type DashboardProps = {
  workEntries: WorkEntry[];
  onNavigate: (tab: 'dashboard' | 'checkin' | 'submit' | 'history') => void;
  currentRotation: string;
  onRotationChange: (rotation: string) => void;
  onAddEntry: (entry: WorkEntry) => void;
  onUpdateEntry: (id: string, updates: Partial<WorkEntry>) => void;
};

// ── Defaults for the Quick Check-In form ───────────────────────────────────
const DEFAULT_ASSIGNMENT  = SCHEDULE_ASSIGNMENTS[0].id;                    // 'service-nicu'
const DEFAULT_SITE        = getSitesForAssignment(DEFAULT_ASSIGNMENT)[0];  // 'Main Hospital'
const DEFAULT_HOURS_TYPE  = 'Standard';

// ��─ Helpers ────────────────────────────────────────────────────────────────
function getMondayOfWeek(date: Date): string {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

function calculateTotalHours(checkIn: string, checkOut: string): number {
  const [inHour, inMin]   = checkIn.split(':').map(Number);
  const [outHour, outMin] = checkOut.split(':').map(Number);
  let hours   = outHour - inHour;
  let minutes = outMin  - inMin;
  if (minutes < 0) { hours -= 1; minutes += 60; }
  if (hours   < 0)   hours += 24;
  return hours + minutes / 60;
}

// ── Component ──────────────────────────────────────────────────────────────
export function Dashboard({
  workEntries,
  onNavigate,
  currentRotation,
  onRotationChange,
  onAddEntry,
  onUpdateEntry,
}: DashboardProps) {
  const navigate = useNavigate();

  // Quick Check-In form state
  const [formAssignment,    setFormAssignment]    = useState(DEFAULT_ASSIGNMENT);
  const [formSite,          setFormSite]          = useState(DEFAULT_SITE);
  const [formWorkHoursType, setFormWorkHoursType] = useState(DEFAULT_HOURS_TYPE);

  // Add Time Entry Dialog state
  const [isAddDialogOpen,      setIsAddDialogOpen]      = useState(false);
  const [addFormDate,          setAddFormDate]          = useState(new Date().toISOString().split('T')[0]);
  const [addFormAssignment,    setAddFormAssignment]    = useState(DEFAULT_ASSIGNMENT);
  const [addFormSite,          setAddFormSite]          = useState(DEFAULT_SITE);
  const [addFormWorkHoursType, setAddFormWorkHoursType] = useState(DEFAULT_HOURS_TYPE);
  const [addFormCheckIn,       setAddFormCheckIn]       = useState('09:00');
  const [addFormCheckOut,      setAddFormCheckOut]      = useState('17:00');
  const [addFormIsDayOff,      setAddFormIsDayOff]      = useState(false);

  // ── Derived stats ────────────────────────────────────────────────────────
  const today    = new Date();
  const weekAgo  = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

  const currentWeekHours = workEntries
    .filter(e => { const d = new Date(e.date); return d >= weekAgo && d <= today; })
    .reduce((s, e) => s + (e.totalHours || 0), 0);

  const currentMonthHours = workEntries
    .filter(e => {
      const d = new Date(e.date);
      return d.getMonth() === today.getMonth() && d.getFullYear() === today.getFullYear();
    })
    .reduce((s, e) => s + (e.totalHours || 0), 0);

  const currentRotationHours = workEntries
    .filter(e => e.rotation === currentRotation)
    .reduce((s, e) => s + (e.totalHours || 0), 0);

  const activeEntry      = workEntries.find(e => !e.checkOutTime);
  const todayDateString  = new Date().toLocaleDateString();

  // ── Quick Check-In ───────────────────────────────────────────────────────
  const handleQuickCheckIn = () => {
    const now         = new Date();
    const timeString  = now.toTimeString().slice(0, 5);
    const mondayOfWeek = getMondayOfWeek(new Date());

    const newEntry: WorkEntry = {
      id:          Date.now().toString(),
      date:        todayDateString,
      weekOf:      mondayOfWeek,
      rotation:    currentRotation,
      assignment:  getAssignmentLabel(formAssignment),
      checkInTime: timeString,
      submitted:   false,
      location:    formSite,
      shiftType:   formWorkHoursType,
    };

    onAddEntry(newEntry);
    toast.success('Checked in successfully', {
      description: `${getAssignmentLabel(formAssignment)} · ${formSite} · ${timeString}`,
    });
  };

  // ── Quick Check-Out ────────────────────────────────────────────────────
  const handleQuickCheckOut = () => {
    if (!activeEntry) return;

    const now        = new Date();
    const timeString = now.toTimeString().slice(0, 5);
    const totalHours = calculateTotalHours(activeEntry.checkInTime, timeString);

    onUpdateEntry(activeEntry.id, { checkOutTime: timeString, totalHours });

    const dateOptions: Intl.DateTimeFormatOptions = { month: 'long', day: 'numeric' };
    const formattedDate = new Date(activeEntry.date).toLocaleDateString('en-US', dateOptions);
    toast.success(`Time entry added to ${formattedDate}`, {
      description: `${totalHours.toFixed(1)} hours logged`,
    });
  };

  // ── Add Time Entry ──────────────────────────────────────────────────────
  const handleAddTimeEntry = () => {
    // Convert the date input format (YYYY-MM-DD) to the localized format used throughout the app
    const selectedDate = new Date(addFormDate + 'T00:00:00');
    const formattedDate = selectedDate.toLocaleDateString();
    
    const newEntry: WorkEntry = {
      id:          Date.now().toString(),
      date:        formattedDate,
      weekOf:      getMondayOfWeek(selectedDate),
      rotation:    currentRotation,
      assignment:  getAssignmentLabel(addFormAssignment),
      checkInTime: addFormCheckIn,
      checkOutTime: addFormCheckOut,
      submitted:   false,
      location:    addFormSite,
      shiftType:   addFormWorkHoursType,
      isDayOff:    addFormIsDayOff,
      totalHours:  addFormIsDayOff ? 0 : calculateTotalHours(addFormCheckIn, addFormCheckOut),
    };

    onAddEntry(newEntry);
    
    const dateOptions: Intl.DateTimeFormatOptions = { month: 'long', day: 'numeric' };
    const displayDate = selectedDate.toLocaleDateString('en-US', dateOptions);
    
    if (addFormIsDayOff) {
      toast.success(`No Shift Scheduled for ${displayDate}`);
    } else {
      toast.success(`Time entry added to ${displayDate}`, {
        description: `${newEntry.totalHours.toFixed(1)} hours · ${getAssignmentLabel(addFormAssignment)} · ${addFormSite}`,
      });
    }
    
    setIsAddDialogOpen(false);
    // Reset form
    setAddFormIsDayOff(false);
    setAddFormDate(new Date().toISOString().split('T')[0]);
    setAddFormCheckIn('09:00');
    setAddFormCheckOut('17:00');
  };

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <div className="p-6">
      <div className="max-w-7xl mx-auto space-y-4">

        {/* ── Current Rotation Card ─────────────────────────────────────── */}
        <div
          className="rounded-2xl shadow-xl p-4 md:p-5 border border-blue-500/20"
          style={{ background: '#00548B' }}
        >
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                <Stethoscope className="w-6 h-6 text-white" />
              </div>
              <p className="text-blue-100 text-sm">Current Rotation</p>
            </div>
          </div>

          <div>
            <h3 className="text-white text-2xl mb-3">{currentRotation}</h3>
            <div className="flex items-center gap-6">
              <div>
                <p className="text-blue-100 text-sm mb-1">Total Hours</p>
                <p className="text-white text-2xl">{currentRotationHours.toFixed(1)}</p>
              </div>
              <div className="h-12 w-px bg-white/20" />
              <div>
                <p className="text-blue-100 text-sm mb-1">Entries</p>
                <p className="text-white text-2xl">
                  {workEntries.filter(e => e.rotation === currentRotation).length}
                </p>
              </div>
            </div>

            {currentRotation === 'Internal Medicine' && (
              <div className="mt-6 pt-6 border-t border-white/20">
                <p className="text-blue-100 text-sm mb-3">Tasks</p>
                <div className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-xl p-3">
                  <div className="w-2 h-2 rounded-full bg-yellow-400" />
                  <p className="text-white text-sm">Submit Evaluations</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── Quick Check In/Out Card ───────────────────────────────────── */}
        <QuickLogButton
          onStartDuty={onAddEntry}
          currentRotation={currentRotation}
          hasActiveEntry={!!activeEntry}
        />

        {/* ── Add Time Entry Quick Action ───────────────────────────────── */}
        <div className="bg-white rounded-2xl p-4 md:p-5 shadow-lg border border-slate-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
              <Plus className="w-5 h-5 text-[#00548B]" />
            </div>
            <h3 className="text-slate-900 text-lg">Add Time Entry</h3>
          </div>
          <p className="text-slate-600 text-sm mb-4">Manually add a time entry to your timesheet</p>
          <button
            onClick={() => setIsAddDialogOpen(true)}
            className="w-full bg-white text-[#00548B] border-2 border-[#00548B] py-3 px-4 rounded-xl hover:bg-[#00548B] hover:text-white transition-all duration-200 font-medium flex items-center justify-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Add Time Entry
          </button>
        </div>

        {/* ─ Stats Grid ───────────────────────────────────────────────── */}
        <div className="flex flex-col md:grid md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-slate-200/60 p-4 md:p-5 hover:shadow-md transition-all duration-200 flex md:flex-col items-center md:items-start gap-4 md:gap-0">
            <div className="w-12 h-12 md:w-10 md:h-10 rounded-xl bg-blue-100 flex items-center justify-center shrink-0 md:mb-3">
              <Calendar className="w-6 h-6 md:w-5 md:h-5 text-blue-600" />
            </div>
            <div className="flex-1 md:flex-initial">
              <p className="text-slate-900 mb-0.5 md:mb-1">This Week</p>
              <p className="text-slate-900 text-2xl md:text-3xl mb-0.5 md:mb-1">{currentWeekHours.toFixed(1)}</p>
              <p className="text-slate-500 text-sm">hours logged</p>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-slate-200/60 p-4 md:p-5 hover:shadow-md transition-all duration-200 flex md:flex-col items-center md:items-start gap-4 md:gap-0">
            <div className="w-12 h-12 md:w-10 md:h-10 rounded-xl bg-emerald-100 flex items-center justify-center shrink-0 md:mb-3">
              <TrendingUp className="w-6 h-6 md:w-5 md:h-5 text-emerald-600" />
            </div>
            <div className="flex-1 md:flex-initial">
              <p className="text-slate-900 mb-0.5 md:mb-1">This Month</p>
              <p className="text-slate-900 text-2xl md:text-3xl mb-0.5 md:mb-1">{currentMonthHours.toFixed(1)}</p>
              <p className="text-slate-500 text-sm">hours logged</p>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-slate-200/60 p-4 md:p-5 hover:shadow-md transition-all duration-200 flex md:flex-col items-center md:items-start gap-4 md:gap-0">
            <div className="w-12 h-12 md:w-10 md:h-10 rounded-xl bg-purple-100 flex items-center justify-center shrink-0 md:mb-3">
              <Stethoscope className="w-6 h-6 md:w-5 md:h-5 text-purple-600" />
            </div>
            <div className="flex-1 md:flex-initial">
              <p className="text-slate-900 mb-0.5 md:mb-1">Current Rotation</p>
              <p className="text-slate-900 text-2xl md:text-3xl mb-0.5 md:mb-1">{currentRotationHours.toFixed(1)}</p>
              <p className="text-slate-500 text-sm">hours logged</p>
            </div>
          </div>
        </div>

        {/* ── Active Entry Banner ───────────────────────────────────────── */}
        {activeEntry && (
          <div className="bg-emerald-50 border-2 border-emerald-200/60 rounded-2xl p-4 md:p-5 shadow-sm">
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <p className="text-emerald-900">Currently Checked In</p>
                </div>
                <p className="text-emerald-600 text-sm">{activeEntry.assignment || activeEntry.rotation}</p>
                {activeEntry.location && (
                  <p className="text-emerald-500 text-sm mt-0.5 flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> {activeEntry.location}
                  </p>
                )}
              </div>
            </div>
            <p className="text-emerald-700 text-sm mb-4">Check-in time: {activeEntry.checkInTime}</p>
            <button
              onClick={() => onNavigate('checkin')}
              className="w-full bg-emerald-600 text-white py-3 px-4 rounded-xl hover:bg-emerald-700 transition-all duration-200 shadow-lg shadow-emerald-600/20"
            >
              Check Out Now
            </button>
          </div>
        )}

        {/* ── Recent Entries ────────────────────────────────────────────── */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-slate-200/60 p-4 md:p-5">
          <h3 className="text-slate-800 mb-4">Recent Entries</h3>
          {workEntries.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
                <Clock className="w-8 h-8 text-slate-400" />
              </div>
              <p className="text-slate-500 text-sm">No entries yet</p>
              <p className="text-slate-400 text-sm mt-1">Start tracking your hours to see them here</p>
            </div>
          ) : (
            <div className="space-y-3">
              {workEntries.slice(0, 5).map(entry => (
                <div
                  key={entry.id}
                  className="border-l-4 border-blue-500 pl-4 py-3 rounded-r-xl hover:bg-slate-50/80 transition-all duration-200"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-slate-800">{entry.assignment || entry.rotation}</p>
                      <div className="flex flex-wrap items-center gap-2 mt-0.5">
                        <p className="text-slate-500 text-sm">{entry.date}</p>
                        {entry.location && (
                          <span className="flex items-center gap-1 text-slate-400 text-sm">
                            <MapPin className="w-3 h-3" />
                            {entry.location}
                          </span>
                        )}
                        {entry.shiftType && entry.shiftType !== 'Standard' && (
                          <span className="text-xs px-1.5 py-0.5 bg-blue-50 text-blue-600 rounded">
                            {entry.shiftType}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-blue-600">{entry.totalHours?.toFixed(1) || '–'} hrs</p>
                      {!entry.checkOutTime && (
                        <span className="inline-block mt-1.5 px-3 py-1 bg-emerald-100 text-emerald-700 text-xs rounded-full">
                          Active
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── Monthly Overview ─────────────────────────────────────────── */}
        <MonthlyOverview workEntries={workEntries} />
      </div>

      {/* ── Add Time Entry Dialog ──────────────────────────────────────── */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="w-[calc(100vw-1rem)] h-[calc(100vh-1rem)] md:w-auto md:h-auto max-w-[95vw] md:max-w-2xl max-h-[95vh] md:max-h-[90vh] overflow-hidden flex flex-col p-0">
          <div className="p-4 md:p-6 border-b border-slate-200">
            <DialogHeader>
              <DialogTitle className="text-lg md:text-xl">Add Time Entry</DialogTitle>
              <DialogDescription className="text-sm">
                Manually add a time entry to your timesheet
              </DialogDescription>
            </DialogHeader>
          </div>

          <div className="flex-1 overflow-y-auto p-4 md:p-6">
            <div className="space-y-3 md:space-y-4">
              {/* Date Field */}
              <div>
                <label className="block text-slate-700 text-sm mb-2">Date</label>
                <input
                  type="date"
                  value={addFormDate}
                  onChange={e => setAddFormDate(e.target.value)}
                  className="w-full px-3 md:px-4 py-2.5 md:py-3 rounded-lg md:rounded-xl bg-white border border-slate-200 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#00548B]/50"
                />
              </div>

              {!addFormIsDayOff ? (
                <>
                  <CheckInSelectionForm
                    assignment={addFormAssignment}
                    site={addFormSite}
                    workHoursType={addFormWorkHoursType}
                    onAssignmentChange={setAddFormAssignment}
                    onSiteChange={setAddFormSite}
                    onWorkHoursTypeChange={setAddFormWorkHoursType}
                    size="sm"
                  />

                  <div className="grid grid-cols-2 gap-2 md:gap-3">
                    <div>
                      <label className="block text-slate-700 text-sm mb-1.5 md:mb-2">Check In</label>
                      <TimeInput24
                        value={addFormCheckIn}
                        onChange={setAddFormCheckIn}
                        className="w-full"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-700 text-sm mb-1.5 md:mb-2">Check Out</label>
                      <TimeInput24
                        value={addFormCheckOut}
                        onChange={setAddFormCheckOut}
                        className="w-full"
                      />
                    </div>
                  </div>

                  <div className="bg-blue-50 p-2.5 md:p-3 rounded-lg">
                    <p className="text-blue-900 text-sm">
                      Total: <span className="text-blue-600 font-medium">{calculateTotalHours(addFormCheckIn, addFormCheckOut).toFixed(1)}</span> hours
                    </p>
                  </div>
                </>
              ) : (
                <div className="py-6 md:py-8 text-center">
                  <Calendar className="w-10 h-10 md:w-12 md:h-12 text-emerald-500 mx-auto mb-2 md:mb-3" />
                  <p className="text-slate-800 text-sm mb-1">No Shift Scheduled</p>
                  <p className="text-slate-500 text-sm">24-hour rest period with no work</p>
                </div>
              )}

              {!addFormIsDayOff && (
                <div className="pt-2 md:pt-3 border-t border-slate-100">
                  <button
                    onClick={() => setAddFormIsDayOff(true)}
                    className="text-sm text-slate-500 hover:text-slate-700 underline decoration-dotted underline-offset-2 transition-colors"
                  >
                    or mark as No Shift Scheduled
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="p-4 md:p-6 border-t border-slate-200">
            <div className="flex flex-col md:flex-row gap-2 md:gap-3">
              <button
                onClick={() => setIsAddDialogOpen(false)}
                className="w-full md:flex-1 px-4 py-2.5 md:py-3 bg-slate-100 text-slate-700 rounded-lg md:rounded-xl hover:bg-slate-200 transition-all text-sm font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleAddTimeEntry}
                className="w-full md:flex-1 text-white py-2.5 md:py-3 px-4 rounded-lg md:rounded-xl hover:shadow-lg transition-all text-sm font-medium"
                style={{ background: '#1b3950' }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = '#1b3950'; (e.currentTarget as HTMLElement).style.color = '#fff'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent'; (e.currentTarget as HTMLElement).style.color = '#1b3950'; }}
              >
                {addFormIsDayOff ? 'Mark No Shift' : 'Save Entry'}
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}