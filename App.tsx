
import React, { useState, useEffect } from 'react';
import { User, Complaint, ComplaintStatus, ComplaintCategory, UserRole, AdminActivity, Notification, UrgencyLevel } from './types';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import StudentDashboard from './pages/StudentDashboard';
import AdminDashboard from './pages/AdminDashboard';

// Initial Mock Data
const MOCK_STUDENT: User = { id: 's1', name: 'John Doe', email: 'john@college.edu', role: 'STUDENT' };
const MOCK_ADMIN: User = { id: 'a1', name: 'Dr. Smith', email: 'admin@college.edu', role: 'ADMIN' };

const INITIAL_COMPLAINTS: Complaint[] = [
  {
    id: 'c1',
    title: 'WIFI connectivity issues in Block B',
    description: 'The wifi signal is very weak and frequently disconnects during peak hours.',
    category: ComplaintCategory.INFRASTRUCTURE,
    status: ComplaintStatus.PENDING,
    urgency: UrgencyLevel.MEDIUM,
    studentId: 's1',
    studentName: 'John Doe',
    isAnonymous: false,
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: 'c2',
    title: 'Late grades for CSE101',
    description: 'It has been 3 weeks since the exams and grades are still not posted.',
    category: ComplaintCategory.ACADEMIC,
    status: ComplaintStatus.IN_PROGRESS,
    urgency: UrgencyLevel.HIGH,
    studentId: 's1',
    studentName: 'John Doe',
    isAnonymous: true,
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    assignedDept: 'Academic Affairs'
  },
  {
    id: 'c3',
    title: 'Food quality in Mess 1',
    description: 'The dinner served yesterday was undercooked and unhygienic.',
    category: ComplaintCategory.HOSTEL,
    status: ComplaintStatus.RESOLVED,
    urgency: UrgencyLevel.LOW,
    studentId: 's2',
    studentName: 'Jane Smith',
    isAnonymous: false,
    createdAt: new Date(Date.now() - 86400000 * 10).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 8).toISOString(),
    assignedDept: 'Hostel Management',
    remarks: 'Kitchen staff has been notified and hygiene standards updated.'
  }
];

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<'LANDING' | 'LOGIN' | 'REGISTER' | 'DASHBOARD'>('LANDING');
  const [complaints, setComplaints] = useState<Complaint[]>(INITIAL_COMPLAINTS);
  const [activities, setActivities] = useState<AdminActivity[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
      setIsDarkMode(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleDarkMode = () => {
    setIsDarkMode(prev => {
      const newVal = !prev;
      if (newVal) {
        document.documentElement.classList.add('dark');
        localStorage.setItem('theme', 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('theme', 'light');
      }
      return newVal;
    });
  };

  const addNotification = (userId: string, title: string, message: string) => {
    const newNotif: Notification = {
      id: `notif-${Date.now()}`,
      userId,
      title,
      message,
      isRead: false,
      timestamp: new Date().toISOString()
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const logActivity = (action: string, targetId: string, details: string) => {
    if (!user || user.role !== 'ADMIN') return;
    const newActivity: AdminActivity = {
      id: `act-${Date.now()}`,
      adminId: user.id,
      adminName: user.name,
      action,
      targetId,
      details,
      timestamp: new Date().toISOString(),
    };
    setActivities(prev => [newActivity, ...prev]);
  };

  // Authentication logic
  const handleLogin = (role: UserRole) => {
    setUser(role === 'STUDENT' ? MOCK_STUDENT : MOCK_ADMIN);
    setView('DASHBOARD');
  };

  const handleLogout = () => {
    setUser(null);
    setView('LANDING');
  };

  const addComplaint = (newComplaint: Omit<Complaint, 'id' | 'createdAt' | 'updatedAt' | 'studentId' | 'studentName'>) => {
    if (!user) return;
    const complaint: Complaint = {
      ...newComplaint,
      id: `c${Date.now()}`,
      studentId: user.id,
      studentName: user.name,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setComplaints([complaint, ...complaints]);
    
    // Notify admins of new high priority issues
    if (complaint.urgency === UrgencyLevel.HIGH) {
      addNotification('ADMIN', 'Critical Issue Reported', `High urgency complaint: ${complaint.title}`);
    }
  };

  const updateComplaint = (id: string, updates: Partial<Complaint>) => {
    setComplaints(prev => prev.map(c => {
      if (c.id === id) {
        const updated = { ...c, ...updates, updatedAt: new Date().toISOString() };
        // Notify student if status changes
        if (updates.status && updates.status !== c.status) {
          addNotification(c.studentId, 'Status Update', `Your complaint "${c.title}" is now ${updates.status.replace('_', ' ')}.`);
        }
        return updated;
      }
      return c;
    }));
  };

  const markNotificationsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const commonProps = { isDarkMode, toggleDarkMode, notifications, markNotificationsRead };

  const renderContent = () => {
    switch (view) {
      case 'LANDING':
        return <LandingPage onAction={(action) => setView(action === 'LOGIN' ? 'LOGIN' : 'REGISTER')} {...commonProps} />;
      case 'LOGIN':
        return <LoginPage onLogin={handleLogin} onBack={() => setView('LANDING')} onRegister={() => setView('REGISTER')} {...commonProps} />;
      case 'REGISTER':
        return <RegisterPage onRegister={() => setView('LOGIN')} onBack={() => setView('LANDING')} onLogin={() => setView('LOGIN')} {...commonProps} />;
      case 'DASHBOARD':
        if (!user) { setView('LANDING'); return null; }
        return user.role === 'ADMIN' ? (
          <AdminDashboard 
            user={user} 
            complaints={complaints} 
            activities={activities}
            onLogout={handleLogout} 
            onUpdate={updateComplaint} 
            logActivity={logActivity}
            {...commonProps} 
          />
        ) : (
          <StudentDashboard user={user} complaints={complaints.filter(c => c.studentId === user.id)} onLogout={handleLogout} onSubmit={addComplaint} {...commonProps} />
        );
      default:
        return <LandingPage onAction={(action) => setView(action === 'LOGIN' ? 'LOGIN' : 'REGISTER')} {...commonProps} />;
    }
  };

  return (
    <div className="min-h-screen">
      {renderContent()}
    </div>
  );
};

export default App;
