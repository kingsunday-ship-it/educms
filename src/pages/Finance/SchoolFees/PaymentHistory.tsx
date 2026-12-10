import React, { useState, useEffect } from 'react';
import { School, SchoolFeePayment } from '../../../types';
import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/card';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '../../../components/ui/table';
import { Input } from '../../../components/ui/input';
import { Search, History, Printer, Download, Filter, Coins } from 'lucide-react';
import { supabase } from '../../../integrations/supabase';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';

export const SchoolFeePaymentHistory: React.FC<{ school: School }> = ({ school }) => {
  const [payments, setPayments] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('school_fee_payments')
        .select('*, students(name, admission_no)')
        .eq('school_id', school.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPayments(data || []);
    } catch (error) { 
      console.error('Error fetching payments:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, [school.id]);

  const filteredPayments = payments.filter(p => 
    p.receipt_no.toLowerCase().includes(search.toLowerCase()) ||
    p.students?.name.toLowerCase().includes(search.toLowerCase()) ||
    p.students?.admission_no.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
           <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter">Transaction Audit</h3>
           <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Historical record of all school fee collections</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="h-10 rounded-xl font-black border-slate-200">
             <Download className="w-4 h-4 mr-2" /> EXPORT CSV
          </Button>
          <Button variant="outline" size="sm" className="h-10 rounded-xl font-black border-slate-200">
             <Printer className="w-4 h-4 mr-2" /> PRINT LIST
          </Button>
        </div>
      </div>

      <Card className="border-none shadow-sm rounded-[2rem] overflow-hidden">
        <CardHeader className="px-8 pt-8 pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <CardTitle className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
              <History className="w-4 h-4 text-blue-500" />
              Payment Logs
            </CardTitle>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                <Input 
                  placeholder="Search receipts, names..."
                  className="pl-9 h-11 w-64 text-xs font-bold rounded-2xl border-slate-200 bg-slate-50/50"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>
              <Button variant="ghost" size="icon" className="h-11 w-11 rounded-2xl bg-slate-50 text-slate-400 hover:text-slate-900">
                 <Filter className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-auto">
            <Table>
              <TableHeader className="bg-slate-50/50 border-b">
                <TableRow className="text-[10px] uppercase font-black text-slate-500">
                  <TableHead className="pl-8 h-12">Receipt ID</TableHead>
                  <TableHead>Student Details</TableHead>
                  <TableHead>Financial Value</TableHead>
                  <TableHead>Modality</TableHead>
                  <TableHead className="text-right pr-8">Date Logged</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPayments.length > 0 ? (
                  filteredPayments.map(p => (
                    <TableRow key={p.id} className="h-16 hover:bg-slate-50 transition-colors group">
                      <TableCell className="pl-8">
                        <div className="flex items-center gap-3">
                           <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
                              <Coins className="w-4 h-4 text-blue-400" />
                           </div>
                           <span className="font-mono font-black text-blue-600 text-xs">{p.receipt_no}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="text-sm font-black text-slate-900 uppercase tracking-tight">{p.students?.name}</p>
                          <p className="text-[10px] text-slate-400 font-bold tracking-widest uppercase">{p.students?.admission_no}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                         <p className="text-sm font-black text-slate-900">GHS {p.amount_paid.toLocaleString()}</p>
                      </TableCell>
                      <TableCell>
                         <Badge variant="outline" className="text-[9px] font-black uppercase tracking-widest border-slate-200">{p.payment_method}</Badge>
                      </TableCell>
                      <TableCell className="text-right pr-8">
                         <p className="text-xs font-bold text-slate-500">{p.payment_date}</p>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-32 space-y-4">
                       <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto shadow-inner">
                          <History className="w-10 h-10 text-slate-200" />
                       </div>
                       <p className="text-slate-400 font-medium italic">No matching payment records found</p>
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