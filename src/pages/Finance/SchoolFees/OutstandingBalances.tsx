import React, { useState, useEffect } from 'react';
import { School, Class, StudentBalance } from '../../../types';
import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/card';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '../../../components/ui/table';
import { Input } from '../../../components/ui/input';
import { Button } from '../../../components/ui/button';
import { Search, FileText, Download, Printer, AlertTriangle, UserMinus } from 'lucide-react';
import { supabase } from '../../../integrations/supabase';
import { Badge } from '../../../components/ui/badge';
import { motion } from 'framer-motion';

export const OutstandingBalances: React.FC<{ school: School; classes: Class[] }> = ({ school, classes }) => {
  const [balances, setBalances] = useState<StudentBalance[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  const fetchBalances = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('student_school_fee_balances')
        .select('*')
        .eq('school_id', school.id)
        .gt('outstanding_balance', 0)
        .order('outstanding_balance', { ascending: false });

      if (error) throw error;
      setBalances(data || []);
    } catch (error) {
      console.error('Error fetching balances:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBalances();
  }, [school.id]);

  const filtered = balances.filter(b => 
    b.name.toLowerCase().includes(search.toLowerCase()) ||
    b.admission_no.toLowerCase().includes(search.toLowerCase())
  );

  const totalArrears = balances.reduce((sum, b) => sum + Number(b.outstanding_balance), 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <Card className="md:col-span-2 border-none shadow-sm rounded-3xl bg-slate-900 text-white p-8 overflow-hidden relative">
            <div className="absolute top-0 right-0 w-64 h-64 bg-rose-500/10 blur-[80px]" />
            <div className="relative z-10">
               <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Total Outstanding Arrears</p>
               <h3 className="text-5xl font-black tracking-tighter">GHS {totalArrears.toLocaleString()}</h3>
               <div className="flex items-center gap-4 mt-6">
                  <Badge className="bg-rose-500/20 text-rose-400 border-none font-black px-3 py-1">
                     {balances.length} DEFAULTERS
                  </Badge>
                  <p className="text-xs text-slate-400 font-medium">Requires immediate follow-up and notification.</p>
               </div>
            </div>
         </Card>
         
         <Card className="border-none shadow-sm rounded-3xl bg-white flex flex-col items-center justify-center p-8 space-y-4 text-center border border-slate-100">
            <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center">
               <Download className="w-7 h-7 text-blue-600" />
            </div>
            <div>
               <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest">Data Export</h4>
               <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">Download full arrears list</p>
            </div>
            <Button className="w-full bg-slate-900 font-black h-12 rounded-2xl">EXPORT DEBTORS LIST</Button>
         </Card>
      </div>

      <Card className="border-none shadow-sm rounded-[2rem] overflow-hidden">
        <CardHeader className="px-8 pt-8 pb-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <CardTitle className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-500" />
              Arrears Ledger
            </CardTitle>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                <Input 
                  placeholder="Filter by name or ID..."
                  className="pl-9 h-11 w-64 text-xs font-bold rounded-2xl border-slate-200 bg-slate-50/50"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>
              <Button variant="outline" size="icon" className="h-11 w-11 rounded-2xl border-slate-200">
                <Printer className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-auto">
            <Table>
              <TableHeader className="bg-slate-50/50 border-b">
                <TableRow className="text-[10px] uppercase font-black text-slate-500">
                  <TableHead className="pl-8 h-12">Student Identity</TableHead>
                  <TableHead>Billing Cycle</TableHead>
                  <TableHead>Total Commitment</TableHead>
                  <TableHead>Payment Progress</TableHead>
                  <TableHead className="text-right pr-8">Arrears Value</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length > 0 ? filtered.map((b, i) => (
                  <motion.tr 
                    key={b.student_id} 
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    transition={{ delay: i * 0.02 }}
                    className="h-16 hover:bg-slate-50 transition-colors group"
                  >
                    <TableCell className="pl-8">
                      <div>
                        <p className="text-sm font-black text-slate-900 uppercase tracking-tight">{b.name}</p>
                        <p className="text-[10px] text-slate-400 font-bold tracking-widest uppercase">{b.admission_no}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                       <p className="text-xs font-bold text-slate-600">2024/2025 Term 1</p>
                    </TableCell>
                    <TableCell className="font-bold text-slate-900 font-mono">GHS {b.total_fees.toLocaleString()}</TableCell>
                    <TableCell>
                       <div className="w-32 space-y-1">
                          <div className="flex justify-between text-[8px] font-black uppercase text-slate-400">
                             <span>{Math.round((b.amount_paid / b.total_fees) * 100)}%</span>
                             <span>PAID</span>
                          </div>
                          <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                             <div className="h-full bg-emerald-500" style={{ width: `${(b.amount_paid / b.total_fees) * 100}%` }} />
                          </div>
                       </div>
                    </TableCell>
                    <TableCell className="text-right pr-8">
                      <Badge className="bg-rose-50 text-rose-600 border-none font-black text-xs font-mono px-3 py-1">
                        GHS {b.outstanding_balance.toLocaleString()}
                      </Badge>
                    </TableCell>
                  </motion.tr>
                )) : (
                  <TableRow>
                    <TableCell colSpan={5} className="py-32 text-center">
                       <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto shadow-inner border border-slate-100 mb-4 opacity-50">
                          <UserMinus className="w-10 h-10 text-slate-300" />
                       </div>
                       <p className="text-slate-400 font-black uppercase tracking-widest text-xs">Clean Slate: No outstanding arrears found</p>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};