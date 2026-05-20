import { History } from '../components/History';
import { Layout } from '../components/Layout';
import { useApp } from '../contexts/AppContext';

export default function HistoryPage() {
  const { workEntries } = useApp();

  return (
    <Layout title="Timesheets History">
      <History workEntries={workEntries} />
    </Layout>
  );
}
