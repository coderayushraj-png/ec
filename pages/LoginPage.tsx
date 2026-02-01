
import React, { useState } from 'react';
import { UserRole, Notification } from '../types';
import Navbar from '../components/Navbar';

interface LoginPageProps {
  onLogin: (role: UserRole) => void;
  onBack: () => void;
  onRegister: () => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  notifications: Notification[];
  markNotificationsRead: () => void;
}

const LoginPage: React.FC<LoginPageProps> = ({
  onLogin,
  onBack,
  onRegister,
  isDarkMode,
  toggleDarkMode,
  notifications,
  markNotificationsRead
}) => {
  const [role, setRole] = useState<UserRole>('STUDENT');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin(role);
  };

  return (
    <div className="min-h-screen hero-gradient flex flex-col transition-colors duration-300">
      <Navbar
        onAction={(a) => a === 'REGISTER' && onRegister()}
        isDarkMode={isDarkMode}
        toggleDarkMode={toggleDarkMode}
        notifications={notifications}
        markNotificationsRead={markNotificationsRead}
      />

      <div className="flex-1 flex items-center justify-center p-6 pt-24">
        <div className="w-full max-w-md">
          <button
            onClick={onBack}
            className="mb-8 flex items-center text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
          >
            <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            Back to Home
          </button>

          <div className="glass rounded-3xl p-8 shadow-2xl border-white/50 dark:border-slate-800 transition-all">
            <div className="text-center mb-8">
              <div className="w-12 h-12 bg-[#0F766E] rounded-xl flex items-center justify-center text-white font-bold text-2xl mx-auto mb-4">R</div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Welcome Back</h1>
              <p className="text-slate-500 dark:text-slate-400 text-sm">Please enter your details to sign in</p>
            </div>

            <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl mb-6">
              <button
                onClick={() => setRole('STUDENT')}
                className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${role === 'STUDENT' ? 'bg-white dark:bg-slate-700 text-[#0F766E] dark:text-[#14B8A6] shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'}`}
              >
                Student
              </button>
              <button
                onClick={() => setRole('ADMIN')}
                className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${role === 'ADMIN' ? 'bg-white dark:bg-slate-700 text-[#0F766E] dark:text-[#14B8A6] shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'}`}
              >
                Admin
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">College Email</label>
                <input
                  type="email"
                  required
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0F766E] focus:border-transparent transition-all placeholder:text-slate-400 dark:placeholder:text-slate-600"
                  placeholder="you@college.edu"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                />
              </div>
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Password</label>
                  <button type="button" className="text-xs text-[#0F766E] dark:text-[#14B8A6] hover:underline">Forgot password?</button>
                </div>
                <input
                  type="password"
                  required
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0F766E] focus:border-transparent transition-all placeholder:text-slate-400 dark:placeholder:text-slate-600"
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 bg-[#0F766E] text-white rounded-xl font-bold shadow-lg shadow-[#0F766E]/20 hover:bg-[#0D9488] hover:shadow-xl transition-all"
              >
                Sign In
              </button>
            </form>

            <p className="text-center mt-6 text-sm text-slate-500 dark:text-slate-400">
              Don't have an account? <button onClick={onRegister} className="text-[#0F766E] dark:text-[#14B8A6] font-bold hover:underline">Register here</button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
