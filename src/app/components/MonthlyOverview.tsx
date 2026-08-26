import { WorkEntry } from '../contexts/AppContext';
import { Calendar, CheckCircle, AlertTriangle, CalendarX2, ChevronDown, Users } from 'lucide-react';
import { useState } from 'react';

type MonthlyOverviewProps = {
  workEntries: WorkEntry[];
  currentMonth?: Date;
};

type DayStatus = 'compliant' | 'non-compliant' | 'incomplete' | 'day-off' | 'conference' | 'empty';

function getDayStatus(entries: WorkEntry[]): DayStatus {
  if (entries.length === 0) return 'empty';
  
  const dayOffEntry = entries.find(e => e.isDayOff);
  if (dayOffEntry) return 'day-off';

  // Check for conference
  const conferenceEntry = entries.find(e => e.shiftType === 'Conference');
  if (conferenceEntry) return 'conference';
  
  const incompleteEntry = entries.find(e => !e.checkOutTime);
  if (incompleteEntry) return 'incomplete';
  
  const totalHours = entries.reduce((sum, e) => sum + (e.totalHours || 0), 0);
  
  // Check for violations
  const hasLongShift = entries.some(e => e.totalHours && e.totalHours > 24);
  
  if (hasLongShift) return 'non-compliant';
  
  return 'compliant';
}

function getDayClasses(status: DayStatus, isToday: boolean, isCurrentMonth: boolean): string {
  const baseClasses = 'aspect-square flex items-center justify-center text-sm rounded-lg transition-all duration-200 relative';
  
  if (!isCurrentMonth) {
    return `${baseClasses} text-slate-500 bg-slate-50`;
  }
  
  if (isToday) {
    switch (status) {
      case 'compliant':
        return `${baseClasses} bg-emerald-500 text-white font-semibold ring-2 ring-emerald-600 ring-offset-2`;
      case 'non-compliant':
        return `${baseClasses} bg-slate-500 text-white font-semibold ring-2 ring-slate-600 ring-offset-2`;
      case 'incomplete':
        return `${baseClasses} bg-amber-400 text-white font-semibold ring-2 ring-amber-500 ring-offset-2`;
      case 'day-off':
        return `${baseClasses} bg-blue-500 text-white font-semibold ring-2 ring-blue-600 ring-offset-2`;
      case 'conference':
        return `${baseClasses} bg-purple-500 text-white font-semibold ring-2 ring-purple-600 ring-offset-2`;
      default:
        return `${baseClasses} bg-slate-200 text-slate-800 font-semibold ring-2 ring-slate-400 ring-offset-2`;
    }
  }
  
  switch (status) {
    case 'compliant':
      return `${baseClasses} bg-emerald-100 text-emerald-900 hover:bg-emerald-200 font-medium`;
    case 'non-compliant':
      return `${baseClasses} bg-slate-100 text-slate-700 hover:bg-slate-200 font-medium`;
    case 'incomplete':
      return `${baseClasses} bg-amber-100 text-amber-900 hover:bg-amber-200 font-medium`;
    case 'day-off':
      return `${baseClasses} bg-blue-100 text-blue-900 hover:bg-blue-200 font-medium`;
    case 'conference':
      return `${baseClasses} bg-purple-100 text-purple-900 hover:bg-purple-200 font-medium`;
    default:
      return `${baseClasses} text-slate-600 hover:bg-slate-100`;
  }
}

function getStatusIcon(status: DayStatus): JSX.Element | null {
  const iconClasses = 'w-3 h-3 absolute top-0.5 right-0.5';
  
  switch (status) {
    case 'compliant':
      return <CheckCircle className={`${iconClasses} text-emerald-700 opacity-60`} />;
    case 'non-compliant':
      return <AlertTriangle className={`${iconClasses} text-slate-500 opacity-60`} />;
    case 'day-off':
      return <CalendarX2 className={`${iconClasses} text-blue-700 opacity-60`} />;
    case 'conference':
      return <Users className={`${iconClasses} text-purple-700 opacity-60`} />;
    default:
      return null;
  }
}

