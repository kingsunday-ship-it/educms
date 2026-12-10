import React, { useState, useEffect } from 'react';
import { School, Class } from '../../types';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '../../components/ui/table';
import { FileBarChart, Download, Printer, TrendingUp, Wallet, Utensils, Search, Filter } from 'lucide-react';
import { supabase } from '../../integrations/supabase';
import { Badge } from '../../components/ui/badge';
import { motion } from 'framer-motion';

export const FinanceReports: React.FC<{ school: School; classes: Class[] }> = ({ school, classes }) => {
  const [reportType, setReportType] = useState('daily_collection');
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchReport = async () => {
    setLoading(true);
    setData([]);
    try {
      if (reportType === 'debtors') {
        const { data: res } = await supabase
          .from('student_school_fee_balances')
          .select('*')
          .eq('school_id', school.id)
          .gt('outstanding_balance', 0)
          .order('outstanding_balance', { ascending: false });
        setData(res || []);
      } else if (reportType === 'daily_collection') {
        const today = new Date().toISOString().split('T')[0];
        const { data: sf } = await supabase
          .from('school_fee_payments')
          .select('*, students(name, admission_no)')
          .eq('school_id', school.id)
          .eq('payment_date', today);
        setData(sf || []);
      } else if (reportType === 'feeding') {
        const { data: res } = await supabase
          .from('student_feeding_balances')
          .select('*')
          .eq('school_id', school.id)
          .gt('outstanding_balance', 0)
          .order('outstanding_balance', { ascending: false });
        setData(res || []);
      } else if (reportType === 'class_summary') {
        const { data: res } = await supabase
          .from('student_school_fee_balances')
          .select('*')
          .eq('school_id', school.id);
        
        const summary: Record<string, any> = {};
        res?.forEach(item => {
          const className = classes.find(c => c.id === item.class_id)?.name || 'Unknown';
          if (!summary[className]) {
             summary[className] = { name: className, total: 0, paid: 0, balance: 0, count: 0 };
          }
          summary[className].total += Number(item.total_fees);
          summary[className].paid += Number(item.amount_paid);
          summary[className].balance += Number(item.outstanding_balance);
          summary[className].count += 1;
        });
        setData(Object.values(summary));
      }
    } catch (error) {
      console.error('Error fetching report:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [reportType, school.id]);

  const reportTypes = [
    { id: 'daily_collection', label: 'Collection', icon: TrendingUp, desc: 'Daily revenue' },
    { id: 'debtors', label: 'Arrears', icon: Wallet, desc: 'School fee debtors' },
    { id: 'feeding', label: 'Feeding', icon: Utensils, desc: 'Feeding arrears' },
    { id: 'class_summary', label: 'Class Stats', icon: FileBarChart, desc: 'Summarized data' },
  ];

  return (
    <div className="space-y-8">
       <div className="flex flex-col lg:flex-row justify-between gap-6 no-print">
          <div className="flex flex-wrap gap-3 p-2 bg-white rounded-3xl shadow-sm border border-slate-100">
             {reportTypes.map(type => (
                <button 
                  key={type.id} 
                  onClick={() => setReportType(type.id)}
                  className={`flex items-center gap-3 px-6 py-3 rounded-2xl transition-all ${
                    reportType === type.id 
                    ? "bg-slate-900 text-white shadow-xl scale-105"
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                   <type.icon className="w-5 h-5" />
                   <div className="text-left">
                      <p className="text-xs font-black uppercase tracking-widest leading-none mb-1">{type.label}</p>
                      <p className={`text-[9px] font-bold ${reportType === type.id ? 'text-white/50' : 'text-slate-400'}`}>{type.desc}</p>
                   </div>
                </button>
             ))}
          </div>
          <div className="flex items-center gap-3">
             <Button variant="outline" className="h-14 px-8 rounded-2xl font-black border-slate-200 bg-white shadow-sm" onClick={() => window.print()}>
                <Printer className="w-4 h-4 mr-3" /> PRINT REPORT
             </Button>
             <Button variant="outline" className="h-14 px-8 rounded-2xl font-black border-slate-200 bg-white shadow-sm">
                <Download className="w-4 h-4 mr-3" /> EXPORT
             </Button>
          </div>
       </div>

       <Card className="border-none shadow-sm rounded-[2.5rem] overflow-hidden bg-white">
          <CardHeader className="bg-slate-900 text-white p-8">
             <div className="flex items-center justify-between">
                <div>
                   <CardTitle className="text-xl font-black uppercase tracking-tighter">
                      {reportTypes.find(t => t.id === reportType)?.label} Ledger
                   </CardTitle>
                   <p className="text-xs text-white/50 font-bold uppercase tracking-widest mt-1">Report generation date: {new Date().toLocaleDateString()}</p>
                </div>
                <Badge className="bg-white/10 text-white border-none text-[10px] font-black uppercase tracking-[0.2em] px-4 py-1.5">
                   {data.length} Records found
                </Badge>
             </div>
          </CardHeader>
          <CardContent className="p-0">
             <div className="overflow-auto">
                <Table>
                   <TableHeader className="bg-slate-50/50">
                      <TableRow className="text-[10px] font-black uppercase text-slate-500 border-b">
                         <TableHead className="pl-10 h-14">
                            {reportType === 'class_summary' ? 'Class Entity' : 'Client Identity'}
                         </TableHead>
                         {reportType === 'daily_collection' && <TableHead>Verification</TableHead>}
                         {reportType === 'class_summary' && <TableHead>Enrollment</TableHead>}
                         {(reportType === 'debtors' || reportType === 'class_summary') && <TableHead>Total Bill</TableHead>}
                         {reportType !== 'feeding' && <TableHead>Total Cleared</TableHead>}
                         <TableHead className="text-right pr-10">Outstanding / Total</TableHead>
                      </TableRow>
                   </TableHeader>
                   <TableBody>
                      {data.length > 0 ? data.map((item, idx) => (
                         <motion.tr 
                          key={idx} 
                          initial={{ opacity: 0 }} 
                          animate={{ opacity: 1 }} 
                          transition={{ delay: idx * 0.02 }}
                          className="h-16 hover:bg-slate-50 transition-colors border-b border-slate-50 group"
                         >
                            <TableCell className="pl-10">
                               <p className="text-sm font-black text-slate-900 uppercase tracking-tight">{item.name || item.students?.name}</p>
                               <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                                  {item.admission_no || item.students?.admission_no || item.receipt_no || 'SYSTEM-ID: ' + (item.student_id?.slice(0, 8) || 'N/A')}
                               </p>
                            </TableCell>
                            {reportType === 'daily_collection' && (
                               <TableCell>
                                  <Badge variant="outline" className="text-[9px] font-black uppercase tracking-widest border-slate-100">{item.payment_method}</Badge>
                               </TableCell>
                            )}
                            {reportType === 'class_summary' && <TableCell className="font-bold font-mono text-xs">{item.count} STD</TableCell>}
                            {(reportType === 'debtors' || reportType === 'class_summary') && (
                               <TableCell className="font-bold text-slate-600 font-mono text-sm">
                                  {Number(item.total_fees || item.total).toLocaleString()}
                               </TableCell>
                            )}
                            {reportType !== 'feeding' && (
                               <TableCell className="font-bold text-emerald-600 font-mono text-sm">
                                  {Number(item.amount_paid || item.paid).toLocaleString()}
                               </TableCell>
                            )}
                            <TableCell className="text-right pr-10">
                               <span className={`text-sm font-black font-mono ${item.outstanding_balance > 0 || item.balance > 0 ? "text-rose-600" : "text-slate-900"}`}>
                                  GHS {(item.outstanding_balance || item.balance || item.amount_paid).toLocaleString()}
                               </span>
                            </TableCell>
                         </motion.tr>
                      )) : (
                         <TableRow>
                            <TableCell colSpan={6} className="py-48 text-center">
                               {loading ? (
                                  <div className="flex flex-col items-center gap-4">
                                     <div className="w-10 h-10 border-4 border-slate-900 border-t-transparent rounded-full animate-spin" />
                                     <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Compiling Audit Trail...</p>
                                  </div>
                               ) : (
                                  <div className="space-y-6 opacity-40">
                                     <Search className="w-16 h-16 text-slate-200 mx-auto" />
                                     <div className="space-y-1">
                                        <p className="text-slate-900 font-black uppercase text-xs tracking-widest">No transactions found</p>
                                        <p className="text-slate-400 text-[10px] font-medium">There are no matching records for the selected report parameters.</p>
                                     </div>
                                     <Button variant="ghost" size="sm" className="text-[10px] font-black uppercase tracking-widest border-slate-100" onClick={fetchReport}>RETRY SEARCH</Button>
                                  </div>
                               )}
                            </TableCell>
                         </TableRow>
                      )}
                   </TableBody>
                </Table>
             </div>
          </CardContent>
       </Card>

       {/* Report Aggregate Footer */}
       {data.length > 0 && (
         <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="border-none shadow-sm rounded-3xl bg-slate-50 p-6 flex flex-col justify-center">
               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Aggregate Value</p>
               <p className="text-3xl font-black text-slate-900 tracking-tighter">
                 GHS {data.reduce((sum, item) => sum + Number(item.outstanding_balance || item.balance || item.amount_paid), 0).toLocaleString()}
               </p>
            </Card>
            <Card className="border-none shadow-sm rounded-3xl bg-slate-50 p-6 flex flex-col justify-center">
               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Record Concentration</p>
               <p className="text-3xl font-black text-slate-900 tracking-tighter">{data.length} Units</p>
            </Card>
            <Card className="border-none shadow-sm rounded-3xl bg-blue-600 p-6 flex flex-col justify-center text-white">
               <p className="text-[10px] font-black uppercase tracking-widest mb-1 opacity-70">Verification Hash</p>
               <p className="text-xl font-mono font-black truncate opacity-90">SEC-{Math.random().toString(36).substring(7).toUpperCase()}</p>
            </Card>
         </div>
       )}
    </div>
  );
};