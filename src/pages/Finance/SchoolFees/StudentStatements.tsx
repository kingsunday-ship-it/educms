import React, { useState } from 'react';
import { School, StudentBalance } from '../../../types';
import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/card';
import { Input } from '../../../components/ui/input';
import { Button } from '../../../components/ui/button';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '../../../components/ui/table';
import { Search, Printer, Download, Coins, Utensils, History, User, CreditCard } from 'lucide-react';
import { supabase } from '../../../integrations/supabase';
import { Badge } from '../../../components/ui/badge';
import { motion } from 'framer-motion';

export const StudentStatements: React.FC<{ school: School }> = ({ school }) => {
  const [search, setSearch] = useState('');
  const [student, setStudent] = useState<StudentBalance | null>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    if (!search) return;
    setLoading(true);
    try {
      const { data: bData } = await supabase
        .from('student_school_fee_balances')
        .select('*')
        .or(`admission_no.eq.${search},name.ilike.%${search}%`)
        .eq('school_id', school.id)
        .maybeSingle();

      if (!bData) {
        setStudent(null);
        setHistory([]);
        return;
      }
      setStudent(bData);

      const { data: statement } = await supabase.rpc('get_student_statement', {
        p_student_id: bData.student_id
      });

      setHistory(statement || []);
    } catch (error) {
      console.error('Error fetching statement:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="border-none shadow-sm rounded-[2rem] overflow-hidden">
        <CardHeader className="px-8 pt-8 pb-6">
          <CardTitle className="text-sm font-black text-slate-900 uppercase tracking-widest">Student Statement Lookup</CardTitle>
        </CardHeader>
        <CardContent className="px-8 pb-8">
          <div className="flex flex-col sm:flex-row gap-4 max-w-2xl">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input 
                placeholder="Enter Admission No or Student Name"
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-12 h-14 rounded-2xl border-slate-200 font-bold bg-slate-50/50"
                onKeyDown={e => e.key === 'Enter' && handleSearch()}
              />
            </div>
            <Button onClick={handleSearch} disabled={loading} className="h-14 bg-slate-900 rounded-2xl px-8 font-black shadow-lg">
              VIEW STATEMENT
            </Button>
          </div>
        </CardContent>
      </Card>

      {student && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-1 space-y-6 animate-in slide-in-from-left-4 duration-500">
            <Card className="border-none shadow-xl rounded-[2.5rem] bg-slate-900 text-white overflow-hidden">
              <CardContent className="p-8">
                <div className="w-16 h-16 rounded-[1.5rem] bg-white/10 flex items-center justify-center mb-6">
                  <User className="w-8 h-8" />
                </div>
                <p className="text-[10px] font-black uppercase tracking-widest opacity-50 mb-1">Active Student</p>
                <h3 className="text-2xl font-black uppercase tracking-tight">{student.name}</h3>
                <p className="text-xs font-bold opacity-60 font-mono">{student.admission_no}</p>
                <div className="mt-8 p-6 bg-white/5 rounded-3xl border border-white/10">
                  <p className="text-[10px] font-black uppercase opacity-50 mb-2">Consolidated Balance</p>
                  <p className="text-3xl font-black tracking-tighter">GHS {student.outstanding_balance.toLocaleString()}</p>
                </div>
              </CardContent>
            </Card>

            <div className="space-y-3">
               <Card className="p-5 bg-white rounded-2xl border-none shadow-sm flex justify-between items-center">
                  <p className="text-[10px] font-black text-slate-400 uppercase">Total Paid</p>
                  <p className="text-md font-black text-emerald-600">GHS {student.amount_paid.toLocaleString()}</p>
               </Card>
               <Button variant="outline" className="h-12 font-black w-full border-slate-200 shadow-sm rounded-2xl bg-white">
                  <Printer className="w-4 h-4 mr-2" /> PRINT STATEMENT
               </Button>
               <Button variant="outline" className="h-12 font-black w-full border-slate-200 shadow-sm rounded-2xl bg-white">
                  <Download className="w-4 h-4 mr-2" /> EXPORT PDF
               </Button>
            </div>
          </div>

          <Card className="lg:col-span-3 border-none shadow-sm rounded-[2.5rem] overflow-hidden bg-white">
             <CardHeader className="px-8 pt-8 pb-4 border-b border-slate-50">
                <CardTitle className="text-xs font-black text-slate-900 uppercase tracking-[0.2em] flex items-center gap-2">
                   <History className="w-4 h-4 text-slate-400" />
                   Transactional Narrative
                </CardTitle>
             </CardHeader>
             <CardContent className="p-0">
                <div className="overflow-auto">
                  <Table>
                    <TableHeader className="bg-slate-50/50">
                        <TableRow className="text-[10px] font-black uppercase text-slate-500">
                          <TableHead className="pl-8 h-12">Date</TableHead>
                          <TableHead>Descriptor</TableHead>
                          <TableHead>Category</TableHead>
                          <TableHead className="text-right pr-8">Value</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {history.map((item, idx) => (
                          <motion.tr 
                            key={idx} 
                            initial={{ opacity: 0 }} 
                            animate={{ opacity: 1 }}
                            transition={{ delay: idx * 0.02 }}
                            className="hover:bg-slate-50 transition-colors h-16 border-b border-slate-50"
                          >
                              <TableCell className="pl-8">
                                 <p className="text-xs font-bold text-slate-500">{item.transaction_date}</p>
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center gap-3">
                                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${item.type === 'Charge' ? 'bg-amber-50' : 'bg-emerald-50'}`}>
                                      {item.category === 'Feeding' ? <Utensils className={`w-4 h-4 ${item.type === 'Charge' ? 'text-amber-500' : 'text-emerald-500'}`} /> : <Coins className={`w-4 h-4 ${item.type === 'Charge' ? 'text-blue-500' : 'text-emerald-500'}`} />}
                                    </div>
                                    <div>
                                      <p className="text-sm font-black text-slate-900">{item.description}</p>
                                      {item.reference && <p className="text-[9px] font-mono font-bold text-slate-400">REF: {item.reference}</p>}
                                    </div>
                                </div>
                              </TableCell>
                              <TableCell>
                                <Badge variant="outline" className={`text-[9px] font-black uppercase tracking-widest ${item.category === 'Feeding' ? 'border-indigo-100 text-indigo-500' : 'border-blue-100 text-blue-500'}`}>
                                    {item.category}
                                </Badge>
                              </TableCell>
                              <TableCell className={`text-right pr-8 font-black font-mono text-sm ${item.type === 'Charge' ? 'text-rose-500' : 'text-emerald-600'}`}>
                                {item.type === 'Charge' ? '-' : '+'} GHS {Math.abs(Number(item.amount)).toLocaleString()}
                              </TableCell>
                          </motion.tr>
                        ))}
                        {history.length === 0 && (
                          <TableRow>
                              <TableCell colSpan={4} className="py-32 text-center">
                                <div className="space-y-3">
                                  <History className="w-12 h-12 text-slate-100 mx-auto" />
                                  <p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">Historical records empty</p>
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
      )}
    </div>
  );
};