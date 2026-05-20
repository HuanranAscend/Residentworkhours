import { useState } from 'react';
import { WorkEntry } from '../contexts/AppContext';
import { CheckCircle, LogIn, LogOut, MapPin, Clock } from 'lucide-react';
import {
  CheckInSelectionForm,
  getAssignmentLabel,
  getSitesForAssignment,
  SCHEDULE_ASSIGNMENTS,
} from './CheckInSelectionForm';

type CheckInProps = {
  workEntries: WorkEntry[];
  onAddEntry: (entry: WorkEntry) => void;
  onUpdateEntry: (id: string, updates: Partial<WorkEntry>) => void;
  currentRotation: string;
};

const DEFAULT_ASSIGNMENT = SCHEDULE_ASSIGNMENTS[0].id;
const DEFAULT_SITE       = getSitesForAssignment(DEFAULT_ASSIGNMENT)[0];
const DEFAULT_HOURS_TYPE = 'Standard';

function getMondayOfWeek(date: Date): string {
  const d   = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

export function CheckIn({ workEntries, onAddEntry, onUpdateEntry, currentRotation }: CheckInProps) {
  const [formAssignment,    setFormAssignment]    = useState(DEFAULT_ASSIGNMENT);
  const [formSite,          setFormSite]          = useState(DEFAULT_SITE);
  const [formWorkHoursType, setFormWorkHoursType] = useState(DEFAULT_HOURS_TYPE);

  const activeEntry = workEntries.find(e => !e.checkOutTime);

  const handleCheckIn = () => {
    const now = new Date();
    onAddEntry({
      id:          Date.now().toString(),
      rotation:    currentRotation,
      assignment:  getAssignmentLabel(formAssignment),
      date:        now.toLocaleDateString(),
      checkInTime: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }),
      weekOf:      getMondayOfWeek(new Date()),
      submitted:   false,
      location:    formSite,
      shiftType:   formWorkHoursType,
    });
  };

  const handleCheckOut = () => {
    if (!activeEntry) return;
    const now       = new Date();
    const checkOut  = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
    const [inH, inM]   = activeEntry.checkInTime.split(':').map(Number);
    const [outH, outM] = checkOut.split(':').map(Number);
    let h = outH - inH, m = outM - inM;
    if (m < 0) { h--; m += 60; }
    if (h < 0)   h += 24;
    onUpdateEntry(activeEntry.id, {
      checkOutTime: checkOut,
      totalHours:   parseFloat((h + m / 60).toFixed(2)),
    });
  };

  return (
    <div className="p-4 md:p-8 lg:p-10 space-y-6">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-slate-200/60 p-6 md:p-8">
          <h2 className="text-slate-800 mb-6">
            {activeEntry ? 'Check Out' : 'Check In'}
          </h2>

          {/* ── Checked-in state ────────────────────────────────────── */}
          {activeEntry && (
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-5 rounded-xl mb-6 border border-blue-100">
              <p className="text-slate-700 text-sm mb-1">Currently working on</p>
              <p className="text-blue-700 text-lg">{activeEntry.assignment || activeEntry.rotation}</p>

              {activeEntry.location && (
                <div className="flex items-center gap-1 mt-2">
                  <MapPin className="w-3.5 h-3.5 text-blue-400" />
                  <p className="text-slate-600 text-sm">{activeEntry.location}</p>
                </div>
              )}
              {activeEntry.shiftType && activeEntry.shiftType !== 'Standard' && (
                <div className="flex items-center gap-1 mt-1">
                  <Clock className="w-3.5 h-3.5 text-blue-400" />
                  <p className="text-slate-600 text-sm">{activeEntry.shiftType}</p>
                </div>
              )}

              <div className="mt-4 pt-4 border-t border-blue-200/50">
                <p className="text-slate-600 text-sm">
                  <span className="text-slate-500">Checked in at:</span>{' '}
                  <span className="text-slate-900">{activeEntry.checkInTime}</span>
                </p>
              </div>
            </div>
          )}

          {/* ── Check-in form ─────────────────────────────────────────── */}
          {!activeEntry && (
            <div className="mb-6">
              <CheckInSelectionForm
                assignment={formAssignment}
                site={formSite}
                workHoursType={formWorkHoursType}
                onAssignmentChange={setFormAssignment}
                onSiteChange={setFormSite}
                onWorkHoursTypeChange={setFormWorkHoursType}
                size="md"
              />
            </div>
          )}

          {/* ── Action button ─────────────────────────────────────────── */}
          <div className="space-y-4">
            {activeEntry ? (
              <button
                onClick={handleCheckOut}
                className="w-full bg-gradient-to-r from-rose-500 to-red-600 text-white py-4 px-4 rounded-xl hover:shadow-lg hover:shadow-red-500/30 transition-all duration-200 flex items-center justify-center gap-2 text-lg"
              >
                <LogOut className="w-5 h-5" />
                <span>Check Out</span>
              </button>
            ) : (
              <button
                onClick={handleCheckIn}
                className="w-full text-white py-4 px-4 rounded-xl hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2 text-lg"
                style={{ background: '#00548B' }}
              >
                <LogIn className="w-5 h-5" />
                <span>Check In</span>
              </button>
            )}
          </div>
        </div>

        {/* ── How it works ────────────────────────────────────────────── */}
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 rounded-2xl p-6">
          <h3 className="text-blue-900 mb-4">How it works</h3>
          <ul className="space-y-3 text-sm text-blue-800">
            {[
              'Select your assignment, site, and work hours type before checking in.',
              'Check in when you start your shift each day.',
              'Check out when you finish – hours are calculated automatically.',
              'Submit your weekly hours using the Submit Timesheet tab.',
            ].map((text, i) => (
              <li key={i} className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
