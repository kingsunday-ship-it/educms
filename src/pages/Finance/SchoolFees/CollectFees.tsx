import React, { useState } from 'react';
import { School, Class, StudentBalance } from '../../../types';
import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Badge } from '../../../components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select';
import { Search, User, Coins, CreditCard, Calendar, FileText, CheckCircle2, LayoutGrid, Info } from 'lucide-react';
import { supabase, logSMS } from '../../../integrations/supabase';
import { toast } from 'sonner';
import { Receipt } from '../../../components/finance/Receipt';

export const CollectFees: React.FC<{ school: School; classes: Class[] }> = ({ school, classes }) => {
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [student, setStudent] = useState<StudentBalance | null>(null);
  const [formData, setFormData] = useState({
    amount: '',
    method: 'Cash',
    reference: '',
    remarks: '',
    date: new Date().toISOString().split('T')[0]
  });
  const [showReceipt, setShowReceipt] = useState(false);
  const [paymentData, setPaymentData] = useState<any>(null);

  const handleSearch = async () => {
    if (!search) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('student_school_fee_balances')
        .select('*')
        .or(`admission_no.eq.${search},name.ilike.%${search}%`)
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
      const academicYear = '2024/2025';
      const term = 'Term 1';

      const { data: payment, error } = await supabase
        .from('school_fee_payments')
        .insert({
          school_id: school.id,
          student_id: student.student_id,
          academic_year: academicYear,
          term: term,
          amount_paid: amountPaid,
          payment_method: formData.method,
          reference_no: formData.reference,
          remarks: formData.remarks,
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
          .select('parent_phone')
          .eq('id', student.student_id)
          .single();
        
        if (stdData?.parent_phone) {
          const msg = `Payment Received: GHS ${amountPaid} for ${student.name}. Remaining Balance: GHS ${student.outstanding_balance - amountPaid}. Thank you.`;
          await logSMS(school.id, student.student_id, stdData.parent_phone, msg);
          toast.info('SMS notification sent to parent');
        }
      }

      toast.success('Payment received successfully');
      
      setPaymentData({
        ...payment,
        student_name: student.name,
        admission_no: student.admission_no,
        class_name: classes.find(c => c.id === (student as any).class_id)?.name || 'N/A',
        previous_balance: student.outstanding_balance,
        current_balance: student.outstanding_balance - amountPaid,
        received_by: 'Admin'
      });
      setShowReceipt(true);
      
      handleSearch();
      setFormData({ ...formData, amount: '', reference: '', remarks: '' });
    } catch (error) {
      console.error('Error saving payment:', error);
      toast.error('Failed to save payment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-6">
          <Card className="border-none shadow-sm rounded-3xl overflow-hidden bg-white">
            <CardHeader className="pb-4">
              <CardTitle className="text-sm font-black text-slate-900 uppercase tracking-widest">Search Student</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input 
                    placeholder="Adm No or Name"
                    className="pl-10 h-12 border-slate-200 rounded-2xl font-bold"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleSearch()}
                  />
                </div>
                <Button onClick={handleSearch} disabled={loading} className="h-12 bg-slate-900 rounded-2xl px-6 font-black">
                  GO
                </Button>
              </div>

              {student ? (
                <div className="pt-4 space-y-4 animate-in fade-in slide-in-from-top-4 duration-300">
                  <div className="p-5 bg-slate-50 rounded-[1.5rem] border border-slate-100 shadow-inner">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Student Profile</p>
                    <div className="space-y-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center shadow-sm border border-slate-100">
                          <User className="w-6 h-6 text-blue-600" />
                        </div>
                        <div>
                          <p className="text-sm font-black text-slate-900 uppercase tracking-tight">{student.name}</p>
                          <Badge className="bg-blue-100 text-blue-600 border-none text-[9px] font-black tracking-widest uppercase">{student.admission_no}</Badge>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3">
                    <div className="p-5 bg-white rounded-2xl border border-slate-100 shadow-sm flex justify-between items-center">
                      <p className="text-[10px] font-black text-slate-400 uppercase">Total Fees</p>
                      <p className="text-sm font-black text-slate-900 font-mono">GHS {student.total_fees.toLocaleString()}</p>
                    </div>
                    <div className="p-5 bg-white rounded-2xl border border-slate-100 shadow-sm flex justify-between items-center">
                      <p className="text-[10px] font-black text-slate-400 uppercase">Amount Paid</p>
                      <p className="text-sm font-black text-emerald-600 font-mono">GHS {student.amount_paid.toLocaleString()}</p>
                    </div>
                  </div>

                  <div className="p-6 bg-rose-50 rounded-[1.5rem] border border-rose-100 shadow-sm relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-2 opacity-10">
                      <Coins className="w-12 h-12 text-rose-600" />
                    </div>
                    <p className="text-[10px] font-black text-rose-500 uppercase tracking-widest mb-1">Outstanding Arrears</p>
                    <p className="text-3xl font-black text-rose-600 tracking-tighter font-mono">GHS {student.outstanding_balance.toLocaleString()}</p>
                  </div>
                </div>
              ) : (
                <div className="py-12 text-center space-y-3 opacity-50">
                  <Info className="w-8 h-8 text-slate-300 mx-auto" />
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Enter student details above</p>
                </div>
              )}
            </CardContent>
          </Card>

          {student && (
            <Card className="border-none shadow-sm rounded-3xl bg-blue-600 text-white overflow-hidden">
               <CardContent className="p-6 space-y-4">
                  <div className="flex items-center gap-3">
                     <div className="p-2 bg-white/20 rounded-lg">
                        <LayoutGrid className="w-4 h-4" />
                     </div>
                     <p className="text-xs font-black uppercase tracking-widest">Class Allocation</p>
                  </div>
                  <p className="text-xl font-black">{classes.find(c => c.id === (student as any).class_id)?.name || 'N/A'}</p>
                  <p className="text-xs text-blue-100 font-medium">This student is assigned to the above class for the current academic session.</p>
               </CardContent>
            </Card>
          )}
        </div>

        <Card className="lg:col-span-2 border-none shadow-sm rounded-[2rem] bg-white">
          <CardHeader className="px-8 pt-8">
            <CardTitle className="text-sm font-black text-slate-900 uppercase tracking-widest">Receive Payment</CardTitle>
          </CardHeader>
          <CardContent className="px-8 pb-8">
            {!student ? (
              <div className="py-32 text-center space-y-4">
                <div className="w-24 h-24 bg-slate-50 rounded-[2.5rem] flex items-center justify-center mx-auto shadow-inner border border-slate-100">
                  <Coins className="w-10 h-10 text-slate-200" />
                </div>
                <div className="space-y-1">
                  <p className="text-slate-900 font-black uppercase tracking-widest text-sm">System Ready</p>
                  <p className="text-slate-400 font-medium text-xs">Search a student to initiate financial collection</p>
                </div>
              </div>
            ) : (
              <div className="space-y-8 animate-in fade-in duration-500">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest flex items-center gap-2">
                      <Coins className="w-3 h-3 text-blue-500" /> Amount Paying (GHS)
                    </Label>
                    <div className="relative">
                       <Input 
                        type="number" 
                        placeholder="0.00" 
                        value={formData.amount}
                        onChange={e => setFormData({ ...formData, amount: e.target.value })}
                        className="text-2xl font-black h-14 border-slate-200 focus:ring-blue-500 rounded-2xl bg-slate-50/50 pr-12"
                      />
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 font-black text-slate-300">.00</div>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest flex items-center gap-2">
                      <CreditCard className="w-3 h-3 text-blue-500" /> Payment Method
                    </Label>
                    <Select 
                      value={formData.method} 
                      onValueChange={val => setFormData({ ...formData, method: val })}
                    >
                      <SelectTrigger className="h-14 border-slate-200 rounded-2xl font-black text-slate-900">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Cash">Cash</SelectItem>
                        <SelectItem value="Mobile Money">Mobile Money</SelectItem>
                        <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                        <SelectItem value="Cheque">Cheque</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-3">
                    <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest flex items-center gap-2">
                      <FileText className="w-3 h-3 text-blue-500" /> Reference No.
                    </Label>
                    <Input 
                      placeholder="ID / Cheque Number"
                      value={formData.reference}
                      onChange={e => setFormData({ ...formData, reference: e.target.value })}
                      className="h-14 border-slate-200 rounded-2xl font-bold"
                    />
                  </div>

                  <div className="space-y-3">
                    <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest flex items-center gap-2">
                      <Calendar className="w-3 h-3 text-blue-500" /> Date
                    </Label>
                    <Input 
                      type="date"
                      value={formData.date}
                      onChange={e => setFormData({ ...formData, date: e.target.value })}
                      className="h-14 border-slate-200 rounded-2xl font-bold"
                    />
                  </div>

                  <div className="md:col-span-2 space-y-3">
                    <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">
                      Transaction Remarks
                    </Label>
                    <Input 
                      placeholder="Optional notes..."
                      value={formData.remarks}
                      onChange={e => setFormData({ ...formData, remarks: e.target.value })}
                      className="h-14 border-slate-200 rounded-2xl"
                    />
                  </div>
                </div>

                <div className="pt-8 border-t border-slate-50 flex flex-col sm:flex-row gap-4">
                  <Button 
                    className="flex-1 bg-slate-900 h-16 text-lg font-black rounded-3xl shadow-xl shadow-slate-200 hover:scale-[1.02] transition-all"
                    disabled={loading}
                    onClick={handlePayment}
                  >
                    <CheckCircle2 className="w-6 h-6 mr-3 text-emerald-400" /> RECEIVE PAYMENT
                  </Button>
                  {paymentData && (
                    <Button 
                      variant="outline"
                      className="h-16 px-8 border-slate-200 font-black text-slate-600 rounded-3xl"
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
          paymentType="School Fees"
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