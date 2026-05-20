import { Layout } from '../components/Layout';
import { Clock, TrendingUp, AlertTriangle } from 'lucide-react';

export default function TaskPage() {
  return (
    <Layout title="Task">
      <div className="p-4 space-y-4">
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Clock className="w-8 h-8 text-slate-400" />
          </div>
          <h2 className="text-slate-900 text-xl font-semibold mb-2">Task Management</h2>
          <p className="text-slate-500 text-sm">Coming soon...</p>
        </div>
      </div>
    </Layout>
  );
}
