import React, { useState, useEffect } from 'react';
import { School, Class } from '../../../types';
import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Label } from '../../../components/ui/label';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '../../../components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select';
import { Save, Calendar, CheckCircle2, XCircle, Utensils, Info, Search, Filter } from 'lucide-react';
import { supabase } from '../../../integrations/supabase';
import { toast } from 'sonner';
import { Badge } from '../../../components/ui/badge';
import { motion } from 'framer-motion';

export const FeedingAttendanceTracker: React.FC<{ school: School; classes: Class[] }> = ({ school, classes }) => {
  const [selectedClass, setSelectedClass] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [students, setStudents] = useState<any[]>([]);
  const [attendance, setAttendance] = useState<Record<string, { status: 'present' | 'absent', cost: number }>>({});
  const [loading, setLoading] = useState(false);
  const [feedingCost, setFeedingCost] = useState(10); // Default cost

  const fetchStudents = async () => {
    if (!selectedClass) return;
    setLoading(true);
    try {
      const { data: stds, error: sErr } = await supabase
        .from('students')
        .select('id, name, admission_no, class_id')
        .eq('class_id', selectedClass)
        .eq('school_id', school.id)
        .eq('status', 'active');
      
      if (sErr) throw sErr;

      const { data: att, error: aErr } = await supabase
        .from('feeding_attendance')
        .select('*')
        .eq('attendance_date', date)
        .in('student_id', stds?.map(s => s.id) || []);

      if (aErr) throw aErr;

      const attMap: Record<string, any> = {};
      att?.forEach(a => {
        attMap[a.student_id] = { status: a.status, cost: a.feeding_cost };
      });

      const initialAttendance: Record<string, any> = {};
      stds?.forEach(s => {
        initialAttendance[s.id] = attMap[s.id] || { status: 'absent', cost: 0 };
      });

      setStudents(stds || []);
      setAttendance(initialAttendance);
    } catch (error) {
      console.error('Error fetching students:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [selectedClass, date]);

  const toggleAttendance = (studentId: string) => {
    setAttendance(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        status: prev[studentId].status === 'present' ? 'absent' : 'present',
        cost: prev[studentId].status === 'present' ? 0 : feedingCost
      }
    }));
  };

  const markAll = (status: 'present' | 'absent') => {
    const newAtt: Record<string, any> = {};
    students.forEach(s => {
      newAtt[s.id] = { status, cost: status === 'present' ? feedingCost : 0 };
    });
    setAttendance(newAtt);
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const records = Object.entries(attendance).map(([studentId, data]) => ({
        school_id: school.id,
        student_id: studentId,
        attendance_date: date,
        feeding_cost: data.cost,
        status: data.status
      }));

      const { error } = await supabase
        .from('feeding_attendance')
        .upsert(records, { onConflict: 'student_id, attendance_date' });

      if (error) throw error;
      toast.success('Attendance saved for ' + students.length + ' students');
    } catch (error) {
      console.error('Error saving attendance:', error);
      toast.error('Failed to save attendance');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="md:col-span-1 border-none shadow-sm rounded-3xl bg-white overflow-hidden">
          <CardHeader className="px-6 pt-6">
            <CardTitle className="text-sm font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
               <Filter className="w-4 h-4 text-blue-500" />
               Control Panel
            </CardTitle>
          </CardHeader>
          <CardContent className="px-6 pb-6 space-y-6">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Target Date</Label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input 
                  type="date" 
                  className="flex h-12 w-full rounded-2xl border border-slate-200 bg-slate-50/50 pl-10 pr-3 py-1 text-sm font-bold shadow-inner transition-colors focus:ring-2 focus:ring-blue-500/20"
                  value={date}
                  onChange={e => setDate(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Target Class</Label>
              <Select value={selectedClass} onValueChange={setSelectedClass}>
                <SelectTrigger className="h-12 rounded-2xl border-slate-200 font-bold bg-slate-50/50">
                  <SelectValue placeholder="Select Class" />
                </SelectTrigger>
                <SelectContent>
                  {classes.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="pt-4 space-y-3">
               <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Bulk Operations</p>
               <Button variant="outline" className="w-full justify-start h-11 font-black rounded-xl border-slate-200 bg-white hover:bg-emerald-50 hover:text-emerald-600 hover:border-emerald-200 transition-all" onClick={() => markAll('present')} disabled={!selectedClass}>
                  <CheckCircle2 className="w-4 h-4 mr-3 text-emerald-500" /> MARK ALL PRESENT
               </Button>
               <Button variant="outline" className="w-full justify-start h-11 font-black rounded-xl border-slate-200 bg-white hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 transition-all" onClick={() => markAll('absent')} disabled={!selectedClass}>
                  <XCircle className="w-4 h-4 mr-3 text-rose-500" /> MARK ALL ABSENT
               </Button>
            </div>

            <div className="mt-6 p-6 bg-blue-600 rounded-3xl text-white shadow-lg shadow-blue-100">
               <div className="flex items-center gap-2 mb-3">
                  <Info className="w-4 h-4 text-blue-200" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Pricing model</span>
               </div>
               <div className="flex items-end gap-1 mb-1">
                 <p className="text-2xl font-black font-mono tracking-tighter">GHS {feedingCost.toFixed(2)}</p>
                 <p className="text-[10px] font-bold opacity-60 pb-1">/DAY</p>
               </div>
               <p className="text-[10px] opacity-70 font-medium">Charged only to students marked as present.</p>
            </div>
          </CardContent>
        </Card>

        <Card className="md:col-span-3 border-none shadow-sm overflow-hidden rounded-[2rem] bg-white">
          <CardHeader className="flex flex-row items-center justify-between px-8 pt-8 pb-4 border-b border-slate-50">
            <CardTitle className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
              <Utensils className="w-5 h-5 text-indigo-500" />
              Attendance Registry
            </CardTitle>
            <Button className="bg-slate-900 font-black h-12 px-8 rounded-2xl shadow-xl shadow-slate-200 hover:scale-[1.02] transition-all" onClick={handleSave} disabled={loading || !selectedClass}>
              <Save className="w-4 h-4 mr-2" /> SAVE ATTENDANCE
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-auto max-h-[700px]">
              <Table>
                <TableHeader className="bg-slate-50/50 sticky top-0 z-10">
                  <TableRow className="text-[10px] uppercase font-black text-slate-500 border-b">
                    <TableHead className="pl-8 h-12">Student Details</TableHead>
                    <TableHead>Class</TableHead>
                    <TableHead className="text-center">Feeding Status</TableHead>
                    <TableHead className="text-right pr-8">Unit Cost</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {students.length > 0 ? students.map((s, idx) => (
                    <motion.tr 
                      key={s.id} 
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.02 }}
                      className="hover:bg-slate-50/80 transition-colors h-16 border-b border-slate-50 group"
                    >
                      <TableCell className="pl-8">
                        <div className="flex items-center gap-3">
                           <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center group-hover:bg-white group-hover:shadow-sm transition-all">
                              <span className="text-xs font-black text-slate-400">{idx + 1}</span>
                           </div>
                           <div>
                             <p className="text-sm font-black text-slate-900 uppercase tracking-tight">{s.name}</p>
                             <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{s.admission_no || 'N/A'}</p>
                           </div>
                        </div>
                      </TableCell>
                      <TableCell>
                         <Badge variant="secondary" className="bg-slate-100 text-slate-500 border-none font-black text-[9px] uppercase tracking-widest px-2">
                            {classes.find(c => c.id === s.class_id)?.name || 'N/A'}
                         </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <button 
                          onClick={() => toggleAttendance(s.id)}
                          className={`mx-auto flex items-center justify-center gap-2 w-32 py-2 rounded-2xl text-[10px] font-black transition-all border shadow-sm ${
                            attendance[s.id]?.status === 'present'
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-slate-50 text-slate-400 border-slate-200"
                          }`}
                        >
                          {attendance[s.id]?.status === 'present' ? (
                            <><CheckCircle2 className="w-3 h-3" /> YES (FED)</>
                          ) : (
                            <><XCircle className="w-3 h-3 text-slate-300" /> NO (ABSENT)</>
                          )}
                        </button>
                      </TableCell>
                      <TableCell className="text-right pr-8">
                         <span className={`text-sm font-black font-mono ${attendance[s.id]?.status === 'present' ? 'text-indigo-600' : 'text-slate-200'}`}>
                            {attendance[s.id]?.status === 'present' ? feedingCost.toFixed(2) : '0.00'}
                         </span>
                      </TableCell>
                    </motion.tr>
                  )) : (
                    <TableRow>
                      <TableCell colSpan={4} className="py-40 text-center">
                         <div className="max-w-xs mx-auto space-y-6">
                            <div className="w-24 h-24 bg-slate-50 rounded-[2.5rem] flex items-center justify-center mx-auto shadow-inner border border-slate-100">
                               <Search className="w-10 h-10 text-slate-200" />
                            </div>
                            <div>
                               <p className="text-slate-900 font-black uppercase tracking-widest text-sm mb-2">Registry Locked</p>
                               <p className="text-slate-400 font-medium text-xs leading-relaxed">Please select a class and verification date to unlock the feeding attendance sheet.</p>
                            </div>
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
    </div>
  );
};