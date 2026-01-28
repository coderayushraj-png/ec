
import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import { User, Complaint, ComplaintStatus, ComplaintCategory, AdminActivity, Notification, UrgencyLevel } from '../types';
import { DEPARTMENTS, Icons } from '../constants';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { suggestResolution } from '../geminiService';

interface AdminDashboardProps {
  user: User;
  complaints: Complaint[];
  activities: AdminActivity[];
  onLogout: () => void;
  onUpdate: (id: string, updates: Partial<Complaint>) => void;
  logActivity: (action: string, targetId: string, details: string) => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  notifications: Notification[];
  markNotificationsRead: () => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ user, complaints, activities, onLogout, onUpdate, logActivity, isDarkMode, toggleDarkMode, notifications, markNotificationsRead }) => {
  const [filter, setFilter] = useState<ComplaintStatus | 'ALL'>('ALL');
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [activeTab, setActiveTab] = useState<'LIST' | 'ANALYTICS' | 'LOG'>('LIST');
  const [logSearch, setLogSearch] = useState('');
  const [isSuggesting, setIsSuggesting] = useState(false);

  const filteredComplaints = filter === 'ALL' ? complaints : complaints.filter(c => c.status === filter);
  const totalComplaints = complaints.length;

  const filteredActivities = activities.filter(act => 
    act.action.toLowerCase().includes(logSearch.toLowerCase()) ||
    act.details.toLowerCase().includes(logSearch.toLowerCase()) ||
    act.targetId.toLowerCase().includes(logSearch.toLowerCase())
  );

  // Analytics data
  const statusData = [
    { name: 'Pending', value: complaints.filter(c => c.status === ComplaintStatus.PENDING).length, color: '#f59e0b' },
    { name: 'In Progress', value: complaints.filter(c => c.status === ComplaintStatus.IN_PROGRESS).length, color: '#3b82f6' },
    { name: 'Resolved', value: complaints.filter(c => c.status === ComplaintStatus.RESOLVED).length, color: '#10b981' }
  ];

  const categoryData = Object.values(ComplaintCategory).map(cat => ({
    name: cat,
    count: complaints.filter(c => c.category === cat).length
  }));

  const handleUpdateStatus = (id: string, status: ComplaintStatus) => {
    const oldStatus = complaints.find(c => c.id === id)?.status;
    onUpdate(id, { status });
    logActivity('Status Updated', id, `Status changed from ${oldStatus} to ${status}`);
    setSelectedComplaint(prev => prev ? { ...prev, status } : null);
  };

  const handleAssignDept = (id: string, dept: string) => {
    const oldDept = complaints.find(c => c.id === id)?.assignedDept || 'Unassigned';
    onUpdate(id, { assignedDept: dept, status: ComplaintStatus.IN_PROGRESS });
    logActivity('Department Assigned', id, `Assigned to ${dept} (prev: ${oldDept})`);
    setSelectedComplaint(prev => prev ? { ...prev, assignedDept: dept, status: ComplaintStatus.IN_PROGRESS } : null);
  };

  const handleAddRemark = (id: string, remarks: string) => {
    onUpdate(id, { remarks });
    logActivity('Remark Added', id, `Added note: "${remarks.substring(0, 30)}..."`);
    setSelectedComplaint(prev => prev ? { ...prev, remarks } : null);
  };

  const handleAutoSuggest = async () => {
    if (!selectedComplaint) return;
    setIsSuggesting(true);
    const suggestion = await suggestResolution(selectedComplaint.title, selectedComplaint.description);
    handleAddRemark(selectedComplaint.id, suggestion);
    setIsSuggesting(false);
  };

  // Custom Enhanced Tooltip Component
  const CustomTooltip = ({ active, payload, total }: any) => {
    if (active && payload && payload.length) {
      const value = payload[0].value;
      const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
      return (
        <div className="glass p-3 rounded-xl shadow-xl border-slate-200 dark:border-slate-700 text-xs font-semibold animate-in fade-in zoom-in duration-200">
          <p className="text-slate-900 dark:text-white mb-2 pb-1 border-b border-slate-100 dark:border-slate-800">{payload[0].name}</p>
          <div className="space-y-1">
            <p className="text-slate-500 dark:text-slate-400 flex justify-between gap-4">
              <span>Count:</span>
              <span className="text-indigo-600 dark:text-indigo-400 font-bold">{value}</span>
            </p>
            {total > 0 && (
              <p className="text-slate-500 dark:text-slate-400 flex justify-between gap-4">
                <span>Share:</span>
                <span className="text-indigo-600 dark:text-indigo-400 font-bold">{percentage}%</span>
              </p>
            )}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      <Navbar 
        user={user} 
        onLogout={onLogout} 
        isDarkMode={isDarkMode} 
        toggleDarkMode={toggleDarkMode} 
        notifications={notifications}
        markNotificationsRead={markNotificationsRead}
      />
      
      <main className="max-w-7xl mx-auto pt-24 px-4 pb-20">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Admin Console</h1>
            <p className="text-slate-500 dark:text-slate-400">Manage institution-wide grievances and reports</p>
          </div>
          <div className="flex bg-white dark:bg-slate-900 p-1 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 self-start transition-colors">
            {[
              { id: 'LIST', label: 'Complaints' },
              { id: 'ANALYTICS', label: 'Analytics' },
              { id: 'LOG', label: 'Activity Log' }
            ].map(tab => (
              <button 
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${activeTab === tab.id ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400'}`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </header>

        {activeTab === 'LIST' && (
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              {/* Filter Bar */}
              <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-hide">
                {['ALL', ...Object.values(ComplaintStatus)].map(s => (
                  <button 
                    key={s}
                    onClick={() => setFilter(s as any)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold shrink-0 transition-all ${filter === s ? 'bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white' : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'}`}
                  >
                    {s.replace('_', ' ')}
                  </button>
                ))}
              </div>

              {/* Table / List */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden transition-colors">
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800">
                      <tr>
                        <th className="px-6 py-4 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase">Complaint</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase">Student</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase">Status</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                      {filteredComplaints.map(c => (
                        <tr 
                          key={c.id} 
                          onClick={() => setSelectedComplaint(c)}
                          className={`hover:bg-indigo-50/30 dark:hover:bg-indigo-900/10 cursor-pointer transition-colors ${selectedComplaint?.id === c.id ? 'bg-indigo-50/50 dark:bg-indigo-900/20' : ''}`}
                        >
                          <td className="px-6 py-5">
                            <div className="flex items-center gap-2">
                                {c.urgency === UrgencyLevel.HIGH && (
                                    <span className="relative flex h-2 w-2">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                                        <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                                    </span>
                                )}
                                <p className="font-bold text-slate-900 dark:text-white text-sm truncate max-w-[200px]">{c.title}</p>
                            </div>
                            <p className="text-xs text-slate-400 dark:text-slate-500">{c.category}</p>
                          </td>
                          <td className="px-6 py-5">
                            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{c.isAnonymous ? 'Anonymous' : c.studentName}</p>
                            <p className="text-xs text-slate-400 dark:text-slate-500">{new Date(c.createdAt).toLocaleDateString()}</p>
                          </td>
                          <td className="px-6 py-5">
                            <span className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider ${
                              c.status === ComplaintStatus.RESOLVED ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                              c.status === ComplaintStatus.IN_PROGRESS ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                              'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                            }`}>
                              {c.status.replace('_', ' ')}
                            </span>
                          </td>
                          <td className="px-6 py-5 text-right">
                            <button className="text-indigo-600 dark:text-indigo-400 text-xs font-bold">Manage</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Detail Panel */}
            <div className="lg:col-span-1">
              {selectedComplaint ? (
                <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-lg border border-indigo-50 dark:border-slate-800 p-6 sticky top-24 transition-colors">
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white">Complaint Details</h3>
                      <p className="text-xs text-slate-400 dark:text-slate-500 tracking-wider">#{selectedComplaint.id.toUpperCase().substring(0,8)}</p>
                    </div>
                    <button onClick={() => setSelectedComplaint(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                  </div>

                  <div className="space-y-6">
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                             <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase">Subject</p>
                             <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest ${selectedComplaint.urgency === UrgencyLevel.HIGH ? 'bg-red-100 text-red-600' : 'bg-slate-100 text-slate-500'}`}>
                                {selectedComplaint.urgency}
                             </span>
                        </div>
                      <p className="text-sm font-medium text-slate-800 dark:text-slate-200 leading-relaxed">{selectedComplaint.title}</p>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase mb-2">Description</p>
                      <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl text-sm text-slate-600 dark:text-slate-400 max-h-40 overflow-y-auto">
                        {selectedComplaint.description}
                      </div>
                    </div>

                    <div className="pt-6 border-t border-slate-100 dark:border-slate-800 space-y-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase mb-2">Update Status</label>
                        <select 
                          value={selectedComplaint.status}
                          onChange={(e) => handleUpdateStatus(selectedComplaint.id, e.target.value as ComplaintStatus)}
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-semibold focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                        >
                          {Object.values(ComplaintStatus).map(s => (
                            <option key={s} value={s}>{s.replace('_', ' ')}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase mb-2">Assign Department</label>
                        <select 
                          value={selectedComplaint.assignedDept || ''}
                          onChange={(e) => handleAssignDept(selectedComplaint.id, e.target.value)}
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-semibold focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                        >
                          <option value="">Select Department</option>
                          {DEPARTMENTS.map(d => (
                            <option key={d} value={d}>{d}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <div className="flex justify-between items-center mb-2">
                            <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase">Internal Remark</label>
                            <button 
                                onClick={handleAutoSuggest}
                                disabled={isSuggesting}
                                className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1 hover:underline disabled:opacity-50"
                            >
                                {isSuggesting ? 'Thinking...' : '✨ Suggest AI Response'}
                            </button>
                        </div>
                        <textarea 
                          rows={2}
                          placeholder="Add a closing remark or note..."
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                          value={selectedComplaint.remarks || ''}
                          onChange={(e) => handleAddRemark(selectedComplaint.id, e.target.value)}
                        ></textarea>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-slate-100 dark:bg-slate-900/50 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-800 p-12 text-center sticky top-24 transition-colors">
                  <div className="w-16 h-16 bg-slate-200 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
                    <Icons.Search />
                  </div>
                  <p className="text-slate-500 dark:text-slate-500 font-medium">Select a complaint to view details and take action</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'ANALYTICS' && (
          <div className="grid md:grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 transition-colors">
              <h3 className="text-lg font-bold mb-8 dark:text-white">Resolution Status Distribution</h3>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusData}
                      cx="50%"
                      cy="50%"
                      innerRadius={65}
                      outerRadius={105}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="none"
                    >
                      {statusData.map((entry, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={entry.color} 
                          className="cursor-pointer transition-all duration-300 hover:opacity-80"
                        />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip total={totalComplaints} />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex justify-center flex-wrap gap-6 mt-4">
                {statusData.map(s => (
                  <div key={s.name} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: s.color }}></div>
                    <span className="text-xs font-bold text-slate-600 dark:text-slate-400">{s.name} ({s.value})</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 transition-colors">
              <h3 className="text-lg font-bold mb-8 dark:text-white">Complaints by Category</h3>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categoryData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? "#1e293b" : "#f1f5f9"} />
                    <XAxis dataKey="name" fontSize={10} axisLine={false} tickLine={false} tick={{ fill: isDarkMode ? '#64748b' : '#94a3b8' }} />
                    <YAxis fontSize={10} axisLine={false} tickLine={false} tick={{ fill: isDarkMode ? '#64748b' : '#94a3b8' }} />
                    <Tooltip 
                      cursor={{ fill: isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.02)' }}
                      content={<CustomTooltip total={totalComplaints} />}
                    />
                    <Bar dataKey="count" radius={[6, 6, 0, 0]} barSize={40}>
                      {categoryData.map((entry, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill="#6366f1"
                          className="cursor-pointer transition-all duration-300 hover:fill-indigo-500"
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'LOG' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 transition-colors flex flex-col sm:flex-row gap-4 justify-between items-center">
              <h3 className="text-xl font-bold dark:text-white">Admin Activity Log</h3>
              <div className="relative w-full sm:w-64">
                <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-slate-400">
                  <Icons.Search />
                </div>
                <input 
                  type="text" 
                  placeholder="Search log records..."
                  className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                  value={logSearch}
                  onChange={e => setLogSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden transition-colors">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800">
                    <tr>
                      <th className="px-6 py-4 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase">Timestamp</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase">Admin</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase">Action</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase">Target ID</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                    {filteredActivities.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-6 py-12 text-center text-slate-400 italic">No activity logs found.</td>
                      </tr>
                    ) : (
                      filteredActivities.map(act => (
                        <tr key={act.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                          <td className="px-6 py-4 text-xs text-slate-500 dark:text-slate-400 font-mono">
                            {new Date(act.timestamp).toLocaleString()}
                          </td>
                          <td className="px-6 py-4 text-sm font-semibold text-slate-900 dark:text-slate-200">
                            {act.adminName}
                          </td>
                          <td className="px-6 py-4">
                            <span className="px-2 py-1 rounded-md bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 text-[10px] font-black uppercase tracking-wider">
                              {act.action}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-xs font-mono text-slate-400">
                            {act.targetId.toUpperCase().substring(0,8)}
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">
                            {act.details}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;
