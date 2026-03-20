import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { LogOut, FileText, Users, BarChart3, ShieldAlert, GraduationCap } from 'lucide-react';
import { cn } from '../lib/utils';

interface LayoutProps {
  children: React.ReactNode;
  activeTab?: string;
  onTabChange?: (tab: string) => void;
}

export default function Layout({ children, activeTab, onTabChange }: LayoutProps) {
  const { profile, logout, switchRole, isAdminEmail } = useAuth();

  const navItems = profile?.role === 'admin' 
    ? [
        { id: 'docs', label: 'Admin Docs', icon: FileText },
        { id: 'users', label: 'Students', icon: Users },
        { id: 'stats', label: 'Monitoring', icon: BarChart3 },
        { id: 'student-view', label: 'Student View', icon: GraduationCap },
      ]
    : [
        { id: 'docs', label: 'Documents', icon: FileText },
      ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white font-bold text-xl">
              C
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900 leading-tight">CICS Docs</h1>
              <p className="text-xs text-slate-500">College of Informatics & Computing Studies</p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            {isAdminEmail && (
              <button
                onClick={() => switchRole(profile?.role === 'admin' ? 'student' : 'admin')}
                className="flex items-center gap-2 px-2 sm:px-3 py-1.5 bg-slate-900 text-white rounded-full text-[9px] sm:text-[10px] font-bold uppercase tracking-wider hover:bg-emerald-600 transition-colors"
              >
                <span className="hidden xs:inline">Switch to </span>
                {profile?.role === 'admin' ? 'Student' : 'Admin'}
              </button>
            )}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-slate-100 rounded-full border border-slate-200">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-xs font-medium text-slate-600">{profile?.displayName}</span>
              <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 bg-white px-1.5 py-0.5 rounded border border-slate-200">
                {profile?.role}
              </span>
            </div>
            <button 
              onClick={logout}
              className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 max-w-7xl mx-auto w-full flex flex-col md:flex-row">
        <aside className="w-full md:w-64 p-4 md:p-6 space-y-2 border-b md:border-b-0 md:border-r border-slate-200 bg-white/50">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onTabChange?.(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all",
                activeTab === item.id 
                  ? "bg-emerald-600 text-white shadow-lg shadow-emerald-200" 
                  : "text-slate-600 hover:bg-white hover:text-emerald-600 hover:shadow-sm"
              )}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </button>
          ))}
        </aside>

        <main className="flex-1 p-4 md:p-8 overflow-y-auto">
          {profile?.isBlocked ? (
            <div className="h-full flex items-center justify-center">
              <div className="max-w-md w-full bg-white p-8 rounded-2xl border border-red-100 shadow-xl text-center space-y-4">
                <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto">
                  <ShieldAlert className="w-8 h-8" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900">Account Blocked</h2>
                <p className="text-slate-600">
                  Your account has been restricted by the administrator. Please contact the CICS office for more information.
                </p>
              </div>
            </div>
          ) : children}
        </main>
      </div>
    </div>
  );
}
