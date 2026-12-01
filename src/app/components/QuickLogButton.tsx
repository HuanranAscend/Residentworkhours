import { useState, useEffect } from 'react';
import { Play, Clock, Edit2 } from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from './ui/sheet';
import {
  CheckInSelectionForm,
  getAssignmentLabel,
  getSitesForAssignment,
  SCHEDULE_ASSIGNMENTS,
} from './CheckInSelectionForm';
import { WorkEntry } from '../contexts/AppContext';
import { toast } from 'sonner';
import { TimeInput24 } from './TimeInput24';

type QuickLogButtonProps = {
  onStartDuty: (entry: WorkEntry) => void;
  currentRotation: string;
  hasActiveEntry: boolean;
};

const DEFAULT_ASSIGNMENT = SCHEDULE_ASSIGNMENTS[0].id;
const DEFAULT_SITE = getSitesForAssignment(DEFAULT_ASSIGNMENT)[0];
const DEFAULT_HOURS_TYPE = 'Standard';

function getMondayOfWeek(date: Date): string {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

function getCurrentTimeFormatted(): string {
  const now = new Date();
  return now.toTimeString().slice(0, 5);
}

export function QuickLogButton({ onStartDuty, currentRotation, hasActiveEntry }: QuickLogButtonProps) {
  const [showSheet, setShowSheet] = useState(false);
  const [startTime, setStartTime] = useState('');
  const [showTimeEdit, setShowTimeEdit] = useState(false);
  const [assignment, setAssignment] = useState(DEFAULT_ASSIGNMENT);
  const [site, setSite] = useState(DEFAULT_SITE);
  const [workHoursType, setWorkHoursType] = useState(DEFAULT_HOURS_TYPE);

  // Pre-fill based on rotation
  useEffect(() => {
    if (showSheet) {
      setStartTime(getCurrentTimeFormatted());
      setAssignment(DEFAULT_ASSIGNMENT);
      setSite(DEFAULT_SITE);
      setWorkHoursType('Standard');
    }
  }, [showSheet, currentRotation]);

  const handleConfirmStart = () => {
    const todayDateString = new Date().toLocaleDateString();
    const newEntry: WorkEntry = {
      id: Date.now().toString(),
      date: todayDateString,
      weekOf: getMondayOfWeek(new Date()),
      rotation: currentRotation,
      assignment: getAssignmentLabel(assignment),
      checkInTime: startTime,
      submitted: false,
      location: site,
      shiftType: workHoursType,
    };
    
    onStartDuty(newEntry);
    setShowSheet(false);
    toast.success('Check-in successful!');
  };

  // Don't show if there's already an active entry
  if (hasActiveEntry) {
    return null;
  }

  return (
    <>
      {/* Simple Quick Log Button */}
      <button
        onClick={() => setShowSheet(true)}
        className="w-full py-3.5 px-6 text-white rounded-xl font-semibold text-base flex items-center justify-center gap-2.5 shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all duration-200"
        style={{ background: '#1b3950', boxShadow: '0 4px 14px rgba(27,57,80,0.35)' }}
      >
        <Play className="w-5 h-5" />
        Start Shift Now
      </button>

      {/* Quick Log Bottom Sheet */}
      <Sheet open={showSheet} onOpenChange={setShowSheet}>
        <SheetContent 
          side="bottom" 
          className="h-auto max-h-[50vh] rounded-t-2xl px-4 overflow-hidden flex flex-col"
        >
          <SheetHeader className="text-left mb-2.5 pt-1">
            <SheetTitle className="text-sm">Quick Check In</SheetTitle>
          </SheetHeader>
          
          <div className="flex-1 overflow-y-auto pb-2">
            <div className="space-y-2">
              {/* Start Time Display with Edit */}
              <div>
                <label className="block text-slate-700 text-xs font-medium mb-1">Start Time</label>
                {!showTimeEdit ? (
                  <div className="flex items-center justify-between px-2.5 py-1.5 bg-slate-50 rounded-lg border border-slate-200">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#00548B]" />
                      <span className="text-slate-900 text-xs font-medium tabular-nums">
                        {startTime || '--:--'}
                      </span>
                    </div>
                    <button
                      onClick={() => setShowTimeEdit(true)}
                      className="flex items-center gap-1 text-[#00548B] hover:text-[#003d66] transition-colors text-xs font-medium"
                    >
                      <Edit2 className="w-3 h-3" />
                      Edit
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <TimeInput24
                      value={startTime}
                      onChange={setStartTime}
                      className="flex-1"
                      autoFocus
                    />
                    <button
                      onClick={() => setShowTimeEdit(false)}
                      className="px-2.5 py-1.5 text-white rounded-lg hover:opacity-90 transition-colors text-xs font-medium"
                      style={{ background: '#1b3950' }}
                    >
                      Done
                    </button>
                  </div>
                )}
              </div>

              {/* Assignment, Site, Work Hours Type */}
              <CheckInSelectionForm
                assignment={assignment}
                site={site}
                workHoursType={workHoursType}
                onAssignmentChange={setAssignment}
                onSiteChange={setSite}
                onWorkHoursTypeChange={setWorkHoursType}
                size="xs"
              />
            </div>
          </div>
          
          {/* Confirm Button - Sticky */}
          <div className="sticky bottom-0 bg-white pt-2.5 border-t border-slate-200 -mx-4 px-4 pb-3">
            <button
              onClick={handleConfirmStart}
              className="w-full py-2 px-4 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white rounded-lg font-semibold text-xs flex items-center justify-center gap-1.5 shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all duration-200"
            >
              <Clock className="w-3.5 h-3.5" />
              Confirm Start
            </button>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}