import React, { useState } from 'react';
import { School, Role, Class } from '../../types';
import { FinanceDashboard } from './Dashboard';
import { CollectFees } from './SchoolFees/CollectFees';
import { FeeStructureManagement } from './SchoolFees/FeeStructure';
import { SchoolFeePaymentHistory } from './SchoolFees/PaymentHistory';
import { OutstandingBalances } from './SchoolFees/OutstandingBalances';
import { StudentStatements } from './SchoolFees/StudentStatements';
import { CollectFeedingFees } from './FeedingFees/CollectFeedingFees';
import { FeedingAttendanceTracker } from './FeedingFees/FeedingAttendance';
import { FeedingBalances } from './FeedingFees/FeedingBalances';
import { FinanceSettingsPage } from './Settings';
import { FinanceReports } from './FinanceReports';
import { cn } from '../../lib/utils';
import { 
  LayoutDashboard, 
  Wallet, 
  Utensils, 
  Settings, 
  FileBarChart,
  CircleDollarSign,
  History,
  ClipboardList,
  AlertTriangle,
  Receipt,
  ShieldCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const FINANCE_BG = 'https://storage.googleapis.com/dala-prod-public-storage/generated-images/f8dd7bf2-0110-4217-a7f1-3a1567be4e68/finance-background-d452f165-1778426049989.webp';

export const FinanceModule: React.FC<{ school: School; role: Role; classes: Class[] }> = ({ school, role, classes }) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [activeSubTab, setActiveSubTab] = useState('collect');

  const mainTabs = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'school-fees', label: 'School Fees', icon: Wallet },
    { id: 'feeding-fees', label: 'Feeding Fees', icon: Utensils },
    { id: 'reports', label: 'Reports', icon: FileBarChart },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const schoolFeesTabs = [
    { id: 'collect', label: 'Collect Fees', icon: CircleDollarSign },
    { id: 'history', label: 'Payment History', icon: History },
    { id: 'structure', label: 'Fee Structure', icon: ClipboardList },
    { id: 'outstanding', label: 'Outstanding Balances', icon: AlertTriangle },
    { id: 'statements', label: 'Student Statements', icon: Receipt },
  ];

  const feedingFeesTabs = [
    { id: 'collect', label: 'Collect Feeding Fees', icon: CircleDollarSign },
    { id: 'attendance', label: 'Feeding Attendance', icon: ClipboardList },
    { id: 'balances', label: 'Feeding Balances', icon: AlertTriangle },
  ];

  const handleMainTabChange = (tabId: string) => {
    setActiveTab(tabId);
    setActiveSubTab('collect'); 
    if (tabId === 'dashboard' || tabId === 'reports' || tabId === 'settings') {
      setActiveSubTab('');
    }
  };

  return (
    <div className="space-y-10 max-w-[1600px] mx-auto relative">
      <div 
        className="fixed inset-0 pointer-events-none opacity-[0.05] z-0"
        style={{ backgroundImage: `url(${FINANCE_BG})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
      />

      <div className="relative z-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-8 no-print">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <div className="flex items-center gap-4 mb-2">
             <div className="w-12 h-12 rounded-2xl bg-slate-900 flex items-center justify-center shadow-xl">
                <ShieldCheck className="w-7 h-7 text-blue-400" />
             </div>
             <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase leading-none">Finance <span className="text-blue-600">Hub</span></h1>
          </div>
          <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.3em] ml-1">Secure Operations \u2022 {school.name}</p>
        </motion.div>
      </div>

      {/* Main Navigation */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="relative z-10 flex flex-wrap gap-3 p-3 bg-white/60 backdrop-blur-2xl rounded-[2.5rem] shadow-xl border border-white/40 w-fit no-print"
      >
        {mainTabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => handleMainTabChange(tab.id)}
            className={`flex items-center gap-3 px-8 py-4 text-[10px] font-black uppercase tracking-[0.2em] rounded-[1.8rem] transition-all duration-300 ${
              activeTab === tab.id 
                ? "bg-slate-900 text-white shadow-2xl scale-105"
                : "text-slate-500 hover:text-slate-900 hover:bg-white/80"
            }`}
          >
            <tab.icon className={cn("w-4 h-4", activeTab === tab.id ? "text-blue-400" : "text-slate-400")} />
            {tab.label}
          </button>
        ))}
      </motion.div>

      {/* Sub Navigation Container */}
      <AnimatePresence mode="wait">
        {(activeTab === 'school-fees' || activeTab === 'feeding-fees') && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="relative z-10 flex flex-wrap gap-2 p-2 bg-slate-100/50 backdrop-blur-xl border border-slate-200/50 rounded-[2rem] w-fit no-print"
          >
            {(activeTab === 'school-fees' ? schoolFeesTabs : feedingFeesTabs).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveSubTab(tab.id)}
                className={`px-6 py-3 text-[9px] font-black uppercase tracking-widest rounded-[1.2rem] transition-all duration-300 ${
                  activeSubTab === tab.id 
                    ? "bg-white text-blue-600 shadow-md border border-blue-100"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                <div className="flex items-center gap-2">
                  <tab.icon className="w-3.5 h-3.5" />
                  {tab.label}
                </div>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative z-10 animate-in fade-in slide-in-from-bottom-6 duration-700">
        <AnimatePresence mode="wait">
           <motion.div
             key={`${activeTab}-${activeSubTab}`}
             initial={{ opacity: 0, y: 30 }}
             animate={{ opacity: 1, y: 0 }}
             exit={{ opacity: 0, y: -30 }}
             transition={{ duration: 0.4 }}
           >
              {activeTab === 'dashboard' && <FinanceDashboard school={school} />}
              
              {activeTab === 'school-fees' && (
                <div className="space-y-10">
                  {activeSubTab === 'collect' && <CollectFees school={school} classes={classes} />}
                  {activeSubTab === 'history' && <SchoolFeePaymentHistory school={school} />}
                  {activeSubTab === 'structure' && <FeeStructureManagement school={school} classes={classes} />}
                  {activeSubTab === 'outstanding' && <OutstandingBalances school={school} classes={classes} />}
                  {activeSubTab === 'statements' && <StudentStatements school={school} />}
                </div>
              )}

              {activeTab === 'feeding-fees' && (
                <div className="space-y-10">
                  {activeSubTab === 'collect' && <CollectFeedingFees school={school} classes={classes} />}
                  {activeSubTab === 'attendance' && <FeedingAttendanceTracker school={school} classes={classes} />}
                  {activeSubTab === 'balances' && <FeedingBalances school={school} classes={classes} />}
                </div>
              )}

              {activeTab === 'reports' && <FinanceReports school={school} classes={classes} />}

              {activeTab === 'settings' && <FinanceSettingsPage school={school} />}
           </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};