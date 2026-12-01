import { useState, useEffect } from 'react';
import { WorkEntry } from '../contexts/AppContext';
import { Square, RefreshCw, Clock, MapPin, ChevronDown, Edit2, Play } from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from './ui/sheet';
import {
  CheckInSelectionForm,
  getAssignmentLabel,
  getSitesForAssignment,
  SCHEDULE_ASSIGNMENTS,
} from './CheckInSelectionForm';
import { toast } from 'sonner';
import { TimeInput24 } from './TimeInput24';

type LiveStatusBarProps = {
  activeEntry: WorkEntry | undefined;
  onUpdateEntry: (id: string, updates: Partial<WorkEntry>) => void;
  onAddEntry: (entry: WorkEntry) => void;
  currentRotation: string;
  onStartDuty?: () => void;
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

function calculateElapsedTime(startTime: string): string {
  const [startHour, startMin] = startTime.split(':').map(Number);
  const now = new Date();
  const start = new Date();
  start.setHours(startHour, startMin, 0, 0);
  
  let diffMs = now.getTime() - start.getTime();
  if (diffMs < 0) diffMs += 24 * 60 * 60 * 1000; // Handle crossing midnight
  
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

export function LiveStatusBar({
  activeEntry,
  onUpdateEntry,
  onAddEntry,
  currentRotation,
  onStartDuty,
}: LiveStatusBarProps) {
  const [elapsedTime, setElapsedTime] = useState('00:00');
  const [showDetails, setShowDetails] = useState(false);
  const [showStartSheet, setShowStartSheet] = useState(false);
  const [showSwitchSheet, setShowSwitchSheet] = useState(false);
  const [isEditingTime, setIsEditingTime] = useState(false);
  const [editTimeValue, setEditTimeValue] = useState('');
  const [isEditingLocation, setIsEditingLocation] = useState(false);
  const [editLocationValue, setEditLocationValue] = useState('');
  const [isEditingType, setIsEditingType] = useState(false);
  const [editTypeValue, setEditTypeValue] = useState('');
  
  // Start duty form
  const [startAssignment, setStartAssignment] = useState(DEFAULT_ASSIGNMENT);
  const [startSite, setStartSite] = useState(DEFAULT_SITE);
  const [startWorkHoursType, setStartWorkHoursType] = useState(DEFAULT_HOURS_TYPE);
  const [startTime, setStartTime] = useState('');
  
  // Switch duty form
  const [switchAssignment, setSwitchAssignment] = useState(DEFAULT_ASSIGNMENT);
  const [switchSite, setSwitchSite] = useState(DEFAULT_SITE);
  const [switchWorkHoursType, setSwitchWorkHoursType] = useState(DEFAULT_HOURS_TYPE);

  // Initialize start time to current time when opening sheet
  useEffect(() => {
    if (showStartSheet) {
      const now = new Date();
      setStartTime(now.toTimeString().slice(0, 5));
    }
  }, [showStartSheet]);

  // Update elapsed time every minute
  useEffect(() => {
    if (!activeEntry) return;
    
    const updateTime = () => {
      setElapsedTime(calculateElapsedTime(activeEntry.checkInTime));
    };
    
    updateTime();
    const interval = setInterval(updateTime, 60000); // Update every minute
    
    return () => clearInterval(interval);
  }, [activeEntry]);

  const handleStartDuty = () => {
    const todayDateString = new Date().toLocaleDateString();
    const newEntry: WorkEntry = {
      id: Date.now().toString(),
      date: todayDateString,
      weekOf: getMondayOfWeek(new Date()),
      rotation: currentRotation,
      assignment: getAssignmentLabel(startAssignment),
      checkInTime: startTime,
      submitted: false,
      location: startSite,
      shiftType: startWorkHoursType,
    };
    
    onAddEntry(newEntry);
    setShowStartSheet(false);
    
    toast.success('Duty started', {
      description: `${getAssignmentLabel(startAssignment)} · ${startSite}`,
    });
    
    if (onStartDuty) onStartDuty();
  };

  const handleSwitchDuty = () => {
    if (!activeEntry) return;
    
    // End current duty
    const now = new Date();
    const endTime = now.toTimeString().slice(0, 5);
    const [inH, inM] = activeEntry.checkInTime.split(':').map(Number);
    const [outH, outM] = endTime.split(':').map(Number);
    let hours = outH - inH;
    let minutes = outM - inM;
    if (minutes < 0) { hours -= 1; minutes += 60; }
    if (hours < 0) hours += 24;
    const totalHours = hours + minutes / 60;
    
    onUpdateEntry(activeEntry.id, {
      checkOutTime: endTime,
      totalHours,
    });
    
    // Start new duty
    const todayDateString = new Date().toLocaleDateString();
    const newEntry: WorkEntry = {
      id: Date.now().toString(),
      date: todayDateString,
      weekOf: getMondayOfWeek(new Date()),
      rotation: currentRotation,
      assignment: getAssignmentLabel(switchAssignment),
      checkInTime: endTime,
      submitted: false,
      location: switchSite,
      shiftType: switchWorkHoursType,
    };
    
    onAddEntry(newEntry);
    setShowSwitchSheet(false);
    
    toast.success('Switched to new duty', {
      description: `${getAssignmentLabel(switchAssignment)} · ${switchSite}`,
    });
  };

  const handleStopDuty = () => {
    if (!activeEntry) return;
    
    const now = new Date();
    const endTime = now.toTimeString().slice(0, 5);
    const [inH, inM] = activeEntry.checkInTime.split(':').map(Number);
    const [outH, outM] = endTime.split(':').map(Number);
    let hours = outH - inH;
    let minutes = outM - inM;
    if (minutes < 0) { hours -= 1; minutes += 60; }
    if (hours < 0) hours += 24;
    const totalHours = hours + minutes / 60;
    
    onUpdateEntry(activeEntry.id, {
      checkOutTime: endTime,
      totalHours,
    });
    
    setShowDetails(false);
    
    // Show "Forgot to End" toast with edit option
    toast.success(`Duty ended at ${endTime}`, {
      description: `${totalHours.toFixed(1)} hours added`,
      action: {
        label: 'Edit End Time',
        onClick: () => {
          const newEndTime = prompt('Edit end time (HH:MM 24-hour format):', endTime);
          if (newEndTime && /^\d{2}:\d{2}$/.test(newEndTime)) {
            const [inH, inM] = activeEntry.checkInTime.split(':').map(Number);
            const [outH, outM] = newEndTime.split(':').map(Number);
            let hours = outH - inH;
            let minutes = outM - inM;
            if (minutes < 0) { hours -= 1; minutes += 60; }
            if (hours < 0) hours += 24;
            const totalHours = hours + minutes / 60;
            
            onUpdateEntry(activeEntry.id, {
              checkOutTime: newEndTime,
              totalHours,
            });
            
            toast.success('End time updated', {
              description: `Updated to ${newEndTime}`,
            });
          }
        },
      },
      duration: 8000,
    });
  };

  const handleUpdateStartTime = (newStartTime: string) => {
    if (!activeEntry) return;
    
    onUpdateEntry(activeEntry.id, {
      checkInTime: newStartTime,
    });
    
    toast.success('Start time updated', {
      description: `Updated to ${newStartTime}`,
    });
  };

  const handleUpdateLocation = (newLocation: string) => {
    if (!activeEntry) return;
    
    onUpdateEntry(activeEntry.id, {
      location: newLocation,
    });
    
    toast.success('Location updated', {
      description: `Updated to ${newLocation}`,
    });
  };

  const handleUpdateType = (newType: string) => {
    if (!activeEntry) return;
    
    onUpdateEntry(activeEntry.id, {
      shiftType: newType,
    });
    
    toast.success('Work hours type updated', {
      description: `Updated to ${newType}`,
    });
  };

  // If no active entry, show nothing (the "Start Duty" button is in the Submit page)
  if (!activeEntry) {
    return null;
  }

  return (
    <>
      {/* Sticky Top Bar - Active State */}
      <div className="sticky top-0 z-50 bg-gradient-to-r from-[#00548B]/95 to-[#003d66]/95 backdrop-blur-md border-b border-white/10 shadow-lg md:relative md:bg-gradient-to-r md:from-[#00548B] md:to-[#003d66]">
        <div className="h-[50px] px-4 flex items-center justify-between md:h-[56px] md:px-6">
          {/* Left: Status & Timer */}
          <button
            onClick={() => setShowDetails(!showDetails)}
            className="flex items-center gap-2 flex-1 min-w-0 group"
          >
            <div className="flex items-center gap-2.5 flex-1 min-w-0">
              {/* Pulsing Live Indicator */}
              <div className="relative flex-shrink-0">
                <div className="w-2 h-2 bg-red-400 rounded-full" />
                <div className="absolute inset-0 w-2 h-2 bg-red-400 rounded-full animate-ping" />
              </div>
              
              {/* Assignment Name & Timer */}
              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                <span className="text-white text-sm font-medium truncate">
                  {activeEntry.assignment || activeEntry.rotation}
                </span>
                <span className="text-white/50">•</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    const newStartTime = prompt('Edit start time (HH:MM 24-hour format):', activeEntry.checkInTime);
                    if (newStartTime && /^\d{2}:\d{2}$/.test(newStartTime)) {
                      handleUpdateStartTime(newStartTime);
                    }
                  }}
                  className="text-white tabular-nums text-sm font-semibold whitespace-nowrap hover:underline cursor-pointer"
                  title="Click to edit start time"
                >
                  {elapsedTime}
                </button>
              </div>
            </div>
            
            <ChevronDown className={`w-3.5 h-3.5 text-white/60 transition-transform shrink-0 group-hover:text-white/80 ${showDetails ? 'rotate-180' : ''}`} />
          </button>
          
          {/* Right: Action Buttons */}
          <div className="flex items-center gap-2 ml-3">
            {/* Switch Button */}
            <button
              onClick={() => setShowSwitchSheet(true)}
              className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-all backdrop-blur-sm"
              title="Switch Duty"
            >
              <RefreshCw className="w-4 h-4 text-white" />
            </button>
            
            {/* Stop Button */}
            <button
              onClick={handleStopDuty}
              className="w-10 h-10 rounded-full bg-red-500/80 hover:bg-red-600 flex items-center justify-center transition-all"
              title="End Duty"
            >
              <Square className="w-3.5 h-3.5 text-white fill-white" />
            </button>
          </div>
        </div>
        
        {/* Expandable Details */}
        {showDetails && (
          <div className="px-4 pb-3 pt-2 bg-[#00548B]/80 backdrop-blur-md border-t border-white/10 animate-in slide-in-from-top duration-200">
            <div className="space-y-2">
              {/* Start Time with inline edit */}
              <div className="flex items-center justify-between gap-2">
                {!isEditingTime ? (
                  <>
                    <div className="flex items-center gap-2 text-sm">
                      <Clock className="w-3.5 h-3.5 text-white/60" />
                      <span className="text-white/80">Started at</span>
                      <span className="text-white font-medium">{activeEntry.checkInTime}</span>
                    </div>
                    <button
                      onClick={() => {
                        setEditTimeValue(activeEntry.checkInTime);
                        setIsEditingTime(true);
                      }}
                      className="text-blue-200 hover:text-white transition-colors"
                    >
                      <Edit2 className="w-3 h-3" />
                    </button>
                  </>
                ) : (
                   /* editing start time inline — dark variant */
                  <div className="flex items-center gap-2 w-full">
                    <Clock className="w-3.5 h-3.5 text-white/60" />
                    <TimeInput24
                      value={editTimeValue}
                      onChange={setEditTimeValue}
                      variant="dark"
                      autoFocus
                    />
                    <button
                      onClick={() => {
                        if (editTimeValue && /^\d{2}:\d{2}$/.test(editTimeValue)) {
                          handleUpdateStartTime(editTimeValue);
                          setIsEditingTime(false);
                        }
                      }}
                      className="px-2 py-1 bg-white/90 text-[#00548B] rounded text-xs font-medium hover:bg-white transition-colors"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setIsEditingTime(false)}
                      className="px-2 py-1 bg-white/20 text-white rounded text-xs hover:bg-white/30 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
              
              {/* Location with edit */}
              {activeEntry.location && (
                <div className="flex items-center justify-between gap-2">
                  {!isEditingLocation ? (
                    <>
                      <div className="flex items-center gap-2 text-sm">
                        <MapPin className="w-3.5 h-3.5 text-white/60" />
                        <span className="text-white/80">Location:</span>
                        <span className="text-white">{activeEntry.location}</span>
                      </div>
                      <button
                        onClick={() => {
                          setEditLocationValue(activeEntry.location || '');
                          setIsEditingLocation(true);
                        }}
                        className="text-blue-200 hover:text-white transition-colors"
                      >
                        <Edit2 className="w-3 h-3" />
                      </button>
                    </>
                  ) : (
                    <div className="flex items-center gap-2 w-full">
                      <MapPin className="w-3.5 h-3.5 text-white/60" />
                      <input
                        type="text"
                        value={editLocationValue}
                        onChange={(e) => setEditLocationValue(e.target.value)}
                        className="flex-1 px-2 py-1 rounded text-xs bg-white/90 text-slate-900 focus:outline-none focus:ring-2 focus:ring-white/50"
                        autoFocus
                      />
                      <button
                        onClick={() => {
                          if (editLocationValue.trim()) {
                            handleUpdateLocation(editLocationValue);
                            setIsEditingLocation(false);
                          }
                        }}
                        className="px-2 py-1 bg-white/90 text-[#00548B] rounded text-xs font-medium hover:bg-white transition-colors"
                      >
                        Save
                      </button>
                      <button
                        onClick={() => setIsEditingLocation(false)}
                        className="px-2 py-1 bg-white/20 text-white rounded text-xs hover:bg-white/30 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              )}
              
              {/* Work Hours Type with edit */}
              {activeEntry.shiftType && (
                <div className="flex items-center justify-between gap-2">
                  {!isEditingType ? (
                    <>
                      <div className="flex items-center gap-2 text-sm">
                        <div className="w-3.5 h-3.5 flex items-center justify-center">
                          <div className="w-1.5 h-1.5 rounded-full bg-white/60" />
                        </div>
                        <span className="text-white/80">Type:</span>
                        <span className="text-white">{activeEntry.shiftType}</span>
                      </div>
                      <button
                        onClick={() => {
                          setEditTypeValue(activeEntry.shiftType || 'Standard');
                          setIsEditingType(true);
                        }}
                        className="text-blue-200 hover:text-white transition-colors"
                      >
                        <Edit2 className="w-3 h-3" />
                      </button>
                    </>
                  ) : (
                    <div className="flex items-center gap-2 w-full">
                      <div className="w-3.5 h-3.5 flex items-center justify-center shrink-0">
                        <div className="w-1.5 h-1.5 rounded-full bg-white/60" />
                      </div>
                      <select
                        value={editTypeValue}
                        onChange={(e) => setEditTypeValue(e.target.value)}
                        className="flex-1 px-2 py-1 rounded text-xs bg-white/90 text-slate-900 focus:outline-none focus:ring-2 focus:ring-white/50"
                        autoFocus
                      >
                        <option value="Standard">Standard</option>
                        <option value="Home Call">Home Call</option>
                        <option value="In-House Call">In-House Call</option>
                        <option value="Strategic">Strategic</option>
                      </select>
                      <button
                        onClick={() => {
                          handleUpdateType(editTypeValue);
                          setIsEditingType(false);
                        }}
                        className="px-2 py-1 bg-white/90 text-[#00548B] rounded text-xs font-medium hover:bg-white transition-colors"
                      >
                        Save
                      </button>
                      <button
                        onClick={() => setIsEditingType(false)}
                        className="px-2 py-1 bg-white/20 text-white rounded text-xs hover:bg-white/30 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Start Duty Bottom Sheet */}
      <Sheet open={showStartSheet} onOpenChange={setShowStartSheet}>
        <SheetContent side="bottom" className="h-[85vh] rounded-t-3xl px-4 flex flex-col">
          <SheetHeader className="text-left mb-4 pt-2">
            <SheetTitle>Start Duty</SheetTitle>
            <SheetDescription>
              Select your assignment and verify the start time.
            </SheetDescription>
          </SheetHeader>
          
          <div className="flex-1 overflow-y-auto pb-4">
            <div className="space-y-4">
              <CheckInSelectionForm
                assignment={startAssignment}
                site={startSite}
                workHoursType={startWorkHoursType}
                onAssignmentChange={setStartAssignment}
                onSiteChange={setStartSite}
                onWorkHoursTypeChange={setStartWorkHoursType}
                size="md"
              />
              
              {/* Start Time with Edit — in Start Duty sheet */}
              <div>
                <label className="block text-slate-700 text-sm mb-2 font-medium">Start Time</label>
                <div className="flex items-center gap-2">
                  <TimeInput24
                    value={startTime}
                    onChange={setStartTime}
                    className="flex-1"
                  />
                  <div className="text-slate-500 text-sm tabular-nums">
                    {startTime}
                  </div>
                </div>
                <p className="text-sm text-slate-500 mt-1.5">
                  💡 Backdating? Edit the time if you forgot to start earlier
                </p>
              </div>
            </div>
          </div>
          
          <div className="sticky bottom-0 bg-white pt-4 pb-4 border-t border-slate-200 -mx-4 px-4">
            <div className="flex gap-3">
              <button
                onClick={() => setShowStartSheet(false)}
                className="flex-1 py-3 px-4 bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-200 transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleStartDuty}
                className="flex-1 py-3 px-4 bg-[#00548B] text-white rounded-xl hover:bg-[#003d66] transition-colors font-medium flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4" />
                Start Duty
              </button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* Switch Duty Bottom Sheet */}
      <Sheet open={showSwitchSheet} onOpenChange={setShowSwitchSheet}>
        <SheetContent side="bottom" className="h-auto max-h-[70vh] rounded-t-3xl px-4 flex flex-col">
          <SheetHeader className="text-left mb-3 pt-2">
            <SheetTitle>Switch to New Duty</SheetTitle>
            <SheetDescription>
              Current duty will be automatically logged and new duty will start immediately.
            </SheetDescription>
          </SheetHeader>
          
          <div className="flex-1 overflow-y-auto">
            <CheckInSelectionForm
              assignment={switchAssignment}
              site={switchSite}
              workHoursType={switchWorkHoursType}
              onAssignmentChange={setSwitchAssignment}
              onSiteChange={setSwitchSite}
              onWorkHoursTypeChange={setSwitchWorkHoursType}
              size="sm"
            />
          </div>
          
          <div className="sticky bottom-0 bg-white pt-3 pb-4 border-t border-slate-200 -mx-4 px-4 mt-3">
            <div className="flex gap-3">
              <button
                onClick={() => setShowSwitchSheet(false)}
                className="flex-1 py-3 px-4 bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-200 transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleSwitchDuty}
                className="flex-1 py-3 px-4 bg-[#00548B] text-white rounded-xl hover:bg-[#003d66] transition-colors font-medium"
              >
                Confirm Switch
              </button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}

// Export a component that can trigger the start duty sheet
export function StartDutyButton({ onStartDuty }: { onStartDuty: () => void }) {
  return (
    <button
      onClick={onStartDuty}
      className="w-full py-4 px-6 bg-gradient-to-r from-[#00548B] to-[#003d66] text-white rounded-2xl font-semibold text-lg flex items-center justify-center gap-3 shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all duration-200"
    >
      <Play className="w-6 h-6" />
      Start Duty
    </button>
  );
}