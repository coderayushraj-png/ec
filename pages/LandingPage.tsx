import React, { useEffect, useRef } from 'react';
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
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    observerRef.current = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observerRef.current?.unobserve(entry.target); // Trigger once
        }
      });
    }, { threshold: 0.1 });

    const elements = document.querySelectorAll('.animate-on-scroll');
    elements.forEach((el) => observerRef.current?.observe(el));

    return () => observerRef.current?.disconnect();
  }, []);

  return (
    <div className="min-h-screen bg-[#F5F1E8] dark:bg-slate-950 transition-colors duration-300">
      <Navbar
        onAction={onAction}
        isDarkMode={isDarkMode}
        toggleDarkMode={toggleDarkMode}
        notifications={notifications}
        markNotificationsRead={markNotificationsRead}
      />

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6 bg-[#F5F1E8] dark:bg-slate-950 relative overflow-hidden transition-all duration-300">
        <div className="max-w-7xl mx-auto relative z-10 flex flex-col lg:flex-row items-center gap-12">
          <div className="flex-1 space-y-8 animate-on-scroll animate-fade-up">
            <h1 className="text-5xl lg:text-7xl font-extrabold text-[#0F766E] dark:text-[#14B8A6] leading-tight">
              Raise Your Concerns.<br />
              We'll Resolve Them.
            </h1>
            <p className="text-lg text-slate-700 dark:text-slate-400 max-w-2xl delay-100 animate-on-scroll animate-fade-up">
              Resolvea helps students communicate issues transparently and securely. A unified platform for colleges to track, manage, and resolve grievances with accountability.
            </p>
            <div className="flex flex-col sm:flex-row items-start gap-4 animate-on-scroll animate-fade-up delay-200">
              <button
                onClick={() => onAction('REGISTER')}
                className="px-8 py-4 bg-[#0F766E] text-white rounded-xl font-bold text-lg hover:bg-[#0D9488] transition-all shadow-lg hover:scale-105 active:scale-95"
              >
                File a Complaint
              </button>
              <button
                onClick={() => onAction('LOGIN')}
                className="px-8 py-4 bg-transparent border-2 border-[#0F766E] text-[#0F766E] dark:text-[#14B8A6] dark:border-[#14B8A6] rounded-xl font-bold text-lg hover:bg-[#0F766E]/10 transition-all hover:scale-105 active:scale-95"
              >
                Track Status
              </button>
            </div>
          </div>

          {/* Illustration Panel */}
          <div className="flex-1 w-full max-w-lg lg:max-w-xl relative animate-on-scroll animate-zoom-in delay-300">
            <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800 group hover:scale-[1.02] transition-transform duration-500 ease-out cursor-pointer">
              <img
                src="/hero_illustration_hq.png"
                alt="Resolvea Process - Submit, Review, Resolve"
                className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-700"
              />
              {/* Overlay for dark mode blending if needed, or keeping it as is since it's an illustration */}
            </div>

            {/* Decorative background blur element */}
            <div className="absolute -inset-4 bg-[#0F766E]/20 blur-3xl -z-10 rounded-full opacity-50 animate-pulse"></div>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-24 px-6 bg-white dark:bg-slate-900 transition-colors">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 animate-on-scroll animate-fade-up">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">How Resolvea Works</h2>
            <p className="text-slate-600 dark:text-slate-400">Simplicity at the core of grievance management.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Submit Complaint', desc: 'Detail your concern, select category, and choose to remain anonymous if needed.' },
              { step: '02', title: 'Review & Assign', desc: 'Admins review the complaint and assign it to the relevant department head.' },
              { step: '03', title: 'Resolution & Feedback', desc: 'Track progress in real-time and provide feedback once the issue is resolved.' }
            ].map((s, idx) => (
              <div
                key={idx}
                className={`p-8 rounded-3xl border border-slate-100 dark:border-slate-800 hover:border-[#0F766E]/30 dark:hover:border-[#14B8A6]/30 transition-all duration-300 group hover:-translate-y-2 hover:shadow-2xl animate-on-scroll animate-fade-up`}
                style={{ transitionDelay: `${idx * 100}ms` }}
              >
                <span className="text-5xl font-black text-[#0F766E]/10 dark:text-slate-900 group-hover:text-[#0F766E]/20 dark:group-hover:text-[#14B8A6]/20 transition-colors">{s.step}</span>
                <h3 className="text-xl font-bold mt-4 mb-2 dark:text-white group-hover:text-[#0F766E] dark:group-hover:text-[#14B8A6] transition-colors">{s.title}</h3>
                <p className="text-slate-600 dark:text-slate-400">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust Stats */}
      <section className="py-20 bg-[#0F766E] dark:bg-[#0D9488] text-white">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-3 gap-12 text-center">
          <div className="animate-on-scroll animate-zoom-in delay-100">
            <div className="text-5xl font-extrabold mb-2 hover:scale-110 transition-transform cursor-default inline-block">1,250+</div>
            <div className="text-[#D1FAE5]">Complaints Resolved</div>
          </div>
          <div className="animate-on-scroll animate-zoom-in delay-200">
            <div className="text-5xl font-extrabold mb-2 hover:scale-110 transition-transform cursor-default inline-block">24h</div>
            <div className="text-[#D1FAE5]">Avg. Response Time</div>
          </div>
          <div className="animate-on-scroll animate-zoom-in delay-300">
            <div className="text-5xl font-extrabold mb-2 hover:scale-110 transition-transform cursor-default inline-block">98%</div>
            <div className="text-[#D1FAE5]">Student Satisfaction</div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-slate-200 dark:border-slate-800 px-6 bg-[#F5F1E8] dark:bg-slate-950 transition-colors">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-[#0F766E] rounded-lg flex items-center justify-center text-white font-bold text-sm hover:rotate-12 transition-transform">R</div>
            <span className="text-lg font-bold tracking-tight text-slate-800 dark:text-slate-200">Resolvea</span>
          </div>
          <div className="flex space-x-8 text-sm font-medium text-slate-500 dark:text-slate-400">
            <a href="#" className="hover:text-[#0F766E] dark:hover:text-[#14B8A6] hover:underline underline-offset-4 transition-all">Privacy Policy</a>
            <a href="#" className="hover:text-[#0F766E] dark:hover:text-[#14B8A6] hover:underline underline-offset-4 transition-all">Terms of Service</a>
            <a href="#" className="hover:text-[#0F766E] dark:hover:text-[#14B8A6] hover:underline underline-offset-4 transition-all">Contact Us</a>
          </div>
          <p className="text-sm text-slate-400 dark:text-slate-500">© 2024 Resolvea College Systems. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
