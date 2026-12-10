import React, { useState, useEffect } from 'react';
import { School, Class, StudentFeedingBalance } from '../../../types';
import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/card';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '../../../components/ui/table';
import { Input } from '../../../components/ui/input';
import { Button } from '../../../components/ui/button';
import { Search, Printer, Utensils, AlertCircle, TrendingUp, Download } from 'lucide-react';
import { supabase } from '../../../integrations/supabase';
import { Badge } from '../../../components/ui/badge';
import { motion } from 'framer-motion';

export const FeedingBalances: React.FC<{ school: School; classes: Class[] }> = ({ school, classes }) => {
  const [balances, setBalances] = useState<StudentFeedingBalance[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  const fetchBalances = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('student_feeding_balances')
        .select('*')
        .eq('school_id', school.id)
        .gt('outstanding_balance', 0)
        .order('outstanding_balance', { ascending: false });

      if (error) throw error;
      setBalances(data || []);
    } catch (error) {
      console.error('Error fetching feeding balances:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBalances();
  }, [school.id]);

  const filtered = balances.filter(b => 
    (b.name || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-2 border-none shadow-xl rounded-[2.5rem] bg-indigo-600 text-white p-10 overflow-hidden relative">
           <div className="absolute top-[-20px] right-[-20px] w-64 h-64 bg-white/10 rounded-full blur-[80px]" />
           <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-8">
              <div>
                 <p className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-200 mb-2">Total Feeding Arrears</p>
                 <h3 className="text-5xl font-black tracking-tighter">GHS {balances.reduce((s, b) => s + Number(b.outstanding_balance), 0).toLocaleString()}</h3>
              </div>
              <div className="flex gap-4">
                 <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10">
                    <p className="text-[9px] font-black uppercase text-indigo-200 mb-1">Active Debtors</p>
                    <p className="text-2xl font-black">{balances.length}</p>
                 </div>
                 <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10">
                    <p className="text-[9px] font-black uppercase text-indigo-200 mb-1">Avg Arrears</p>
                    <p className="text-2xl font-black font-mono">{(balances.length > 0 ? balances.reduce((s, b) => s + Number(b.outstanding_balance), 0) / balances.length : 0).toFixed(0)}</p>
                 </div>
              </div>
           </div>
        </Card>

        <Card className="border-none shadow-sm rounded-3xl bg-white flex flex-col items-center justify-center p-8 space-y-4 text-center group">
            <div className="w-16 h-16 rounded-[1.5rem] bg-slate-50 flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
               <Printer className="w-8 h-8 text-indigo-600" />
            </div>
            <div>
               <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest">Print Ledger</h4>
               <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">For class verification</p>
            </div>
            <Button className="w-full bg-slate-900 font-black h-12 rounded-2xl shadow-lg">GENERATE LIST</Button>
        </Card>
      </div>

      <Card className="border-none shadow-sm rounded-[2rem] overflow-hidden bg-white">
        <CardHeader className="px-8 pt-8 pb-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <CardTitle className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
              <Utensils className="w-5 h-5 text-indigo-500" />
              Feeding Arrears Register
            </CardTitle>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                <Input 
                  placeholder="Search students..."
                  className="pl-9 h-11 w-64 text-xs font-bold rounded-2xl border-slate-200 bg-slate-50/50"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>
              <Button variant="outline" size="sm" className="h-11 px-6 rounded-2xl font-black border-slate-200">
                <Download className="w-4 h-4 mr-2" /> EXPORT
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-auto">
            <Table>
              <TableHeader className="bg-slate-50/50 border-b">
                <TableRow className="text-[10px] uppercase font-black text-slate-500">
                  <TableHead className="pl-8 h-12">Student Participant</TableHead>
                  <TableHead>Total Feeding Cost</TableHead>
                  <TableHead>Total Contribution</TableHead>
                  <TableHead className="text-right pr-8">Outstanding Exposure</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length > 0 ? filtered.map((b, i) => (
                  <motion.tr 
                    key={b.student_id} 
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.02 }}
                    className="h-16 hover:bg-slate-50 transition-colors group border-b border-slate-50"
                  >
                    <TableCell className="pl-8">
                       <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center border border-slate-100 group-hover:bg-white group-hover:shadow-sm">
                             <Utensils className="w-4 h-4 text-indigo-400" />
                          </div>
                          <div>
                             <p className="text-sm font-black text-slate-900 uppercase tracking-tight">{b.name}</p>
                             <p className="text-[9px] font-black text-slate-400 tracking-widest">ACCOUNT ACTIVE</p>
                          </div>
                       </div>
                    </TableCell>
                    <TableCell className="font-bold text-slate-600 font-mono">GHS {b.total_feeding_cost.toLocaleString()}</TableCell>
                    <TableCell className="font-bold text-emerald-600 font-mono">GHS {b.amount_paid.toLocaleString()}</TableCell>
                    <TableCell className="text-right pr-8">
                      <Badge className="bg-indigo-50 text-indigo-600 border-none font-black text-xs font-mono px-3 py-1">
                        GHS {b.outstanding_balance.toLocaleString()}
                      </Badge>
                    </TableCell>
                  </motion.tr>
                )) : (
                  <TableRow>
                    <TableCell colSpan={4} className="py-40 text-center">
                       <div className="space-y-4">
                          <AlertCircle className="w-16 h-16 text-slate-100 mx-auto" />
                          <p className="text-slate-400 font-black uppercase text-[10px] tracking-widest">No outstanding feeding balances detected</p>
                       </div>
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