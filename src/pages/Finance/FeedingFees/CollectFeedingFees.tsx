import React, { useState } from 'react';
import { School, Class, StudentFeedingBalance } from '../../../types';
import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select';
import { Search, User, Utensils, Coins, CreditCard, Calendar, CheckCircle2, Info } from 'lucide-react';
import { supabase, logSMS } from '../../../integrations/supabase';
import { toast } from 'sonner';
import { Receipt } from '../../../components/finance/Receipt';
import { Badge } from '../../../components/ui/badge';

export const CollectFeedingFees: React.FC<{ school: School; classes: Class[] }> = ({ school, classes }) => {
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [student, setStudent] = useState<StudentFeedingBalance | null>(null);
  const [formData, setFormData] = useState({
    amount: '',
    method: 'Cash',
    reference: '',
    date: new Date().toISOString().split('T')[0]
  });
  const [showReceipt, setShowReceipt] = useState(false);
  const [paymentData, setPaymentData] = useState<any>(null);

  const handleSearch = async () => {
    if (!search) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('student_feeding_balances')
        .select('*')
        .or(`name.ilike.%${search}%,admission_no.eq.${search}`)
        .eq('school_id', school.id)
        .maybeSingle();

      if (error) throw error;
      if (!data) {
        toast.error('Student not found');
        setStudent(null);
      } else {
        setStudent(data);
      }
    } catch (error) {
      console.error('Error searching student:', error);
      toast.error('Failed to find student');
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async () => {
    if (!student || !formData.amount || Number(formData.amount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    setLoading(true);
    try {
      const amountPaid = Number(formData.amount);
      
      const { data: payment, error } = await supabase
        .from('feeding_payments')
        .insert({
          school_id: school.id,
          student_id: student.student_id,
          amount_paid: amountPaid,
          payment_method: formData.method,
          reference_no: formData.reference,
          payment_date: formData.date
        })
        .select()
        .single();

      if (error) throw error;

      const { data: settings } = await supabase
        .from('finance_settings')
        .select('sms_notifications_enabled')
        .eq('school_id', school.id)
        .maybeSingle();

      if (settings?.sms_notifications_enabled) {
        const { data: stdData } = await supabase
          .from('students')
          .select('parent_phone, admission_no')
          .eq('id', student.student_id)
          .single();
        
        if (stdData?.parent_phone) {
          const msg = `Feeding Payment Received: GHS ${amountPaid} for ${student.name}. Balance: GHS ${student.outstanding_balance - amountPaid}.`;
          await logSMS(school.id, student.student_id, stdData.parent_phone, msg);
          toast.info('SMS notification sent to parent');
        }
      }

      toast.success('Feeding payment recorded');
      
      setPaymentData({
        ...payment,
        student_name: student.name,
        admission_no: student.admission_no || 'N/A',
        class_name: 'N/A',
        previous_balance: student.outstanding_balance,
        current_balance: student.outstanding_balance - amountPaid,
        received_by: 'Admin'
      });
      setShowReceipt(true);
      
      handleSearch();
      setFormData({ ...formData, amount: '', reference: '' });
    } catch (error) {
      console.error('Error saving payment:', error);
      toast.error('Failed to save payment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="space-y-6">
          <Card className="border-none shadow-sm rounded-3xl bg-white overflow-hidden">
            <CardHeader className="px-6 pt-6">
              <CardTitle className="text-sm font-black text-slate-900 uppercase tracking-widest">Find student</CardTitle>
            </CardHeader>
            <CardContent className="px-6 pb-6 space-y-4">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input 
                    placeholder="Student name or ID"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleSearch()}
                    className="pl-10 h-12 rounded-2xl border-slate-200 font-bold bg-slate-50/50"
                  />
                </div>
                <Button onClick={handleSearch} disabled={loading} size="icon" className="h-12 w-12 bg-slate-900 hover:bg-slate-800 rounded-2xl">
                  <Search className="w-4 h-4 text-white" />
                </Button>
              </div>

              {student ? (
                <div className="pt-4 space-y-4 animate-in fade-in slide-in-from-top-4 duration-300">
                  <div className="p-5 bg-indigo-50 rounded-[1.5rem] border border-indigo-100 shadow-sm">
                    <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-3">Account Profile</p>
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center shadow-sm border border-indigo-50">
                        <User className="w-6 h-6 text-indigo-600" />
                      </div>
                      <div>
                        <p className="text-sm font-black text-slate-900 uppercase tracking-tight">{student.name}</p>
                        <p className="text-[9px] font-black text-indigo-400 tracking-widest uppercase">{student.admission_no || 'SYSTEM ACCOUNT'}</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 bg-rose-50 rounded-[1.5rem] border border-rose-100 shadow-sm">
                    <p className="text-[10px] font-black text-rose-500 uppercase tracking-widest mb-1">Feeding Balance</p>
                    <p className="text-3xl font-black text-rose-600 tracking-tighter font-mono">GHS {student.outstanding_balance.toLocaleString()}</p>
                    <p className="text-[10px] text-rose-400 font-bold uppercase mt-2">Arrears due from attendance</p>
                  </div>
                </div>
              ) : (
                <div className="py-12 text-center opacity-30">
                   <Utensils className="w-10 h-10 text-slate-300 mx-auto" />
                   <p className="text-[10px] font-black uppercase mt-4 tracking-widest">Search student to start</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm rounded-3xl bg-indigo-600 text-white">
             <CardContent className="p-6 space-y-3">
                <div className="flex items-center gap-2">
                   <Info className="w-4 h-4 text-white/50" />
                   <p className="text-xs font-black uppercase tracking-widest">Policy Note</p>
                </div>
                <p className="text-sm font-medium leading-relaxed opacity-90">Feeding payments are immediately credited to the student's daily consumption account.</p>
             </CardContent>
          </Card>
        </div>

        <Card className="lg:col-span-2 border-none shadow-sm rounded-[2rem] bg-white">
          <CardHeader className="px-8 pt-8">
            <CardTitle className="text-sm font-black text-slate-900 uppercase tracking-widest">Recording Transaction</CardTitle>
          </CardHeader>
          <CardContent className="px-8 pb-8">
            {!student ? (
              <div className="py-40 text-center space-y-4">
                <div className="w-24 h-24 bg-slate-50 rounded-[2.5rem] flex items-center justify-center mx-auto border border-slate-100 shadow-inner">
                  <Utensils className="w-10 h-10 text-slate-100" />
                </div>
                <p className="text-slate-400 font-black uppercase tracking-widest text-xs">Service ready for input</p>
              </div>
            ) : (
              <div className="space-y-8 animate-in fade-in duration-500">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Amount Paying (GHS)</Label>
                    <div className="relative">
                       <Input 
                        type="number" 
                        placeholder="0.00"
                        value={formData.amount}
                        onChange={e => setFormData({ ...formData, amount: e.target.value })}
                        className="text-2xl font-black h-14 border-slate-200 focus:ring-indigo-500 rounded-2xl bg-slate-50/50"
                      />
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 font-black text-slate-300">GHS</div>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Payment Method</Label>
                    <Select value={formData.method} onValueChange={v => setFormData({ ...formData, method: v })}>
                      <SelectTrigger className="h-14 border-slate-200 rounded-2xl font-black">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Cash">Cash</SelectItem>
                        <SelectItem value="Mobile Money">Mobile Money</SelectItem>
                        <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-3">
                    <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Reference Number</Label>
                    <Input 
                      placeholder="Transaction ID"
                      value={formData.reference}
                      onChange={e => setFormData({ ...formData, reference: e.target.value })}
                      className="h-14 border-slate-200 rounded-2xl font-bold"
                    />
                  </div>

                  <div className="space-y-3">
                    <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Payment Date</Label>
                    <Input type="date" className="h-14 border-slate-200 rounded-2xl font-bold bg-slate-50/50" value={formData.date} onChange={e => setFormData({ ...formData, date: e.target.value })} />
                  </div>
                </div>

                <div className="pt-8 border-t border-slate-50 flex flex-col sm:flex-row gap-4">
                  <Button className="flex-1 bg-indigo-600 h-16 text-lg font-black rounded-3xl shadow-xl shadow-indigo-100 hover:scale-[1.02] transition-all" onClick={handlePayment} disabled={loading}>
                    <CheckCircle2 className="w-6 h-6 mr-3 text-emerald-300" /> CONFIRM PAYMENT
                  </Button>
                  {paymentData && (
                    <Button 
                      variant="outline"
                      className="h-16 px-8 border-slate-200 font-black text-slate-600 rounded-3xl shadow-sm bg-white"
                      onClick={() => setShowReceipt(true)}
                    >
                      REPRINT RECEIPT
                    </Button>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {showReceipt && paymentData && (
        <Receipt
          school={school}
          receiptNo={paymentData.receipt_no}
          date={paymentData.payment_date}
          studentName={paymentData.student_name}
          admissionNo={paymentData.admission_no}
          className={paymentData.class_name}
          paymentType="Feeding Fees"
          amountPaid={paymentData.amount_paid}
          paymentMethod={paymentData.payment_method}
          referenceNo={paymentData.reference_no}
          previousBalance={paymentData.previous_balance}
          currentBalance={paymentData.current_balance}
          receivedBy={paymentData.received_by}
          onClose={() => setShowReceipt(false)}
        />
      )}
    </div>
  );
};