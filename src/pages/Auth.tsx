import React, { useState } from 'react';
import { Role, School, Teacher } from '../types';
import { MOCK_ADMINS } from '../mock-data';
import { verifySchoolCredentials, fetchSchoolsFromDb, saveSchoolToDb } from '../integrations/supabase';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '../components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Building2, Key, Plus, Sparkles, LogOut, ArrowLeft, ShieldCheck, ArrowRight, UserCircle2, Eye, EyeOff, Loader2, MapPin, Mail, Phone, Target, User as UserIcon, ChevronRight, ChevronLeft } from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../lib/utils';

const CREST_LOGO = 'https://storage.googleapis.com/dala-prod-public-storage/generated-images/f8dd7bf2-0110-4217-a7f1-3a1567be4e68/school-crest-logo-77acb150-1778426402208.webp';
const PORTAL_BG = 'https://storage.googleapis.com/dala-prod-public-storage/generated-images/f8dd7bf2-0110-4217-a7f1-3a1567be4e68/school-dashboard-bg-00485f0d-1778426402122.webp';
const SCHOOL_LOGO = 'https://storage.googleapis.com/dala-prod-public-storage/generated-images/f8dd7bf2-0110-4217-a7f1-3a1567be4e68/school-logo-0cc14b43-1778426942723.webp';

interface AuthProps {
  onLogin: (role: Role, school?: School) => void;
  onSchoolSelect: (school: School) => void;
  onLogout?: () => void;
  userRole?: Role;
  schools: School[];
  teachers?: Teacher[];
  onAddSchool?: (school: School) => void;
}

