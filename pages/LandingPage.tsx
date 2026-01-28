
import React from 'react';
import Navbar from '../components/Navbar';
import { Icons } from '../constants';
import { Notification } from '../types';

interface LandingPageProps {
  onAction: (action: 'LOGIN' | 'REGISTER') => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  notifications: Notification[];
  markNotificationsRead: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onAction, isDarkMode, toggleDarkMode, notifications, markNotificationsRead }) => {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      <Navbar 
        onAction={onAction} 
        isDarkMode={isDarkMode} 
        toggleDarkMode={toggleDarkMode} 
        notifications={notifications} 
        markNotificationsRead={markNotificationsRead} 
      />
      
      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6 hero-gradient relative overflow-hidden transition-all duration-300">
        <div className="max-w-7xl mx-auto relative z-10 text-center lg:text-left flex flex-col lg:flex-row items-center gap-12">
          <div className="flex-1 space-y-8">
            <h1 className="text-5xl lg:text-7xl font-extrabold text-slate-900 dark:text-white leading-tight">
              Raise Your Concerns. <br />
              <span className="text-indigo-600 dark:text-indigo-400">We’ll Resolve Them.</span>
            </h1>
            <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto lg:mx-0">
              Resolvea helps students communicate issues transparently and securely. A unified platform for colleges to track, manage, and resolve grievances with accountability.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <button 
                onClick={() => onAction('REGISTER')}
                className="w-full sm:w-auto px-8 py-4 bg-indigo-600 text-white rounded-2xl font-bold text-lg shadow-xl shadow-indigo-200 dark:shadow-indigo-900/20 hover:bg-indigo-700 hover:-translate-y-1 transition-all"
              >
                File a Complaint
              </button>
              <button 
                onClick={() => onAction('LOGIN')}
                className="w-full sm:w-auto px-8 py-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 rounded-2xl font-bold text-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
              >
                Track Status
              </button>
            </div>
          </div>
          <div className="flex-1 w-full max-w-lg lg:max-w-none">
            <div className="relative">
              <div className="absolute -top-10 -right-10 w-64 h-64 bg-indigo-100 dark:bg-indigo-900/20 rounded-full blur-3xl opacity-50"></div>
              <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-purple-100 dark:bg-purple-900/20 rounded-full blur-3xl opacity-50"></div>
              <div className="glass rounded-3xl p-6 shadow-2xl relative overflow-hidden border-indigo-100 dark:border-slate-800">
                <div className="flex items-center justify-between mb-8">
                  <div className="h-4 w-32 bg-slate-200 dark:bg-slate-700 rounded-full"></div>
                  <div className="h-8 w-8 bg-indigo-50 dark:bg-slate-800 rounded-lg"></div>
                </div>
                <div className="space-y-4">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="flex gap-4 p-4 rounded-xl bg-white dark:bg-slate-900/50 border border-slate-50 dark:border-slate-800">
                      <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${i === 1 ? 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400' : i === 2 ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' : 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400'}`}>
                        {i === 1 ? <Icons.Clock /> : i === 2 ? <Icons.Alert /> : <Icons.Check />}
                      </div>
                      <div className="flex-1 space-y-2">
                        <div className="h-4 w-3/4 bg-slate-100 dark:bg-slate-800 rounded"></div>
                        <div className="h-3 w-1/2 bg-slate-50 dark:bg-slate-800/50 rounded"></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-24 px-6 bg-white dark:bg-slate-950 transition-colors">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">How Resolvea Works</h2>
            <p className="text-slate-600 dark:text-slate-400">Simplicity at the core of grievance management.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Submit Complaint', desc: 'Detail your concern, select category, and choose to remain anonymous if needed.' },
              { step: '02', title: 'Review & Assign', desc: 'Admins review the complaint and assign it to the relevant department head.' },
              { step: '03', title: 'Resolution & Feedback', desc: 'Track progress in real-time and provide feedback once the issue is resolved.' }
            ].map((s, idx) => (
              <div key={idx} className="p-8 rounded-3xl border border-slate-100 dark:border-slate-800 hover:border-indigo-100 dark:hover:border-indigo-900 transition-colors group">
                <span className="text-5xl font-black text-slate-100 dark:text-slate-900 group-hover:text-indigo-50 dark:group-hover:text-indigo-950 transition-colors">{s.step}</span>
                <h3 className="text-xl font-bold mt-4 mb-2 dark:text-white">{s.title}</h3>
                <p className="text-slate-600 dark:text-slate-400">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust Stats */}
      <section className="py-20 bg-indigo-600 dark:bg-indigo-700 text-white">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-3 gap-12 text-center">
          <div>
            <div className="text-5xl font-extrabold mb-2">1,250+</div>
            <div className="text-indigo-100">Complaints Resolved</div>
          </div>
          <div>
            <div className="text-5xl font-extrabold mb-2">24h</div>
            <div className="text-indigo-100">Avg. Response Time</div>
          </div>
          <div>
            <div className="text-5xl font-extrabold mb-2">98%</div>
            <div className="text-indigo-100">Student Satisfaction</div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-slate-200 dark:border-slate-800 px-6 bg-slate-50 dark:bg-slate-950 transition-colors">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">R</div>
            <span className="text-lg font-bold tracking-tight text-slate-800 dark:text-slate-200">Resolvea</span>
          </div>
          <div className="flex space-x-8 text-sm font-medium text-slate-500 dark:text-slate-400">
            <a href="#" className="hover:text-indigo-600 dark:hover:text-indigo-400">Privacy Policy</a>
            <a href="#" className="hover:text-indigo-600 dark:hover:text-indigo-400">Terms of Service</a>
            <a href="#" className="hover:text-indigo-600 dark:hover:text-indigo-400">Contact Us</a>
          </div>
          <p className="text-sm text-slate-400 dark:text-slate-500">© 2024 Resolvea College Systems. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
