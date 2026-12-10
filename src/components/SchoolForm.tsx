import React, { useState, useEffect } from 'react';
import { School } from '../types';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { 
  Building2, 
  Mail, 
  Phone, 
  User, 
  Sparkles, 
  MapPin, 
  Quote, 
  ArrowRight, 
  CheckCircle2,
  Camera,
  Upload,
  Globe,
  ShieldCheck,
  X,
  Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { cn } from '../lib/utils';

interface SchoolFormProps {
  onSave: (school: School) => void;
  onCancel: () => void;
  initialData?: Partial<School>;
  isNew?: boolean;
}

const MGMT_BG = 'https://storage.googleapis.com/dala-prod-public-storage/generated-images/f8dd7bf2-0110-4217-a7f1-3a1567be4e68/school-mgmt-ui-bg-4cf496e2-1778520966285.webp';
const DEFAULT_LOGO = 'https://storage.googleapis.com/dala-prod-public-storage/generated-images/f8dd7bf2-0110-4217-a7f1-3a1567be4e68/school-crest-placeholder-5e9fa10a-1778521293423.webp';

export const SchoolForm: React.FC<SchoolFormProps> = ({ onSave, onCancel, initialData, isNew = true }) => {
  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    motto: initialData?.motto || '',
    headteacher: initialData?.headteacher || '',
    email: initialData?.email || '',
    contact: initialData?.contact || '',
    address: initialData?.address || '',
    logo: initialData?.logo || DEFAULT_LOGO
  });

  const [activeSection, setActiveSection] = useState<'identity' | 'contact' | 'branding'>('identity');

  const generateCode = (name: string) => {
    const prefix = name.replace(/[^a-zA-Z]/g, '').slice(0, 3).toUpperCase() || 'SCH';
    const suffix = Math.floor(1000 + Math.random() * 9000);
    return `${prefix}${suffix}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const school: School = {
      id: initialData?.id || `sch-${Date.now()}`,
      ...formData,
      code: initialData?.code || generateCode(formData.name),
      logo: formData.logo
    };

    onSave(school);
    toast.success(isNew ? 'Institution Onboarded Successfully!' : 'Institution Updated!');
  };

  const sections = [
    { id: 'identity', label: 'Identity', icon: Building2 },
    { id: 'contact', label: 'Contact', icon: Mail },
    { id: 'branding', label: 'Branding', icon: Sparkles },
  ];

  return (
    <div className="flex max-h-[90vh] h-auto w-full max-w-5xl bg-white/95 backdrop-blur-xl rounded-[3.5rem] overflow-hidden shadow-[0_50px_100px_-20px_rgba(0,0,0,0.3)] border border-white">
      {/* Sidebar Navigation */}
      <div className="w-72 bg-slate-900 p-10 flex flex-col">
        <div className="flex items-center gap-3 mb-12">
          <div className="p-2 bg-blue-600 rounded-xl shadow-lg shadow-blue-500/30">
             <ShieldCheck className="w-5 h-5 text-white" />
          </div>
          <h2 className="text-lg font-black text-white uppercase tracking-tighter">Portal <span className="text-blue-400">Setup</span></h2>
        </div>

        <nav className="space-y-4">
          {sections.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setActiveSection(s.id as any)}
              className={cn(
                "w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all duration-300 font-bold text-xs uppercase tracking-widest",
                activeSection === s.id 
                  ? "bg-blue-600 text-white shadow-xl shadow-blue-600/20 translate-x-2" 
                  : "text-slate-500 hover:bg-white/5 hover:text-slate-300"
              )}
            >
              <s.icon className="w-4 h-4" />
              {s.label}
            </button>
          ))}
        </nav>

        <div className="mt-auto p-6 bg-white/5 rounded-3xl border border-white/10">
           <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-2">Security Notice</p>
           <p className="text-[10px] text-slate-400 leading-relaxed font-medium uppercase">
             All institutional data is encrypted and managed via secure protocols.
           </p>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        <div className="flex-1 p-12 overflow-y-auto">
          <div className="mb-10 flex justify-between items-start">
            <div>
              <h3 className="text-3xl font-black text-slate-900 tracking-tighter uppercase leading-none mb-2">
                {isNew ? 'New Institution' : 'Update Details'}
              </h3>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Configure academic portal identity & logistics</p>
            </div>
            <button 
              onClick={onCancel}
              className="p-3 bg-slate-100 hover:bg-red-50 hover:text-red-500 rounded-2xl transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form id="school-form" onSubmit={handleSubmit} className="space-y-8">
            <AnimatePresence mode="wait">
              {activeSection === 'identity' && (
                <motion.div
                  key="identity"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <div className="grid grid-cols-1 gap-6">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Institutional Name</Label>
                      <div className="relative group">
                         <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-blue-500 transition-colors" />
                         <Input 
                            placeholder="e.g. Royal Academy of Science" 
                            value={formData.name}
                            onChange={e => setFormData({...formData, name: e.target.value})}
                            required
                            className="h-14 pl-12 rounded-2xl border-2 border-slate-100 focus:border-blue-500 transition-all font-bold"
                         />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Motto / Slogan</Label>
                      <div className="relative group">
                         <Quote className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-blue-500 transition-colors" />
                         <Input 
                            placeholder="e.g. Excellence is our heritage" 
                            value={formData.motto}
                            onChange={e => setFormData({...formData, motto: e.target.value})}
                            required
                            className="h-14 pl-12 rounded-2xl border-2 border-slate-100 focus:border-blue-500 transition-all font-bold"
                         />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Head of Institution</Label>
                      <div className="relative group">
                         <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-blue-500 transition-colors" />
                         <Input 
                            placeholder="Dr. Samantha Reed" 
                            value={formData.headteacher}
                            onChange={e => setFormData({...formData, headteacher: e.target.value})}
                            required
                            className="h-14 pl-12 rounded-2xl border-2 border-slate-100 focus:border-blue-500 transition-all font-bold"
                         />
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeSection === 'contact' && (
                <motion.div
                  key="contact"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Official Email</Label>
                      <div className="relative group">
                         <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-blue-500 transition-colors" />
                         <Input 
                            type="email"
                            placeholder="admin@school.com" 
                            value={formData.email}
                            onChange={e => setFormData({...formData, email: e.target.value})}
                            required
                            className="h-14 pl-12 rounded-2xl border-2 border-slate-100 focus:border-blue-500 transition-all font-bold"
                         />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Contact Number</Label>
                      <div className="relative group">
                         <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-blue-500 transition-colors" />
                         <Input 
                            placeholder="+1 234 ..." 
                            value={formData.contact}
                            onChange={e => setFormData({...formData, contact: e.target.value})}
                            required
                            className="h-14 pl-12 rounded-2xl border-2 border-slate-100 focus:border-blue-500 transition-all font-bold"
                         />
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Physical Location</Label>
                    <div className="relative group">
                       <MapPin className="absolute left-4 top-6 w-4 h-4 text-slate-300 group-focus-within:text-blue-500 transition-colors" />
                       <Textarea 
                          placeholder="123 Academic Way, City, Country" 
                          value={formData.address}
                          onChange={e => setFormData({...formData, address: e.target.value})}
                          required
                          className="min-h-[140px] pl-12 pt-5 rounded-[2rem] border-2 border-slate-100 focus:border-blue-500 transition-all font-bold"
                       />
                    </div>
                  </div>
                </motion.div>
              )}

              {activeSection === 'branding' && (
                <motion.div
                  key="branding"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-8"
                >
                  <div className="flex flex-col items-center justify-center p-12 bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-200">
                    <div className="w-32 h-32 bg-white rounded-[2.5rem] p-6 shadow-2xl border border-blue-50 flex items-center justify-center overflow-hidden mb-8">
                      <img src={formData.logo} alt="Logo Preview" className="max-w-full max-h-full object-contain" />
                    </div>
                    
                    <div className="flex gap-4 w-full max-w-sm">
                      <Button type="button" variant="outline" className="flex-1 h-14 rounded-2xl font-black uppercase text-[10px] tracking-widest gap-2 bg-white">
                        <Upload className="w-4 h-4" /> Upload
                      </Button>
                      <Button type="button" className="flex-1 h-14 rounded-2xl font-black uppercase text-[10px] tracking-widest gap-2 bg-slate-900 shadow-xl">
                        <Camera className="w-4 h-4" /> Camera
                      </Button>
                    </div>
                  </div>

                  <div className="p-8 bg-blue-600 rounded-[2.5rem] text-white shadow-2xl shadow-blue-500/30 flex items-center gap-6">
                    <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center">
                       <Sparkles className="w-8 h-8 text-white" />
                    </div>
                    <div className="flex-1">
                       <p className="text-xs font-black uppercase tracking-widest mb-1">Final Review</p>
                       <p className="text-[10px] opacity-80 font-bold leading-relaxed uppercase">
                         Ensure all identity details are correct. Institutional codes are immutable once generated.
                       </p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        </div>

        {/* Footer */}
        <div className="h-28 bg-slate-50/50 border-t border-slate-100 px-12 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {sections.map((s, i) => (
              <div 
                key={s.id} 
                className={cn(
                  "h-1.5 rounded-full transition-all duration-500",
                  activeSection === s.id ? "w-8 bg-blue-600" : "w-2 bg-slate-200"
                )}
              />
            ))}
          </div>

          <div className="flex gap-4">
            {activeSection !== 'identity' && (
              <Button 
                type="button"
                variant="ghost"
                onClick={() => {
                  const currentIndex = sections.findIndex(s => s.id === activeSection);
                  setActiveSection(sections[currentIndex - 1].id as any);
                }}
                className="h-14 px-8 rounded-2xl font-black uppercase text-[10px] tracking-widest text-slate-500"
              >
                Back
              </Button>
            )}

            <Button 
              form="school-form"
              type="submit"
              onClick={(e) => {
                const currentIndex = sections.findIndex(s => s.id === activeSection);
                if (currentIndex < sections.length - 1) {
                  e.preventDefault();
                  setActiveSection(sections[currentIndex + 1].id as any);
                }
              }}
              className="h-14 px-10 rounded-2xl bg-blue-600 hover:bg-blue-700 font-black uppercase text-[10px] tracking-widest shadow-xl shadow-blue-500/20 gap-3"
            >
              {activeSection === 'branding' ? (
                <>{isNew ? 'Register Institution' : 'Save Changes'} <Check className="w-4 h-4" /></>
              ) : (
                <>Next Step <ArrowRight className="w-4 h-4" /></>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};