import { useState } from 'react';
import { WorkEntry } from '../contexts/AppContext';
import { Clock, Calendar, Filter, FileText } from 'lucide-react';

type HistoryProps = {
  workEntries: WorkEntry[];
};

export function History({ workEntries }: HistoryProps) {
  const [filterRotation, setFilterRotation] = useState<string>('all');

  const rotations = ['all', ...Array.from(new Set(workEntries.map(e => e.rotation)))];

  const filteredEntries = filterRotation === 'all'
    ? workEntries
    : workEntries.filter(e => e.rotation === filterRotation);

  const totalHours = filteredEntries.reduce((sum, entry) => sum + (entry.totalHours || 0), 0);

  return (
    <div className="p-4 md:p-8 lg:p-10">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-slate-200/60 p-6 md:p-8">
          <h2 className="text-slate-800 mb-6">Work History</h2>

          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center flex-shrink-0">
              <Filter className="w-5 h-5 text-violet-600" />
            </div>
            <select
              value={filterRotation}
              onChange={(e) => setFilterRotation(e.target.value)}
              className="flex-1 md:max-w-xs px-4 py-3.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 bg-white transition-all duration-200"
            >
              {rotations.map(rotation => (
                <option key={rotation} value={rotation}>
                  {rotation === 'all' ? 'All Rotations' : rotation}
                </option>
              ))}
            </select>
          </div>

          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-xl border border-blue-100">
            <div className="flex items-center justify-between mb-2">
              <p className="text-slate-700 text-sm">Total Hours {filterRotation !== 'all' && `(${filterRotation})`}</p>
              <FileText className="w-5 h-5 text-blue-600" />
            </div>
            <p className="text-blue-600 text-4xl mb-2">{totalHours.toFixed(1)}</p>
            <p className="text-slate-600 text-sm">{filteredEntries.length} {filteredEntries.length === 1 ? 'entry' : 'entries'}</p>
          </div>
        </div>

        <div>
          {filteredEntries.length === 0 ? (
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-slate-200/60 p-12 text-center">
              <div className="w-20 h-20 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-5">
                <Clock className="w-10 h-10 text-slate-400" />
              </div>
              <p className="text-slate-600 mb-2">No entries found</p>
              <p className="text-slate-400 text-sm">Start tracking your hours to see them here</p>
            </div>
          ) : (
            <>
              {/* Mobile View */}
              <div className="md:hidden space-y-4">
                {filteredEntries.map(entry => (
                  <div key={entry.id} className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-slate-200/60 p-5 hover:shadow-md transition-all duration-200">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-slate-800 mb-1">{entry.rotation}</h3>
                        <div className="flex items-center gap-2 text-slate-500 text-sm">
                          <Calendar className="w-4 h-4" />
                          <span>{entry.date}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-blue-600 text-xl">{entry.totalHours?.toFixed(1) || '-'}</p>
                        <p className="text-slate-500 text-sm">hours</p>
                        {!entry.checkOutTime ? (
                          <span className="inline-block mt-2 px-3 py-1 bg-emerald-100 text-emerald-700 text-xs rounded-full">
                            Active
                          </span>
                        ) : entry.submitted ? (
                          <span className="inline-block mt-2 px-3 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                            Submitted
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-200">
                      <div className="flex items-center gap-2 text-slate-600 text-sm">
                        <Clock className="w-4 h-4" />
                        <span>
                          {entry.checkInTime} - {entry.checkOutTime || 'In Progress'}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table View */}
              <div className="hidden md:block bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-slate-200/60 overflow-hidden">
                <table className="w-full">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="px-6 py-4 text-left text-slate-700 text-sm">Date</th>
                      <th className="px-6 py-4 text-left text-slate-700 text-sm">Rotation</th>
                      <th className="px-6 py-4 text-left text-slate-700 text-sm">Check In</th>
                      <th className="px-6 py-4 text-left text-slate-700 text-sm">Check Out</th>
                      <th className="px-6 py-4 text-left text-slate-700 text-sm">Hours</th>
                      <th className="px-6 py-4 text-left text-slate-700 text-sm">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {filteredEntries.map(entry => (
                      <tr key={entry.id} className="hover:bg-slate-50/80 transition-all duration-150">
                        <td className="px-6 py-4 text-slate-900">{entry.date}</td>
                        <td className="px-6 py-4 text-slate-900">{entry.rotation}</td>
                        <td className="px-6 py-4 text-slate-600 text-sm">{entry.checkInTime}</td>
                        <td className="px-6 py-4 text-slate-600 text-sm">{entry.checkOutTime || 'In Progress'}</td>
                        <td className="px-6 py-4">
                          <span className="text-blue-600">{entry.totalHours?.toFixed(1) || '-'} hrs</span>
                        </td>
                        <td className="px-6 py-4">
                          {!entry.checkOutTime ? (
                            <span className="px-3 py-1.5 bg-emerald-100 text-emerald-700 text-xs rounded-full">
                              Active
                            </span>
                          ) : entry.submitted ? (
                            <span className="px-3 py-1.5 bg-blue-100 text-blue-700 text-xs rounded-full">
                              Submitted
                            </span>
                          ) : (
                            <span className="px-3 py-1.5 bg-slate-100 text-slate-700 text-xs rounded-full">
                              Complete
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}