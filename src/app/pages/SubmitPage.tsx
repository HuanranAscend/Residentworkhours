import { WeeklySubmit } from '../components/WeeklySubmit';
import { Layout } from '../components/Layout';
import { useApp } from '../contexts/AppContext';
import { useSearchParams } from 'react-router';

export default function SubmitPage() {
  const { workEntries, currentRotation, addWorkEntry, updateWorkEntry, submitWeek } = useApp();
  const [searchParams] = useSearchParams();
  const dateParam = searchParams.get('date');

  return (
    <Layout title="Submit Timesheet">
      <WeeklySubmit 
        workEntries={workEntries}
        onSubmitWeek={submitWeek}
        onAddEntry={addWorkEntry}
        onUpdateEntry={updateWorkEntry}
        currentRotation={currentRotation}
        initialDate={dateParam || undefined}
      />
    </Layout>
  );
}