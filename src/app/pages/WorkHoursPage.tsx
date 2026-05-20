import { WeeklySubmit } from '../components/WeeklySubmit';
import { Layout } from '../components/Layout';
import { useApp } from '../contexts/AppContext';
import { useSearchParams } from 'react-router';

export default function WorkHoursPage() {
  const { workEntries, currentRotation, addWorkEntry, updateWorkEntry, deleteWorkEntry, submitWeek } = useApp();
  const [searchParams] = useSearchParams();
  const dateParam = searchParams.get('date');

  return (
    <Layout title="Work Hours" showFloatingButton={true}>
      <WeeklySubmit 
        workEntries={workEntries}
        onSubmitWeek={submitWeek}
        onAddEntry={addWorkEntry}
        onUpdateEntry={updateWorkEntry}
        onDeleteEntry={deleteWorkEntry}
        currentRotation={currentRotation}
        initialDate={dateParam || undefined}
      />
    </Layout>
  );
}