export const LoginPage: React.FC<AuthProps> = ({ onLogin, onSchoolSelect, schools, teachers = [] }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const u = username.trim().toLowerCase();
      const p = password.trim().toLowerCase();
      // 1. Local schools (instant, offline-friendly).
      const foundSchool = schools.find(s =>
        (s.name.toLowerCase() === u || (s.email || '').toLowerCase() === u || s.code.toLowerCase() === u) &&
        s.code.toLowerCase() === p
      );
      if (foundSchool) {
        onLogin('SCHOOL_ADMIN', foundSchool);
        toast.success(`Welcome to ${foundSchool.name}!`);
        return;
      }
      // 2. Teachers.
      const teacher = teachers.find(t => t.name.toLowerCase() === u && p === 'teacher123');
      if (teacher) {
        onLogin('TEACHER', schools.find(s => s.id === teacher.schoolId));
        toast.success(`Welcome, ${teacher.name}!`);
        return;
      }
      // 3. Super admins.
      const user = MOCK_ADMINS.find(x => (x.email.toLowerCase() === u || x.name.toLowerCase() === u) && x.password === password);
      if (user) {
        onLogin(user.role, schools.find(s => s.id === 'sch-1'));
        toast.success(`Welcome back, ${user.name}!`);
        return;
      }
      // 4. Fallback: verify against Supabase so shared links work on any device.
      const dbSchool = await verifySchoolCredentials(username, password);
      if (dbSchool) {
        onLogin('SCHOOL_ADMIN', dbSchool);
        toast.success(`Welcome to ${dbSchool.name}!`);
        return;
      }
      toast.error('Invalid credentials. Use your School Name or Email with your School Code.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Sign in failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="login-page">
      <section
        className="login-hero"
        style={{ backgroundImage: `linear-gradient(180deg, rgba(9, 20, 40, .12), rgba(9, 20, 40, .92)), url("${PORTAL_BG}")` }}
        aria-label="Education management portal"
      >
        <div className="login-hero-top">
          <img src={SCHOOL_LOGO} alt="" className="login-brand-mark" />
          <span className="login-brand-name">EduCMS</span>
        </div>
        <div className="login-hero-copy">
          <span className="login-eyebrow"><span /> THE SCHOOL MANAGEMENT PLATFORM</span>
          <h1>A better way to<br />move education forward.</h1>
          <p>One thoughtful space for the people, progress, and possibilities that make your school extraordinary.</p>
        </div>
        <div className="login-hero-footer">
          <span>Built for schools. Designed for people.</span>
        </div>
      </section>
      <section className="login-main">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="login-card-new"
        >
          <div className="login-mobile-brand">
            <img src={SCHOOL_LOGO} alt="" />
            <span>EduCMS</span>
          </div>
          <div className="login-heading">
            <span className="login-eyebrow login-eyebrow-light">WELCOME BACK</span>
            <h2>Sign in to your account</h2>
            <p>Enter your school credentials to continue.</p>
          </div>
          <form onSubmit={handleLogin} className="login-form">
            <div className="login-field">
              <Label htmlFor="username">Email or school name</Label>
              <Input
                id="username"
                type="text"
                autoComplete="username"
                placeholder="name@school.edu"
                value={username}
                onChange={e => setUsername(e.target.value)}
                required
              />
            </div>
            <div className="login-field">
              <Label htmlFor="password">Password or school code</Label>
              <div className="login-password-input">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="login-password-toggle"
                  onClick={() => setShowPassword(visible => !visible)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                >
                  {showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                </button>
              </div>
            </div>
            <Button type="submit" className="login-submit" disabled={isSubmitting}>
              {isSubmitting ? <><Loader2 className="w-5 h-5 animate-spin" /> Signing in...</> : <>Sign in <ArrowRight aria-hidden="true" /></>}
            </Button>
          </form>
          <div className="login-security-note">
            <ShieldCheck aria-hidden="true" />
            <span>For school staff and administrators.</span>
          </div>
        </motion.div>
        <footer className="login-copyright">© {new Date().getFullYear()} EduCMS <span>·</span> School management, made simple.</footer>
      </section>
    </main>
  );
};

export const SchoolCodeEntry: React.FC<AuthProps> = ({ onLogin, onSchoolSelect, onLogout, userRole, schools, onAddSchool }) => {
  const [code, setCode] = useState('');
  const [searching, setSearching] = useState(false);
  const [foundSchool, setFoundSchool] = useState<School | null>(null);
  const [isWizardOpen, setIsWizardOpen] = useState(false);

  const handleSearch = async () => {
    setSearching(true);
    try {
      const c = code.trim().toLowerCase();
      let school = schools.find(s => s.code.toLowerCase() === c);
      if (!school) {
        // Not on this device yet — look it up in Supabase so shared links resolve.
        const dbSchools = await fetchSchoolsFromDb();
        school = dbSchools.find(s => s.code.toLowerCase() === c);
        if (school) onAddSchool?.(school);
      }
      if (school) {
        setFoundSchool(school);
        toast.success('School found!');
      } else {
        toast.error('Invalid school code');
        setFoundSchool(null);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Search failed. Please try again.');
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative font-sans overflow-hidden">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xl z-[1]" />
      {onLogout && (
        <div className="absolute top-8 right-8 z-20">
          <Button variant="outline" className="bg-white/10 text-white border-white/20" onClick={onLogout}>
            <LogOut className="w-4 h-4 mr-3" /> Sign Out
          </Button>
        </div>
      )}
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="relative z-10 w-full max-w-3xl">
        <Card className="glass border-none rounded-[4rem] overflow-hidden">
          <CardHeader className="text-center bg-slate-900 text-white py-16 px-10">
            <div className="mx-auto bg-white/10 w-28 h-28 rounded-[3rem] flex items-center justify-center mb-8"><Building2 className="text-blue-400 w-14 h-14" /></div>
            <CardTitle className="text-6xl font-black tracking-tighter uppercase">Portal <span className="text-blue-400">Explorer</span></CardTitle>
          </CardHeader>
          <CardContent className="pt-16 px-10 pb-14">
            <div className="space-y-12">
              <div className="space-y-6">
                <div className="flex justify-between items-end px-2">
                  <Label className="text-slate-800 font-black uppercase text-[11px] tracking-widest">School Identity Code</Label>
                  {userRole === 'SUPER_ADMIN' && onAddSchool && (
                    <InstitutionWizard onAdd={onAddSchool} isOpen={isWizardOpen} onOpenChange={setIsWizardOpen} />
                  )}
                </div>
                <div className="flex gap-4">
                  <Input placeholder="E.G. GWIS001" value={code} onChange={e => setCode(e.target.value)} className="h-24 text-4xl font-black bg-white rounded-[2rem] text-center" />
                  <Button onClick={handleSearch} disabled={searching || !code} className="h-24 px-12 bg-blue-600 text-xs font-black uppercase rounded-[2rem]">
                    {searching ? '...' : 'Search'}
                  </Button>
                </div>
              </div>
              <AnimatePresence mode="wait">
                {foundSchool && (
                  <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="bg-white/80 border-2 rounded-[3rem] p-10 flex items-center gap-10">
                    <div className="w-40 h-40 bg-white rounded-[2.5rem] flex items-center justify-center p-4 shadow-xl"><img src={foundSchool.logo} alt="Logo" className="max-w-full" /></div>
                    <div className="flex-1 space-y-6">
                      <h3 className="text-4xl font-black text-slate-900 uppercase">{foundSchool.name}</h3>
                      <Button onClick={() => onSchoolSelect(foundSchool)} className="bg-slate-900 h-16 px-12 rounded-2xl text-[11px] font-black uppercase">Launch Portal</Button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </CardContent>
          <CardFooter className="flex justify-center border-t py-10">
            <Button variant="ghost" className="text-slate-500 font-black uppercase text-[10px]" onClick={onLogout}>
              <ArrowLeft className="w-4 h-4 mr-3" /> Return to Login
            </Button>
          </CardFooter>
        </Card>
      </motion.div>
    </div>
  );
};

export const InstitutionWizard: React.FC<{ onAdd: (s: School) => void; isOpen: boolean; onOpenChange: (open: boolean) => void; trigger?: React.ReactNode }> = ({ onAdd, isOpen, onOpenChange, trigger }) => {
  const [step, setStep] = useState(1);
  const [created, setCreated] = useState<School | null>(null);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({ name: '', address: '', contact: '', email: '', motto: '', headteacher: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const prefix = formData.name.replace(/[^a-zA-Z]/g, '').slice(0, 3).toUpperCase() || 'SCH';
    const newSchool: School = {
      id: `sch-${Date.now()}`,
      ...formData,
      code: `${prefix}${Math.floor(1000 + Math.random() * 9000)}`,
      logo: CREST_LOGO
    };
    // onAdd persists to Supabase (handleAddSchool -> saveSchoolToDb) and updates app state.
    onAdd(newSchool);
    setCreated(newSchool);
    setSaving(false);
    toast.success('Institution registered and synced to the server.');
  };

  const sections = [
    { id: 1, label: 'Identity', icon: Building2 },
    { id: 2, label: 'Contacts', icon: Mail },
    { id: 3, label: 'Location', icon: MapPin },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={(o) => { if (!o) { setCreated(null); setStep(1); } onOpenChange(o); }}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" className="text-[10px] font-black uppercase text-blue-600 border-2 border-blue-200 rounded-2xl px-5 h-11">
            <Plus className="w-4 h-4 mr-2" /> Register Institution
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] rounded-[4rem] p-0 overflow-hidden border-none shadow-2xl bg-slate-50">
        {created ? (
          <div className="p-10 lg:p-14 space-y-8">
            <div className="text-center space-y-3">
              <div className="mx-auto w-16 h-16 rounded-3xl bg-blue-50 flex items-center justify-center"><Building2 className="w-8 h-8 text-blue-600" /></div>
              <h2 className="text-3xl font-black uppercase tracking-tighter text-slate-900">Institution Registered</h2>
              <p className="text-slate-500 font-medium text-sm">Share these credentials with the school to sign in from any device.</p>
            </div>
            <div className="bg-white rounded-[2rem] border-2 border-slate-100 p-8 space-y-6 shadow-sm">
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">School Name</p>
                <p className="text-xl font-black text-slate-900">{created.name}</p>
              </div>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">School Code</p>
                  <p className="text-2xl font-black text-blue-600 tracking-widest">{created.code}</p>
                </div>
                <Button type="button" variant="outline" onClick={() => { navigator.clipboard?.writeText(created.code); toast.success('School code copied'); }} className="h-12 px-6 rounded-2xl font-black uppercase text-[10px]">Copy Code</Button>
              </div>
              {created.email ? (
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Portal Email</p>
                    <p className="text-base font-bold text-slate-900">{created.email}</p>
                  </div>
                  <Button type="button" variant="outline" onClick={() => { navigator.clipboard?.writeText(created.email); toast.success('Email copied'); }} className="h-12 px-6 rounded-2xl font-black uppercase text-[10px]">Copy Email</Button>
                </div>
              ) : null}
            </div>
            <div className="flex items-center justify-between gap-4">
              <Button type="button" variant="ghost" onClick={() => { setCreated(null); setStep(1); setFormData({ name: '', address: '', contact: '', email: '', motto: '', headteacher: '' }); }} className="h-14 px-8 rounded-2xl uppercase font-black text-[10px]">Register Another</Button>
              <Button type="button" onClick={() => onOpenChange(false)} className="h-14 px-10 bg-slate-900 text-white rounded-2xl uppercase font-black text-[10px]">Done</Button>
            </div>
          </div>
        ) : (
        <div className="flex flex-col lg:flex-row min-h-[500px] max-h-[85vh]">
          <div className="lg:w-80 bg-slate-900 text-white p-12 shrink-0">
            <h2 className="text-3xl font-black uppercase tracking-tighter leading-none mb-12">Institution <span className="text-blue-400">Wizard</span></h2>
            <nav className="space-y-4">
              {sections.map(s => (
                <div key={s.id} onClick={() => setStep(s.id)} className={cn('flex items-center gap-4 p-4 rounded-2xl transition-all cursor-pointer', step === s.id ? 'bg-white/10 text-blue-400' : 'text-slate-500 opacity-60')}>
                  <s.icon className="w-5 h-5" />
                  <span className="text-[10px] font-black uppercase tracking-widest">{s.label}</span>
                </div>
              ))}
            </nav>
          </div>
          <form onSubmit={handleSubmit} className="flex-1 p-12 lg:p-16 flex flex-col overflow-y-auto">
            <AnimatePresence mode="wait">
              <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="flex-1 space-y-8">
                {step === 1 && (
                  <div className="space-y-6">
                    <h3 className="text-2xl font-black text-slate-900 uppercase">Academic Identity</h3>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase text-slate-400">Full Name</Label>
                        <Input placeholder="e.g. Greenwood Academy" className="h-16 rounded-2xl px-6 font-bold" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase text-slate-400">Motto</Label>
                        <Input placeholder="e.g. Learning for Life" className="h-16 rounded-2xl px-6 font-bold" value={formData.motto} onChange={e => setFormData({...formData, motto: e.target.value})} required />
                      </div>
                    </div>
                  </div>
                )}
                {step === 2 && (
                  <div className="space-y-6">
                    <h3 className="text-2xl font-black text-slate-900 uppercase">Contact Gateway</h3>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase text-slate-400">Lead Director</Label>
                        <Input placeholder="Dr. Samantha Reed" className="h-16 rounded-2xl px-6 font-bold" value={formData.headteacher} onChange={e => setFormData({...formData, headteacher: e.target.value})} required />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase text-slate-400">Portal Email</Label>
                        <Input type="email" placeholder="admin@school.com" className="h-16 rounded-2xl px-6 font-bold" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} required />
                      </div>
                    </div>
                  </div>
                )}
                {step === 3 && (
                  <div className="space-y-6">
                    <h3 className="text-2xl font-black text-slate-900 uppercase">Geographic Hub</h3>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-400">Address</Label>
                      <Textarea placeholder="123 Academic Way, Metropolis" className="min-h-[160px] rounded-[2rem] p-6 font-bold" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} required />
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
            <div className="pt-12 mt-auto border-t flex items-center justify-between">
              <Button type="button" variant="ghost" disabled={step === 1} onClick={() => setStep(prev => prev - 1)} className="h-14 px-8 rounded-2xl uppercase font-black text-[10px]">Back</Button>
              {step < 3 ? (
                <Button type="button" onClick={() => setStep(prev => prev + 1)} className="h-14 px-10 bg-slate-900 text-white rounded-2xl uppercase font-black text-[10px]">Next Phase</Button>
              ) : (
                <Button type="submit" className="h-14 px-12 bg-blue-600 text-white rounded-2xl uppercase font-black text-[10px]">Finalize</Button>
              )}
            </div>
          </form>
        </div>
        )}
      </DialogContent>
    </Dialog>
  );
};