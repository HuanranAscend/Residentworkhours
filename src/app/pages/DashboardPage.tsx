import { useNavigate } from 'react-router';
import { Dashboard } from '../components/Dashboard';
import { Layout } from '../components/Layout';
import { useApp } from '../contexts/AppContext';

export default function DashboardPage() {
  const navigate = useNavigate();
  const { workEntries, currentRotation, addWorkEntry, updateWorkEntry, setCurrentRotation } = useApp();

  const handleNavigate = (tab: string) => {
    if (tab === 'submit') {
      navigate('/submit');
    } else if (tab === 'history') {
      navigate('/history');
    } else if (tab === 'checkin') {
      navigate('/checkin');
    }
  };

  return (
    <Layout title="Dashboard">
      <Dashboard 
        workEntries={workEntries} 
        onNavigate={handleNavigate}
        currentRotation={currentRotation}
        onRotationChange={setCurrentRotation}
        onAddEntry={addWorkEntry}
        onUpdateEntry={updateWorkEntry}
      />
    </Layout>
  );
}
