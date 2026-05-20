import { Layout } from '../components/Layout';
import { MoreHorizontal, User, Settings, LogOut, HelpCircle } from 'lucide-react';

export default function MorePage() {
  return (
    <Layout title="More">
      <div className="p-4 space-y-4">
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <MoreHorizontal className="w-8 h-8 text-slate-400" />
          </div>
          <h2 className="text-slate-900 text-xl font-semibold mb-2">More</h2>
          <p className="text-slate-500 text-sm">Additional settings and options</p>
        </div>
        
        {/* Menu Options */}
        <div className="space-y-2">
          <button className="w-full flex items-center gap-3 p-4 bg-white rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors">
            <User className="w-5 h-5 text-slate-600" />
            <span className="text-slate-700 font-medium">Profile</span>
          </button>
          
          <button className="w-full flex items-center gap-3 p-4 bg-white rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors">
            <Settings className="w-5 h-5 text-slate-600" />
            <span className="text-slate-700 font-medium">Settings</span>
          </button>
          
          <button className="w-full flex items-center gap-3 p-4 bg-white rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors">
            <HelpCircle className="w-5 h-5 text-slate-600" />
            <span className="text-slate-700 font-medium">Help & Support</span>
          </button>
          
          <button className="w-full flex items-center gap-3 p-4 bg-white rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors">
            <LogOut className="w-5 h-5 text-red-600" />
            <span className="text-red-600 font-medium">Log Out</span>
          </button>
        </div>
      </div>
    </Layout>
  );
}
