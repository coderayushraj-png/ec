
import React, { useState } from 'react';
import { User, Notification } from '../types';
import { Icons } from '../constants';

interface NavbarProps {
  user?: User | null;
  onLogout?: () => void;
  onAction?: (action: 'LOGIN' | 'REGISTER') => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  notifications: Notification[];
  markNotificationsRead: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ 
  user, 
  onLogout, 
  onAction, 
  isDarkMode, 
  toggleDarkMode, 
  notifications = [], 
  markNotificationsRead 
}) => {
  const [showNotifs, setShowNotifs] = useState(false);
  const unreadCount = notifications.filter(n => !n.isRead && (n.userId === user?.id || (user?.role === 'ADMIN' && n.userId === 'ADMIN'))).length;

  const currentNotifications = notifications.filter(n => n.userId === user?.id || (user?.role === 'ADMIN' && n.userId === 'ADMIN'));

  const handleToggleNotifs = () => {
    if (!showNotifs) markNotificationsRead?.();
    setShowNotifs(!showNotifs);
  };

  return (
    <nav className="fixed top-0 w-full z-50 glass border-b border-slate-200 dark:border-slate-800 h-16 flex items-center px-4 md:px-8 transition-all">
      <div className="max-w-7xl mx-auto w-full flex justify-between items-center">
        <div className="flex items-center space-x-2 cursor-pointer" onClick={() => window.location.reload()}>
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg">R</div>
          <span className="text-xl font-bold tracking-tight text-slate-800 dark:text-slate-100 hidden sm:inline">Resolvea</span>
        </div>

        <div className="flex items-center space-x-3 sm:space-x-4">
          <button 
            onClick={toggleDarkMode}
            className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 dark:text-slate-400 transition-colors"
            title="Toggle Theme"
          >
            {isDarkMode ? <Icons.Sun /> : <Icons.Moon />}
          </button>

          {user && (
            <div className="relative">
              <button 
                onClick={handleToggleNotifs}
                className={`p-2 rounded-xl transition-colors relative ${showNotifs ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 dark:text-slate-400'}`}
              >
                <Icons.Bell />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white dark:border-slate-900">
                    {unreadCount}
                  </span>
                )}
              </button>

              {showNotifs && (
                <div className="absolute right-0 mt-3 w-72 sm:w-80 glass dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="p-4 border-b border-slate-50 dark:border-slate-800 flex justify-between items-center">
                    <h4 className="font-bold text-sm dark:text-white">Notifications</h4>
                    <span className="text-[10px] bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-300 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">Updates</span>
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {currentNotifications.length === 0 ? (
                      <div className="p-8 text-center text-slate-400 text-xs">No notifications yet</div>
                    ) : (
                      currentNotifications.map(n => (
                        <div key={n.id} className="p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 border-b border-slate-50 dark:border-slate-800 last:border-0 transition-colors cursor-default">
                          <p className="text-sm font-bold text-slate-900 dark:text-white mb-1">{n.title}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-1">{n.message}</p>
                          <p className="text-[10px] text-slate-400 uppercase tracking-tighter">{new Date(n.timestamp).toLocaleTimeString()}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {user ? (
            <div className="flex items-center space-x-3 sm:space-x-4">
              <div className="hidden sm:flex flex-col items-end">
                <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">{user.name}</span>
                <span className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-widest">{user.role}</span>
              </div>
              <button 
                onClick={onLogout}
                className="px-3 sm:px-4 py-2 rounded-lg text-sm font-medium border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 dark:text-slate-200 transition-colors"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-3">
              <button 
                onClick={() => onAction?.('LOGIN')}
                className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
              >
                Sign In
              </button>
              <button 
                onClick={() => onAction?.('REGISTER')}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-shadow shadow-md hover:shadow-lg"
              >
                Get Started
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
