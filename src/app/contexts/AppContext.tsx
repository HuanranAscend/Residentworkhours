import { createContext, useContext, useState, ReactNode } from 'react';

export type WorkEntry = {
  id: string;
  rotation: string;
  date: string;
  checkInTime: string;
  checkOutTime?: string;
  totalHours?: number;
  submitted?: boolean;
  weekOf?: string; // ISO date string of the Monday of that week
  assignment?: string;  // specific assignment label (e.g. "NICU", "Night Call")
  location?: string;
  shiftType?: string;
  isDayOff?: boolean; // Mark entry as a day off (24-hour period with no work)
  absenceType?: string; // e.g. 'Vacation', 'Sick Leave', 'Educational Leave'
  submissionNote?: string; // Optional note for justifying violations
  violationNotes?: { message: string; reason: string; comment: string }[];
  checkOutNextDay?: boolean; // End time is on the next calendar day (manual +1 or auto-overnight)
};

interface AppContextType {
  workEntries: WorkEntry[];
  currentRotation: string;
  addWorkEntry: (entry: WorkEntry) => void;
  updateWorkEntry: (id: string, updates: Partial<WorkEntry>) => void;
  deleteWorkEntry: (id: string) => void;
  submitWeek: (weekOf: string, note?: string, violationNotes?: { message: string; reason: string; comment: string }[]) => void;
  setCurrentRotation: (rotation: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  // Initialize with a pre-populated conference day
  const [workEntries, setWorkEntries] = useState<WorkEntry[]>(() => {
    const today = new Date();
    // Target this week's Wednesday
    const day = today.getDay();
    const diff = today.getDate() - day + (day === 0 ? -6 : 1); // Monday
    const monday = new Date(today);
    monday.setDate(diff);
    monday.setHours(0, 0, 0, 0);
    
    const wednesday = new Date(monday);
    wednesday.setDate(monday.getDate() + 2); // Monday + 2 days = Wednesday

    const friday = new Date(monday);
    friday.setDate(monday.getDate() + 4); // Monday + 4 days = Friday

    // The current Thu-start period belongs to the previous Monday (CPMO = -1)
    const prevMonday = new Date(monday);
    prevMonday.setDate(monday.getDate() - 7);
    prevMonday.setHours(0, 0, 0, 0);

    const prevSaturday = new Date(prevMonday);
    prevSaturday.setDate(prevMonday.getDate() + 5); // May 16

    const prevSunday = new Date(prevMonday);
    prevSunday.setDate(prevMonday.getDate() + 6); // May 17

    return [
      {
        id: 'demo-conf-1',
        rotation: 'Internal Medicine',
        date: wednesday.toLocaleDateString(),
        checkInTime: '08:00',
        checkOutTime: '12:00',
        totalHours: 4,
        submitted: false,
        weekOf: monday.toISOString(),
        location: 'Hospital',
        shiftType: 'Conference',
        isDayOff: false,
      },
      {
        id: 'demo-vacation-1',
        rotation: 'Internal Medicine',
        date: friday.toLocaleDateString(),
        checkInTime: '',
        totalHours: 0,
        submitted: false,
        weekOf: monday.toISOString(),
        assignment: 'Vacation',
        absenceType: 'Vacation',
        shiftType: 'Approved',
        isDayOff: true,
      },
      // Absence examples in the current Thu-start period (prev Monday's week)
      {
        id: 'demo-sick-1',
        rotation: 'Internal Medicine',
        date: prevSaturday.toLocaleDateString(),
        checkInTime: '',
        totalHours: 0,
        submitted: false,
        weekOf: prevMonday.toISOString(),
        assignment: 'Sick Leave',
        absenceType: 'Sick Leave',
        shiftType: 'Approved',
        isDayOff: true,
      },
      {
        id: 'demo-conf-away-1',
        rotation: 'Internal Medicine',
        date: prevSunday.toLocaleDateString(),
        checkInTime: '',
        totalHours: 0,
        submitted: false,
        weekOf: prevMonday.toISOString(),
        assignment: 'Away Conference',
        absenceType: 'Away Conference',
        shiftType: 'Approved',
        isDayOff: true,
      },
    ];
  });

  const [currentRotation, setCurrentRotation] = useState<string>('NICU / Internal Medicine');

  const addWorkEntry = (entry: WorkEntry) => {
    setWorkEntries([entry, ...workEntries]);
  };

  const updateWorkEntry = (id: string, updates: Partial<WorkEntry>) => {
    setWorkEntries(workEntries.map(entry => 
      entry.id === id ? { ...entry, ...updates } : entry
    ));
  };

  const deleteWorkEntry = (id: string) => {
    setWorkEntries(prev => prev.filter(entry => entry.id !== id));
  };

  const submitWeek = (weekOf: string, note?: string, violationNotes?: { message: string; reason: string; comment: string }[]) => {
    setWorkEntries(workEntries.map(entry =>
      entry.weekOf === weekOf ? { ...entry, submitted: true, submissionNote: note, violationNotes } : entry
    ));
  };

  return (
    <AppContext.Provider value={{
      workEntries,
      currentRotation,
      addWorkEntry,
      updateWorkEntry,
      deleteWorkEntry,
      submitWeek,
      setCurrentRotation
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}