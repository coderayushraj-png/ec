
import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import { User, Complaint, ComplaintStatus, ComplaintCategory, Notification, UrgencyLevel } from '../types';
import { COMPLAINT_CATEGORIES, Icons } from '../constants';
import { analyzeComplaint } from '../geminiService';

interface StudentDashboardProps {
  user: User;
  complaints: Complaint[];
  onLogout: () => void;
  onSubmit: (complaint: any) => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  notifications: Notification[];
  markNotificationsRead: () => void;
}

const StudentDashboard: React.FC<StudentDashboardProps> = ({ user, complaints, onLogout, onSubmit, isDarkMode, toggleDarkMode, notifications, markNotificationsRead }) => {
  const [showModal, setShowModal] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: ComplaintCategory.ACADEMIC,
    urgency: UrgencyLevel.MEDIUM,
    isAnonymous: false
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      status: ComplaintStatus.PENDING
    });
    setFormData({ title: '', description: '', category: ComplaintCategory.ACADEMIC, urgency: UrgencyLevel.MEDIUM, isAnonymous: false });
    setShowModal(false);
  };

  const handleAIAnalyze = async () => {
    if (!formData.title || !formData.description) return;
    setIsAnalyzing(true);
    const result = await analyzeComplaint(formData.title, formData.description);
    if (result) {
      setFormData(prev => ({
        ...prev,
        category: (result.category as ComplaintCategory) || prev.category,
        urgency: (result.urgency as UrgencyLevel) || prev.urgency
      }));
    }
    setIsAnalyzing(false);
  };

  const getStatusColor = (status: ComplaintStatus) => {
    switch (status) {
      case ComplaintStatus.PENDING: return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400';
      case ComplaintStatus.IN_PROGRESS: return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400';
      case ComplaintStatus.RESOLVED: return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
      default: return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400';
    }
  };

  const getUrgencyBadge = (urgency: UrgencyLevel) => {
    switch (urgency) {
      case UrgencyLevel.HIGH: return 'border-red-200 text-red-600 bg-red-50 dark:bg-red-900/20 dark:text-red-400';
      case UrgencyLevel.MEDIUM: return 'border-amber-200 text-amber-600 bg-amber-50 dark:bg-amber-900/20 dark:text-amber-400';
      default: return 'border-slate-200 text-slate-500 bg-slate-50 dark:bg-slate-800 dark:text-slate-400';
    }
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
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">My Dashboard</h1>
            <p className="text-slate-500 dark:text-slate-400">Track and manage your submitted grievances</p>
          </div>
          <button 
            onClick={() => setShowModal(true)}
            className="flex items-center justify-center px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold shadow-lg hover:bg-indigo-700 transition-all gap-2"
          >
            <Icons.Plus />
            New Complaint
          </button>
        </header>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          {[
            { label: 'Total', value: complaints.length, color: 'text-indigo-600 dark:text-indigo-400' },
            { label: 'Pending', value: complaints.filter(c => c.status === ComplaintStatus.PENDING).length, color: 'text-amber-600 dark:text-amber-400' },
            { label: 'Active', value: complaints.filter(c => c.status === ComplaintStatus.IN_PROGRESS).length, color: 'text-blue-600 dark:text-blue-400' },
            { label: 'Resolved', value: complaints.filter(c => c.status === ComplaintStatus.RESOLVED).length, color: 'text-green-600 dark:text-green-400' }
          ].map((stat, i) => (
            <div key={i} className="bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 transition-colors">
              <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">{stat.label}</p>
              <p className={`text-2xl font-black ${stat.color}`}>{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Complaints List */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200 px-2">Complaint History</h2>
          {complaints.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 text-center border-2 border-dashed border-slate-200 dark:border-slate-800">
              <p className="text-slate-500 dark:text-slate-400">No complaints found. Click "New Complaint" to get started.</p>
            </div>
          ) : (
            complaints.map(complaint => (
              <div key={complaint.id} className="bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 hover:shadow-md transition-all">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(complaint.status)}`}>
                        {complaint.status.replace('_', ' ')}
                      </span>
                      <span className={`px-2 py-0.5 rounded border text-[10px] font-bold uppercase tracking-wide ${getUrgencyBadge(complaint.urgency)}`}>
                        {complaint.urgency} Priority
                      </span>
                      <span className="text-xs text-slate-400 dark:text-slate-500 font-medium ml-auto md:ml-0">#{complaint.id.toUpperCase().substring(0,6)} • {new Date(complaint.createdAt).toLocaleDateString()}</span>
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">{complaint.title}</h3>
                    <p className="text-slate-500 dark:text-slate-400 text-sm line-clamp-2">{complaint.description}</p>
                  </div>
                  <div className="flex flex-col items-start md:items-end gap-2 shrink-0">
                    <span className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-lg text-xs font-semibold">{complaint.category}</span>
                    {complaint.isAnonymous && <span className="text-[10px] text-indigo-500 dark:text-indigo-400 font-bold uppercase tracking-widest">Submitted Anonymously</span>}
                  </div>
                </div>
                {complaint.remarks && (
                  <div className="mt-4 pt-4 border-t border-slate-50 dark:border-slate-800">
                    <p className="text-sm font-bold text-slate-800 dark:text-slate-200 mb-1">Admin Remark:</p>
                    <p className="text-sm text-slate-600 dark:text-slate-400 italic">"{complaint.remarks}"</p>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </main>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4 bg-slate-900/40 dark:bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-10 duration-300 transition-colors">
            <div className="px-8 py-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
              <h2 className="text-xl font-bold dark:text-white">New Complaint</h2>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors">
                <svg className="w-5 h-5 dark:text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Issue Title</label>
                  <input 
                    type="text" 
                    required
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                    placeholder="Brief summary of your concern"
                    value={formData.title}
                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                  />
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Category</label>
                    <select 
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                      value={formData.category}
                      onChange={e => setFormData({ ...formData, category: e.target.value as ComplaintCategory })}
                    >
                      {COMPLAINT_CATEGORIES.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Urgency</label>
                    <select 
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                      value={formData.urgency}
                      onChange={e => setFormData({ ...formData, urgency: e.target.value as UrgencyLevel })}
                    >
                      {Object.values(UrgencyLevel).map(u => (
                        <option key={u} value={u}>{u}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="flex flex-col justify-end">
                    <label className="flex items-center space-x-3 cursor-pointer select-none">
                      <input 
                        type="checkbox" 
                        className="w-5 h-5 rounded text-indigo-600 focus:ring-indigo-500 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                        checked={formData.isAnonymous}
                        onChange={e => setFormData({ ...formData, isAnonymous: e.target.checked })}
                      />
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Submit Anonymously</span>
                    </label>
                  </div>
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Detailed Description</label>
                    <button 
                      type="button"
                      disabled={isAnalyzing || !formData.title || !formData.description}
                      onClick={handleAIAnalyze}
                      className="text-xs font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1 hover:text-indigo-700 dark:hover:text-indigo-300 disabled:opacity-50"
                    >
                      {isAnalyzing ? 'Analyzing...' : '✨ Suggest Smart Tags'}
                    </button>
                  </div>
                  <textarea 
                    rows={4}
                    required
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                    placeholder="Describe your issue in detail..."
                    value={formData.description}
                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                  ></textarea>
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-50 dark:border-slate-800">
                <button 
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-6 py-3 font-bold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-8 py-3 bg-indigo-600 text-white rounded-xl font-bold shadow-lg shadow-indigo-100 dark:shadow-indigo-900/20 hover:bg-indigo-700 transition-all"
                >
                  Submit Complaint
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;
