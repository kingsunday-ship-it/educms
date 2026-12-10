import React, { useState, useEffect } from 'react';
import { School, FinanceSettings } from '../../types';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Switch } from '../../components/ui/switch';
import { Settings, Save, Plus, X, MessageSquare, Receipt, CreditCard, Bell, Info } from 'lucide-react';
import { supabase } from '../../integrations/supabase';
import { toast } from 'sonner';
import { Badge } from '../../components/ui/badge';
import { motion } from 'framer-motion';

export const FinanceSettingsPage: React.FC<{ school: School }> = ({ school }) => {
  const [settings, setSettings] = useState<FinanceSettings | null>(null);
  const [loading, setLoading] = useState(false);
  const [newMethod, setNewMethod] = useState('');

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('finance_settings')
        .select('*')
        .eq('school_id', school.id)
        .maybeSingle();

      if (error) throw error;
      
      if (!data) {
        const { data: newSettings, error: iErr } = await supabase
          .from('finance_settings')
          .insert({ school_id: school.id })
          .select()
          .single();
        if (iErr) throw iErr;
        setSettings(newSettings);
      } else {
        setSettings(data);
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, [school.id]);

  const handleSave = async () => {
    if (!settings) return;
    setLoading(true);
    try {
      const { error } = await supabase
        .from('finance_settings')
        .update({
          receipt_prefix: settings.receipt_prefix,
          sms_notifications_enabled: settings.sms_notifications_enabled,
          payment_methods: settings.payment_methods
        })
        .eq('school_id', school.id);

      if (error) throw error;
      toast.success('Configuration updated successfully');
    } catch (error) {
      console.error('Error updating settings:', error);
      toast.error('Failed to update system settings');
    } finally {
      setLoading(false);
    }
  };

  const addMethod = () => {
    if (!newMethod || !settings) return;
    if (settings.payment_methods.includes(newMethod)) {
      toast.error('Payment modality already registered');
      return;
    }
    setSettings({ ...settings, payment_methods: [...settings.payment_methods, newMethod] });
    setNewMethod('');
  };

  const removeMethod = (method: string) => {
    if (!settings) return;
    setSettings({ ...settings, payment_methods: settings.payment_methods.filter(m => m !== method) });
  };

  return (
    <div className="space-y-8">
      <div className="bg-white p-8 rounded-[2.5rem] shadow-sm flex flex-col sm:flex-row justify-between items-center border border-slate-100">
         <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-100">
               <Settings className="w-7 h-7 text-white" />
            </div>
            <div>
               <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Finance Core Settings</h3>
               <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">System behavior and notification modalities</p>
            </div>
         </div>
         <Button onClick={handleSave} disabled={loading} className="h-14 px-8 bg-slate-900 rounded-[1.5rem] font-black mt-4 sm:mt-0 shadow-xl">
            <Save className="w-4 h-4 mr-2 text-emerald-400" /> SAVE CONFIGURATION
         </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <Card className="border-none shadow-sm rounded-[2.5rem] overflow-hidden bg-white">
              <CardHeader className="px-8 pt-8">
                <CardTitle className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                    <Receipt className="w-4 h-4 text-blue-600" />
                    Document Generation
                </CardTitle>
              </CardHeader>
              <CardContent className="px-8 pb-8 space-y-8">
                <div className="space-y-3">
                    <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Receipt Numbering Prefix</Label>
                    <Input 
                      value={settings?.receipt_prefix || ''}
                      onChange={e => settings && setSettings({ ...settings, receipt_prefix: e.target.value })}
                      className="h-14 border-slate-200 rounded-2xl font-black text-slate-900 text-lg uppercase"
                      placeholder="RCP"
                    />
                    <p className="text-[10px] text-slate-500 font-medium">Used for both School and Feeding fee receipts.</p>
                </div>
                <div className="p-6 bg-slate-50 rounded-[2rem] border border-dashed border-slate-200">
                    <p className="text-[9px] font-black text-slate-400 mb-3 uppercase tracking-[0.2em]">Live Preview</p>
                    <p className="text-xl font-mono text-blue-600 font-black">
                      {settings?.receipt_prefix || 'RCP'}-20240510-0001
                    </p>
                </div>
              </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
          <Card className="border-none shadow-sm rounded-[2.5rem] overflow-hidden bg-white h-full">
              <CardHeader className="px-8 pt-8">
                <CardTitle className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-emerald-600" />
                    Authorized Modalities
                </CardTitle>
              </CardHeader>
              <CardContent className="px-8 pb-8 space-y-8">
                <div className="flex flex-wrap gap-2">
                    {settings?.payment_methods.map(m => (
                      <Badge key={m} className="bg-slate-50 text-slate-600 border border-slate-100 pl-4 pr-1 py-1.5 flex items-center gap-3 rounded-xl">
                          <span className="text-[11px] font-black uppercase">{m}</span>
                          <button onClick={() => removeMethod(m)} className="p-1 bg-white hover:bg-rose-50 text-slate-400 hover:text-rose-500 rounded-lg transition-colors">
                            <X className="w-3 h-3" />
                          </button>
                      </Badge>
                    ))}
                </div>
                <div className="flex gap-3">
                    <Input 
                      placeholder="Add method (e.g. Card, Crypto)"
                      value={newMethod}
                      onChange={e => setNewMethod(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && addMethod()}
                      className="h-14 border-slate-200 rounded-2xl font-bold bg-slate-50/50"
                    />
                    <Button size="icon" className="h-14 w-14 rounded-2xl bg-slate-900" onClick={addMethod}>
                      <Plus className="w-5 h-5" />
                    </Button>
                </div>
                <p className="text-[10px] text-slate-400 font-medium italic">These methods will appear in all collection drop-downs.</p>
              </CardContent>
          </Card>
        </motion.div>

        <motion.div className="lg:col-span-2" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="border-none shadow-xl rounded-[2.5rem] bg-white overflow-hidden">
              <CardHeader className="px-8 pt-8 border-b border-slate-50">
                <CardTitle className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                    <Bell className="w-4 h-4 text-amber-500" />
                    Broadcast & Alert Systems
                </CardTitle>
              </CardHeader>
              <CardContent className="p-8 space-y-10">
                <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <Label className="text-lg font-black text-slate-900 tracking-tight">Parental SMS Alerts</Label>
                      <p className="text-xs text-slate-500 font-medium">Trigger an automated SMS notification to parents immediately after payment verification.</p>
                    </div>
                    <Switch 
                      checked={settings?.sms_notifications_enabled || false}
                      onCheckedChange={checked => settings && setSettings({ ...settings, sms_notifications_enabled: checked })}
                      className="scale-125 data-[state=checked]:bg-blue-600"
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="p-8 bg-blue-50 rounded-[2.5rem] border border-blue-100">
                      <div className="flex items-center gap-3 mb-4">
                         <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-blue-600 shadow-sm">
                            <MessageSquare className="w-5 h-5" />
                         </div>
                         <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">SMS TEMPLATE</p>
                      </div>
                      <p className="text-sm font-bold text-blue-900 leading-relaxed">
                         "Payment Received: GHS [Amount] for [Student]. Remaining Balance: GHS [Balance]. Thank you."
                      </p>
                   </div>

                   <div className="p-8 bg-amber-50 rounded-[2.5rem] border border-amber-100">
                      <div className="flex items-center gap-3 mb-4">
                         <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-amber-500 shadow-sm">
                            <Info className="w-5 h-5" />
                         </div>
                         <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest">Service Status</p>
                      </div>
                      <p className="text-sm font-black text-amber-900">
                         Gateway Connection: <span className="text-emerald-600">ACTIVE</span>
                      </p>
                      <p className="text-[10px] text-amber-600 font-bold mt-2 uppercase">Balance: 4,203 Credits</p>
                   </div>
                </div>
              </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};