export function MonthlyOverview({ workEntries, currentMonth = new Date() }: MonthlyOverviewProps) {
  const [selectedMonthOffset, setSelectedMonthOffset] = useState(0);
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  // Calculate the display month based on offset
  const displayMonth = new Date(currentMonth);
  displayMonth.setMonth(currentMonth.getMonth() + selectedMonthOffset);
  
  const year = displayMonth.getFullYear();
  const month = displayMonth.getMonth();
  
  // Generate available months for dropdown (3 months back, current, 3 months forward)
  const monthOptions = [];
  for (let i = -3; i <= 3; i++) {
    const optionDate = new Date(currentMonth);
    optionDate.setMonth(currentMonth.getMonth() + i);
    
    // Calculate the first and last day of the month for the date range display
    const firstDay = new Date(optionDate.getFullYear(), optionDate.getMonth(), 1);
    const lastDay = new Date(optionDate.getFullYear(), optionDate.getMonth() + 1, 0);
    
    const formatShortDate = (date: Date) => {
      return `${(date.getMonth() + 1).toString().padStart(2, '0')}/${date.getDate().toString().padStart(2, '0')}/${date.getFullYear().toString().slice(-2)}`;
    };
    
    monthOptions.push({
      offset: i,
      label: `${formatShortDate(firstDay)} - ${formatShortDate(lastDay)}`,
      monthName: optionDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    });
  }
  
  // Get first day of month and last day of month
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  
  // Get the day of week for the first day (0 = Sunday)
  const startDayOfWeek = firstDay.getDay();
  
  // Calculate days from previous month to show
  const prevMonthLastDay = new Date(year, month, 0);
  const prevMonthDays = [];
  for (let i = startDayOfWeek - 1; i >= 0; i--) {
    const day = prevMonthLastDay.getDate() - i;
    prevMonthDays.push({
      day,
      date: new Date(year, month - 1, day),
      isCurrentMonth: false
    });
  }
  
  // Current month days
  const currentMonthDays = [];
  for (let day = 1; day <= lastDay.getDate(); day++) {
    currentMonthDays.push({
      day,
      date: new Date(year, month, day),
      isCurrentMonth: true
    });
  }
  
  // Next month days to fill the grid
  const totalCells = prevMonthDays.length + currentMonthDays.length;
  const remainingCells = 42 - totalCells; // 6 rows × 7 days
  const nextMonthDays = [];
  for (let day = 1; day <= remainingCells; day++) {
    nextMonthDays.push({
      day,
      date: new Date(year, month + 1, day),
      isCurrentMonth: false
    });
  }
  
  const allDays = [...prevMonthDays, ...currentMonthDays, ...nextMonthDays];
  
  // Get status for each day
  const daysWithStatus = allDays.map(dayInfo => {
    const dateString = dayInfo.date.toLocaleDateString();
    const dayEntries = workEntries.filter(e => e.date === dateString);
    const status = getDayStatus(dayEntries);
    const isToday = dayInfo.date.getTime() === today.getTime();
    
    return {
      ...dayInfo,
      status,
      isToday,
      entries: dayEntries
    };
  });
  
  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-slate-200/60 p-4 md:p-8">
      {/* Header */}
      <div className="flex flex-col gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: '#1b3950' }}>
            <Calendar className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-slate-800">Monthly Overview</h3>
            <p className="text-slate-500 text-sm">
              {displayMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </p>
          </div>
        </div>
        
        {/* Review Period Dropdown */}
        <div className="flex flex-col items-start gap-1">
          <label className="text-slate-500 text-sm font-medium">Review Period</label>
          <div className="relative w-full">
            <select
              value={selectedMonthOffset}
              onChange={(e) => setSelectedMonthOffset(parseInt(e.target.value))}
              className="w-full appearance-none bg-white border border-slate-200 rounded-lg pl-3 pr-8 py-2 text-sm text-slate-700 font-medium cursor-pointer hover:border-[#1b3950] focus:outline-none focus:ring-2 focus:ring-[#1b3950]/20 focus:border-[#1b3950] transition-all duration-200"
            >
              {monthOptions.map(option => (
                <option key={option.offset} value={option.offset}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-2.5 top-1/2 transform -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="mb-5">
        {/* Weekday headers */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map(day => (
            <div key={day} className="text-center text-sm font-medium text-slate-500 py-2">
              {day}
            </div>
          ))}
        </div>
        
        {/* Calendar days */}
        <div className="grid grid-cols-7 gap-1">
          {daysWithStatus.map((dayInfo, index) => {
            const totalHours = dayInfo.entries.reduce((sum, e) => sum + (e.totalHours || 0), 0);
            
            return (
              <div
                key={index}
                className={getDayClasses(dayInfo.status, dayInfo.isToday, dayInfo.isCurrentMonth)}
                title={
                  dayInfo.status !== 'empty'
                    ? `${dayInfo.date.toLocaleDateString()}: ${totalHours.toFixed(1)} hours - ${dayInfo.status}`
                    : dayInfo.date.toLocaleDateString()
                }
              >
                {dayInfo.day}
                {dayInfo.isCurrentMonth && getStatusIcon(dayInfo.status)}
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="pt-5 border-t border-slate-200">
        <p className="text-slate-600 text-sm mb-3 font-medium">Legend</p>
        <div className="flex flex-wrap gap-x-6 gap-y-3">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-emerald-100 border border-emerald-200 flex items-center justify-center">
              <CheckCircle className="w-3 h-3 text-emerald-700" />
            </div>
            <span className="text-sm text-slate-600">Compliant</span>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-red-100 border border-red-200 flex items-center justify-center">
              <AlertTriangle className="w-3 h-3 text-red-700" />
            </div>
            <span className="text-sm text-slate-600">Non-compliant</span>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-amber-100 border border-amber-200"></div>
            <span className="text-sm text-slate-600">Incomplete</span>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-blue-100 border border-blue-200 flex items-center justify-center">
              <CalendarX2 className="w-3 h-3 text-blue-700" />
            </div>
            <span className="text-sm text-slate-600">No Shift Scheduled</span>
          </div>

          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-purple-100 border border-purple-200 flex items-center justify-center">
              <Users className="w-3 h-3 text-purple-700" />
            </div>
            <span className="text-sm text-slate-600">Conference</span>
          </div>

          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-slate-200 border border-slate-400 ring-2 ring-slate-400 ring-offset-1"></div>
            <span className="text-sm text-slate-600">Today</span>
          </div>
        </div>
      </div>
    </div>
  );
}