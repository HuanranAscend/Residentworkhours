import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { WorkEntry } from '../contexts/AppContext';
import { useState } from 'react';

interface CalendarViewProps {
  workEntries: WorkEntry[];
}

export function CalendarView({ workEntries }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  
  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    
    return { daysInMonth, startingDayOfWeek };
  };
  
  const { daysInMonth, startingDayOfWeek } = getDaysInMonth(currentDate);
  
  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };
  
  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };
  
  const getEntriesForDay = (day: number) => {
    const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return workEntries.filter(entry => entry.date === dateStr);
  };
  
  const getTotalHoursForDay = (day: number) => {
    const entries = getEntriesForDay(day);
    return entries.reduce((sum, entry) => sum + (entry.totalHours || 0), 0);
  };
  
  return (
    <div className="p-4 md:p-8 lg:p-10">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-slate-200/60 p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-slate-900 text-2xl">Calendar View</h1>
              <p className="text-slate-600 text-sm mt-1">Track your shifts across the month</p>
            </div>
            <Calendar className="w-8 h-8 text-blue-600" />
          </div>
        </div>

        {/* Calendar */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-slate-200/60 p-6">
          {/* Month Navigation */}
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={previousMonth}
              className="p-2 hover:bg-slate-100 rounded-xl transition-all duration-200"
            >
              <ChevronLeft className="w-6 h-6 text-slate-600" />
            </button>
            
            <h2 className="text-slate-900 text-xl">
              {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
            </h2>
            
            <button
              onClick={nextMonth}
              className="p-2 hover:bg-slate-100 rounded-xl transition-all duration-200"
            >
              <ChevronRight className="w-6 h-6 text-slate-600" />
            </button>
          </div>
          
          {/* Days of week */}
          <div className="grid grid-cols-7 gap-2 mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="text-center text-slate-600 text-sm py-2">
                {day}
              </div>
            ))}
          </div>
          
          {/* Calendar days */}
          <div className="grid grid-cols-7 gap-2">
            {/* Empty cells for days before month starts */}
            {Array.from({ length: startingDayOfWeek }).map((_, i) => (
              <div key={`empty-${i}`} className="aspect-square"></div>
            ))}
            
            {/* Actual days */}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const entries = getEntriesForDay(day);
              const totalHours = getTotalHoursForDay(day);
              const hasEntries = entries.length > 0;
              const today = new Date();
              const isToday = 
                today.getDate() === day &&
                today.getMonth() === currentDate.getMonth() &&
                today.getFullYear() === currentDate.getFullYear();
              
              return (
                <div
                  key={day}
                  className={`aspect-square border rounded-xl p-2 transition-all duration-200 ${
                    isToday
                      ? 'border-blue-500 bg-blue-50'
                      : hasEntries
                      ? 'border-green-200 bg-green-50 hover:bg-green-100'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex flex-col h-full">
                    <div className={`text-sm ${isToday ? 'text-blue-600' : 'text-slate-900'}`}>
                      {day}
                    </div>
                    {hasEntries && (
                      <div className="mt-auto">
                        <div className="text-sm text-green-700 truncate">
                          {totalHours.toFixed(1)}h
                        </div>
                        <div className="text-sm text-slate-500">
                          {entries.length} {entries.length === 1 ? 'shift' : 'shifts'}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Legend */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-slate-200/60 p-6">
          <h3 className="text-slate-900 mb-4">Legend</h3>
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 border border-blue-500 bg-blue-50 rounded"></div>
              <span className="text-slate-600 text-sm">Today</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 border border-green-200 bg-green-50 rounded"></div>
              <span className="text-slate-600 text-sm">Has Shifts</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 border border-slate-200 rounded"></div>
              <span className="text-slate-600 text-sm">No Shifts</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}