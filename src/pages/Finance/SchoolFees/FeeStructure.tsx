import React, { useState, useEffect } from 'react';
import { School, Class, FeeStructure } from '../../../types';
import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select';
import { Plus, Edit2, Trash2, ClipboardList, Wallet, GraduationCap, X } from 'lucide-react';
import { supabase } from '../../../integrations/supabase';
import { toast } from 'sonner';
import { Badge } from '../../../components/ui/badge';
import { motion } from 'framer-motion';

export const FeeStructureManagement: React.FC<{ school: School; classes: Class[] }> = ({ school, classes }) => {
  const [structures, setStructures] = useState<FeeStructure[]>([]);
  const [loading, setLoading] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({
    class_id: '',
    academic_year: '2024/2025',
    term: 'Term 1',
    tuition_fee: '0',
    pta_fee: '0',
    exam_fee: '0',
    other_fee: '0'
  });

  const fetchStructures = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('fee_structures')
        .select('*')
        .eq('school_id', school.id)
        .order('academic_year', { ascending: false });
      
      if (error) throw error;
      setStructures(data || []);
    } catch (error) {
      console.error('Error fetching structures:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStructures();
  }, [school.id]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.class_id) {
      toast.error('Please select a class');
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase
        .from('fee_structures')
        .insert({
          school_id: school.id,
          class_id: formData.class_id,
          academic_year: formData.academic_year,
          term: formData.term,
          tuition_fee: Number(formData.tuition_fee),
          pta_fee: Number(formData.pta_fee),
          exam_fee: Number(formData.exam_fee),
          other_fee: Number(formData.other_fee)
        });

      if (error) throw error;
      
      toast.success('Fee structure defined successfully');
      setIsAdding(false);
      fetchStructures();
    } catch (error) {
      console.error('Error saving structure:', error);
      toast.error('Failed to save fee structure');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-[2rem] shadow-sm">
        <div>
           <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter">Fee Billing Config</h3>
           <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Define termly costs per class</p>
        </div>
        <Button className="bg-slate-900 h-12 px-6 rounded-2xl font-black" onClick={() => setIsAdding(true)} disabled={isAdding}>
          <Plus className="w-4 h-4 mr-2" /> NEW STRUCTURE
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          {isAdding ? (
            <Card className="border-none shadow-xl rounded-3xl overflow-hidden animate-in slide-in-from-left-4 duration-300">
              <CardHeader className="bg-slate-900 text-white">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-black uppercase tracking-widest">Define Fees</CardTitle>
                  <button onClick={() => setIsAdding(false)} className="text-white/50 hover:text-white">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                <form onSubmit={handleSave} className="space-y-6">
                   <div className="space-y-2">
                      <Label className="text-[10px] uppercase font-black text-slate-400 tracking-widest">Class Allocation</Label>
                      <Select 
                        onValueChange={val => setFormData({ ...formData, class_id: val })}
                        value={formData.class_id}
                      >
                        <SelectTrigger className="h-12 border-slate-200 rounded-xl font-bold">
                          <SelectValue placeholder="Select Class" />
                        </SelectTrigger>
                        <SelectContent>
                          {classes.map(c => (
                            <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                   </div>

                   <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-[10px] uppercase font-black text-slate-400 tracking-widest">Term</Label>
                        <Select 
                          onValueChange={val => setFormData({ ...formData, term: val })}
                          value={formData.term}
                        >
                          <SelectTrigger className="h-12 border-slate-200 rounded-xl font-bold">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Term 1">Term 1</SelectItem>
                            <SelectItem value="Term 2">Term 2</SelectItem>
                            <SelectItem value="Term 3">Term 3</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] uppercase font-black text-slate-400 tracking-widest">Academic Year</Label>
                        <Input 
                          className="h-12 border-slate-200 rounded-xl font-bold"
                          value={formData.academic_year}
                          onChange={e => setFormData({ ...formData, academic_year: e.target.value })}
                        />
                      </div>
                   </div>

                   <div className="space-y-4 pt-4 border-t border-slate-100">
                      {['tuition_fee', 'pta_fee', 'exam_fee', 'other_fee'].map(field => (
                        <div key={field} className="space-y-2">
                          <Label className="text-[10px] uppercase font-black text-slate-400 tracking-widest capitalize">{field.replace('_', ' ')} (GHS)</Label>
                          <Input 
                            type="number" 
                            className="h-12 border-slate-200 rounded-xl font-black text-slate-900"
                            value={(formData as any)[field]}
                            onChange={e => setFormData({ ...formData, [field]: e.target.value })}
                          />
                        </div>
                      ))}
                   </div>

                   <Button type="submit" className="w-full h-14 bg-blue-600 rounded-2xl font-black text-white shadow-lg shadow-blue-100" disabled={loading}>
                      SAVE CONFIGURATION
                   </Button>
                </form>
              </CardContent>
            </Card>
          ) : (
            <Card className="border-none shadow-sm rounded-3xl bg-blue-50/50 border border-blue-100 p-8 text-center space-y-4">
               <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto">
                  <ClipboardList className="w-8 h-8 text-blue-600" />
               </div>
               <h4 className="text-sm font-black text-blue-900 uppercase tracking-widest">Ready to Bill</h4>
               <p className="text-xs text-blue-600/70 font-medium leading-relaxed">Define fees per class to enable automatic balance generation for students.</p>
            </Card>
          )}
        </div>

        <div className="lg:col-span-2 space-y-4">
          {structures.length > 0 ? (
            structures.map((structure, i) => (
              <motion.div
                key={structure.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card className="border-none shadow-sm hover:shadow-md transition-all rounded-[2rem] bg-white group">
                   <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                         <div className="flex items-center gap-4">
                            <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center border border-slate-100">
                               <GraduationCap className="w-7 h-7 text-slate-400" />
                            </div>
                            <div>
                               <h4 className="text-lg font-black text-slate-900 uppercase tracking-tight">
                                  {classes.find(c => c.id === structure.class_id)?.name || 'Unknown Class'}
                               </h4>
                               <div className="flex items-center gap-2 mt-1">
                                  <Badge className="bg-slate-100 text-slate-500 border-none text-[9px] font-black tracking-widest">{structure.academic_year}</Badge>
                                  <Badge className="bg-indigo-100 text-indigo-600 border-none text-[9px] font-black tracking-widest">{structure.term}</Badge>
                               </div>
                            </div>
                         </div>

                         <div className="text-right">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">TOTAL BILL</p>
                            <p className="text-2xl font-black text-blue-600 tracking-tighter">GHS {structure.total_fee.toLocaleString()}</p>
                            <div className="flex gap-2 justify-end mt-2">
                               <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg bg-slate-50 text-slate-400 hover:text-slate-900">
                                  <Edit2 className="w-3 h-3" />
                               </Button>
                               <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg bg-rose-50 text-rose-400 hover:text-rose-600">
                                  <Trash2 className="w-3 h-3" />
                               </Button>
                            </div>
                         </div>
                      </div>

                      <div className="mt-6 grid grid-cols-4 gap-4 pt-6 border-t border-slate-50">
                         <div className="text-center">
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter mb-1">Tuition</p>
                            <p className="text-xs font-black">{structure.tuition_fee}</p>
                         </div>
                         <div className="text-center">
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter mb-1">PTA</p>
                            <p className="text-xs font-black">{structure.pta_fee}</p>
                         </div>
                         <div className="text-center">
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter mb-1">Exam</p>
                            <p className="text-xs font-black">{structure.exam_fee}</p>
                         </div>
                         <div className="text-center">
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter mb-1">Other</p>
                            <p className="text-xs font-black">{structure.other_fee}</p>
                         </div>
                      </div>
                   </CardContent>
                </Card>
              </motion.div>
            ))
          ) : (
            <div className="py-24 text-center space-y-4">
               <div className="w-20 h-20 bg-slate-50 rounded-[2rem] flex items-center justify-center mx-auto shadow-inner">
                  <Wallet className="w-10 h-10 text-slate-200" />
               </div>
               <p className="text-slate-400 font-medium italic">No billing structures found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};