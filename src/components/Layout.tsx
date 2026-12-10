import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  UserSquare2, 
  FileText, 
  Settings, 
  Files, 
  Trash2,
  LogOut,
  ChevronLeft,
  GraduationCap,
  History,
  Wallet,
  Menu,
  X,
  Sparkles,
  Building2
} from 'lucide-react';
import { Role, School } from '../types';
import { cn } from '../lib/utils';
import { Button } from './ui/button';
import { motion, AnimatePresence } from 'framer-motion';

interface LayoutProps {
  children: React.ReactNode;
  role: Role;
  school?: School;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
  onBack?: () => void;
}

const DASHBOARD_BG = 'https://storage.googleapis.com/dala-prod-public-storage/generated-images/f8dd7bf2-0110-4217-a7f1-3a1567be4e68/school-dashboard-bg-00485f0d-1778426402122.webp';

export const DashboardLayout: React.FC<LayoutProps> = ({ 
  children, 
  role, 
  school, 
  activeTab, 
  setActiveTab, 
  onLogout,
  onBack 
}) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'schools', label: 'Institutions', icon: Building2, hidden: role !== 'SUPER_ADMIN' },
    { id: 'students', label: 'Students', icon: Users, hidden: role === 'TEACHER' },
    { id: 'classes', label: 'Classes', icon: GraduationCap, hidden: role === 'TEACHER' },
    { id: 'teachers', label: 'Teachers', icon: UserSquare2, hidden: role === 'TEACHER' },
    { id: 'scores', label: 'Scores', icon: FileText, hidden: role === 'SUPER_ADMIN' },
    { id: 'reports', label: 'Reports', icon: Files },
    { id: 'finance', label: 'Finance', icon: Wallet, hidden: role === 'TEACHER' },
    { id: 'bulk-pdf', label: 'Bulk PDF', icon: Files, hidden: role === 'TEACHER' },
    { id: 'audit-logs', label: 'Audit Logs', icon: History, hidden: role === 'TEACHER' },
    { id: 'clear-data', label: 'Clear Data', icon: Trash2, hidden: role !== 'SCHOOL_ADMIN' },
    { id: 'settings', label: 'Settings', icon: Settings, hidden: role === 'TEACHER' },
  ].filter(tab => !tab.hidden);

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-white/30 backdrop-blur-xl">
      <div className="p-8">
        <div className="flex items-center justify-between mb-12">
          <div className="flex items-center gap-4">
            <div className="bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-700 p-3 rounded-2xl text-white">
              <GraduationCap className="w-7 h-7" />
            </div>
            <h1 className="font-black text-slate-900 leading-none text-2xl tracking-tighter">EDU<span className="text-blue-600">CMS</span></h1>
          </div>
        </div>

        <nav className="space-y-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setIsSidebarOpen(false);
                }}
                className={cn(
                  "w-full flex items-center gap-4 px-4 py-3.5 text-xs font-black uppercase tracking-widest rounded-2xl transition-all",
                  isActive ? "bg-slate-900 text-white shadow-2xl scale-[1.02]" : "text-slate-500 hover:bg-white/60"
                )}
              >
                <Icon className={cn("w-4 h-4", isActive ? "text-blue-400" : "text-slate-400")} />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto p-6 border-t border-slate-200/50">
        <button onClick={onLogout} className="w-full flex items-center gap-4 px-4 py-4 text-xs font-black uppercase tracking-widest text-red-500 hover:bg-red-50/50 rounded-2xl transition-all">
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans relative">
      <aside className="hidden lg:flex w-80 flex-col no-print shrink-0 z-10 relative overflow-hidden">
         <div className="absolute inset-0 bg-white/20 backdrop-blur-2xl" />
         <div className="relative z-10 h-full border-r border-slate-200/50">
            <SidebarContent />
         </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0 bg-transparent overflow-hidden relative z-10">
        <header className="h-24 bg-white/30 backdrop-blur-3xl border-b border-slate-200/50 flex items-center justify-between px-8 lg:px-12">
          <div className="flex items-center gap-6">
            <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden p-3 bg-white/50 rounded-xl border border-white/50"><Menu className="w-6 h-6" /></button>
            <h2 className="text-2xl font-black text-slate-900 tracking-tighter uppercase">{tabs.find(t => t.id === activeTab)?.label}</h2>
          </div>
          <Button variant="ghost" size="icon" onClick={onLogout}><LogOut className="w-6 h-6 text-slate-400" /></Button>
        </header>
        <div className="flex-1 overflow-auto p-8 lg:p-12 relative max-w-[1600px] mx-auto w-full">
           {children}
        </div>
      </main>
    </div>
  );
};