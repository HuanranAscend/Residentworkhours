import { createBrowserRouter } from 'react-router';
import CalendarPage from './pages/CalendarPage';
import WorkHoursPage from './pages/WorkHoursPage';
import TaskPage from './pages/TaskPage';
import ProceduresPage from './pages/ProceduresPage';
import MorePage from './pages/MorePage';
import PeriodsPage from './pages/PeriodsPage';
import { AppProvider } from './contexts/AppContext';

// Wrapper component to provide context to all routes
function RootWrapper({ children }: { children: React.ReactNode }) {
  return <AppProvider>{children}</AppProvider>;
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: (
      <RootWrapper>
        <CalendarPage />
      </RootWrapper>
    ),
  },
  {
    path: '/work-hours',
    element: (
      <RootWrapper>
        <WorkHoursPage />
      </RootWrapper>
    ),
  },
  {
    path: '/task',
    element: (
      <RootWrapper>
        <TaskPage />
      </RootWrapper>
    ),
  },
  {
    path: '/procedures',
    element: (
      <RootWrapper>
        <ProceduresPage />
      </RootWrapper>
    ),
  },
  {
    path: '/more',
    element: (
      <RootWrapper>
        <MorePage />
      </RootWrapper>
    ),
  },
  {
    path: '/periods',
    element: (
      <RootWrapper>
        <PeriodsPage />
      </RootWrapper>
    ),
  },
]);