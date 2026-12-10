import React, { useState, useEffect } from 'react';
import { School } from '../../types';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { 
  TrendingUp, 
  AlertCircle, 
  Coins, 
  Utensils, 
  Users, 
  ShieldCheck,
  Clock,
  ArrowUpRight,
  Calculator
} from 'lucide-react';
import { motion } from 'framer-motion';
import { supabase } from '../../integrations/supabase';

export const FinanceDashboard: React.FC<{ school: School }> = ({ school }) => {
  const [stats, setStats] = useState({
    schoolFeesToday: 0,
    feedingFeesToday: 0,
    outstandingSchoolFees: 0,
    outstandingFeedingFees: 0,
    defaultersCount: 0,
    feedingDefaulters: 0
  });
  const [loading, setLoading] = useState(true);
  const [recentTransactions, setRecentTransactions] = useState<any[]>([]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data: metrics } = await supabase
          .from('finance_dashboard_metrics')
          .select('*')
          .eq('school_id', school.id)
          .maybeSingle();

        const { data: recentSf } = await supabase
          .from('school_fee_payments')
          .select('*, students(name)')
          .eq('school_id', school.id)
          .order('created_at', { ascending: false })
          .limit(5);

        if (metrics) {
          setStats({
            schoolFeesToday: Number(metrics.school_fees_collected_today) || 0,
            feedingFeesToday: Number(metrics.feeding_fees_collected_today) || 0,
            outstandingSchoolFees: Number(metrics.total_outstanding_school_fees) || 0,
            outstandingFeedingFees: Number(metrics.total_outstanding_feeding_fees) || 0,
            defaultersCount: Number(metrics.school_fee_defaulters_count) || 0,
            feedingDefaulters: Number(metrics.feeding_fee_defaulters_count) || 0
          });
        }

        setRecentTransactions(recentSf || []);
      } catch (error) {
        console.error('Error fetching finance stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [school.id]);

  const metrics = [
    { label: 'School Fees (Today)', value: `GHS ${stats.schoolFeesToday.toLocaleString()}`, icon: Coins, color: 'bg-blue-50/80 text-blue-600', sub: 'Cash & Digital' },
    { label: 'Feeding Fees (Today)', value: `GHS ${stats.feedingFeesToday.toLocaleString()}`, icon: Utensils, color: 'bg-indigo-50/80 text-indigo-600', sub: 'Daily Collection' },
    { label: 'School Fee Arrears', value: `GHS ${stats.outstandingSchoolFees.toLocaleString()}`, icon: AlertCircle, color: 'bg-rose-50/80 text-rose-600', sub: 'Pending Balances' },
    { label: 'Feeding Arrears', value: `GHS ${stats.outstandingFeedingFees.toLocaleString()}`, icon: TrendingUp, color: 'bg-amber-50/80 text-amber-600', sub: 'Unpaid Attendance' },
    { label: 'Total Defaulters', value: (stats.defaultersCount + stats.feedingDefaulters).toString(), icon: Users, color: 'bg-slate-50/80 text-slate-600', sub: 'Action Required' },
  ];

  return (
    <div className="space-y-8 relative p-6 rounded-[2.5rem] overflow-hidden">
      {/* Background Image Layer */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-10 pointer-events-none"
        style={{ 
          backgroundImage: 'url("https://storage.googleapis.com/dala-prod-public-storage/generated-images/f8dd7bf2-0110-4217-a7f1-3a1567be4e68/finance-background-cf607509-1778426481360.webp")',
        }}
      />

      <div className="relative z-10 space-y-8">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-slate-900/95 backdrop-blur-sm p-10 text-white shadow-2xl border border-white/10">
          <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-blue-600/20 to-transparent" />
          <div className="relative z-10 max-w-2xl">
            <Badge className="mb-4 bg-blue-500/20 text-blue-300 border-blue-500/30 font-black uppercase tracking-widest text-[10px]">Financial Intelligence</Badge>
            <h2 className="text-4xl font-black tracking-tight mb-4 uppercase leading-none">School Finance <span className="text-blue-400">Dashboard</span></h2>
            <p className="text-slate-400 font-medium mb-8 text-lg">Monitor revenue streams, track outstanding payments, and ensure financial stability with real-time analytics.</p>
            <div className="flex flex-wrap gap-6">
              <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-5 min-w-[180px]">
                 <p className="text-[10px] font-black uppercase text-slate-500 mb-2 tracking-widest">Total Collection Rate</p>
                 <div className="flex items-center gap-3">
                   <p className="text-3xl font-black">84.2%</p>
                   <span className="text-xs font-bold text-emerald-400 flex items-center bg-emerald-400/10 px-2 py-0.5 rounded-full">
                     <ArrowUpRight className="w-3 h-3 mr-1" /> 4%
                   </span>
                 </div>
              </div>
              <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-5 min-w-[180px]">
                 <p className="text-[10px] font-black uppercase text-slate-500 mb-2 tracking-widest">System Health</p>
                 <div className="flex items-center gap-3">
                   <p className="text-3xl font-black">99.9%</p>
                   <Badge className="bg-emerald-500/20 text-emerald-400 border-none">SECURE</Badge>
                 </div>
              </div>
            </div>
          </div>
          <img 
            src="https://storage.googleapis.com/dala-prod-public-storage/generated-images/f8dd7bf2-0110-4217-a7f1-3a1567be4e68/finance-dashboard-illustration-73ca901f-1778424653329.webp" 
            alt="Illustration" 
            className="absolute right-[-50px] bottom-[-50px] w-[500px] opacity-40 pointer-events-none hidden lg:block"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
          {metrics.map((metric, i) => (
            <motion.div
              key={metric.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card className="glass-card border-none shadow-sm hover:shadow-xl transition-all duration-500 rounded-[2rem] overflow-hidden group h-full">
                <CardContent className="pt-8 pb-8">
                  <div className="flex items-start justify-between mb-6">
                    <div className={`p-4 rounded-2xl ${metric.color} group-hover:scale-110 transition-transform duration-500 shadow-sm`}>
                      <metric.icon className="w-6 h-6" />
                    </div>
                    <Calculator className="w-4 h-4 text-slate-200 group-hover:text-blue-500 transition-colors" />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-1">{metric.label}</p>
                    <p className="text-2xl font-black text-slate-900 tracking-tighter mb-1">
                      {loading ? <span className="animate-pulse text-slate-200">...</span> : metric.value}
                    </p>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{metric.sub}</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Card className="lg:col-span-2 glass-card border-none shadow-sm rounded-[2.5rem] overflow-hidden">
            <CardHeader className="pb-4 border-b border-slate-100/50 px-8 pt-8">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                  <Clock className="w-4 h-4 text-blue-500" />
                  Recent Transactions
                </CardTitle>
                <Button variant="ghost" size="sm" className="text-[10px] font-black uppercase tracking-widest text-slate-400">View All</Button>
              </div>
            </CardHeader>
            <CardContent className="p-0 px-4 pb-4">
              <div className="space-y-1">
                {recentTransactions.map((tx) => (
                  <div key={tx.id} className={`flex items-center justify-between p-5 rounded-2xl hover:bg-white/60 transition-all duration-300 group`}>
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center group-hover:shadow-sm transition-all border border-slate-100">
                         <Coins className="w-6 h-6 text-slate-400 group-hover:text-blue-500 transition-colors" />
                      </div>
                      <div>
                         <p className="text-sm font-black text-slate-900 uppercase tracking-tight">{tx.students?.name}</p>
                         <p className="text-[10px] text-slate-400 font-bold tracking-widest">{tx.receipt_no}</p>
                      </div>
                    </div>
                    <div className="text-right">
                       <p className="text-sm font-black text-emerald-600">+ GHS {tx.amount_paid.toLocaleString()}</p>
                       <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{tx.payment_date}</p>
                    </div>
                  </div>
                ))}
                {recentTransactions.length === 0 && (
                  <div className="py-24 text-center space-y-4">
                     <div className="w-20 h-20 bg-slate-100/50 rounded-full flex items-center justify-center mx-auto opacity-50">
                       <Clock className="w-8 h-8 text-slate-300" />
                     </div>
                     <p className="text-slate-400 font-medium italic">No transactions recorded today</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <div className="space-y-8">
            <Card className="border-none shadow-sm rounded-[2.5rem] bg-slate-900/90 text-white overflow-hidden relative backdrop-blur-md">
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 blur-[50px]" />
              <CardHeader className="pt-8 px-8">
                <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  Financial Health
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6 px-8 pb-8">
                <div className="space-y-4">
                  <div className="p-6 rounded-3xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
                     <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Collection Status</p>
                     <div className="flex items-end justify-between mb-2">
                        <span className="text-4xl font-black">Optimal</span>
                        <span className="text-[10px] font-bold text-emerald-400 tracking-widest uppercase bg-emerald-400/10 px-2 py-1 rounded-lg">Stable</span>
                     </div>
                     <div className="h-1.5 w-full bg-white/5 rounded-full mt-4 overflow-hidden">
                       <div className="h-full bg-emerald-400 w-[84%]" />
                     </div>
                  </div>

                  <div className="bg-rose-500/10 border border-rose-500/20 p-6 rounded-3xl">
                    <p className="text-xs font-black text-rose-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                       <AlertCircle className="w-4 h-4" />
                       Arrears Exposure
                    </p>
                    <p className="text-sm text-rose-100/70 leading-relaxed font-medium">Outstanding balances currently total <span className="text-white font-black">GHS {stats.outstandingSchoolFees.toLocaleString()}</span>. Consider sending bulk reminders.</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-xl rounded-[2.5rem] bg-blue-600/90 backdrop-blur-md text-white overflow-hidden">
              <CardContent className="p-8 text-center space-y-4">
                <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-black uppercase tracking-tight">Quick Report</h3>
                <p className="text-blue-100 text-sm font-medium">Generate your daily financial reconciliation report in one click.</p>
                <Button className="w-full bg-white text-blue-600 hover:bg-blue-50 font-black h-12 rounded-2xl">
                  EXPORT DAILY SUMMARY
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};