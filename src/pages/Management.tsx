import React, { useState, useRef } from 'react';
import { School, Student, Teacher, Class, Subject, Role } from '../types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { Plus, Search, Edit2, Trash2, X, BookOpen, PenTool, Camera, Upload, User, Building2, MapPin, ShieldCheck } from 'lucide-react';
import { Badge } from '../components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '../components/ui/dialog';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { CameraCapture } from '../components/CameraCapture';
import { motion } from 'framer-motion';
import { InstitutionWizard } from './Auth';

export const SchoolManagement: React.FC<{
  schools: School[];
  setSchools: React.Dispatch<React.SetStateAction<School[]>>;
  role: Role;
}> = ({ schools, setSchools, role }) => {
  const [search, setSearch] = useState('');
  const [isWizardOpen, setIsWizardOpen] = useState(false);

  const filteredSchools = schools.filter(s => s.name.toLowerCase().includes(search.toLowerCase()) || s.code.toLowerCase().includes(search.toLowerCase()));

  if (role !== 'SUPER_ADMIN') return <div className="p-20 text-center uppercase font-black text-slate-400">Access Restricted</div>;

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-center gap-6 bg-white/40 backdrop-blur-md p-8 rounded-[3rem] border shadow-xl">
        <div>
          <h3 className="text-3xl font-black text-slate-900 tracking-tighter uppercase">Institutions</h3>
          <p className="text-[10px] font-black text-blue-600 uppercase tracking-[0.3em]">Network Gateway</p>
        </div>
        <div className="flex gap-4">
          <Input placeholder="Search ID or Name..." className="h-14 w-72 rounded-2xl" value={search} onChange={e => setSearch(e.target.value)} />
          <InstitutionWizard onAdd={s => setSchools(p => [...p, s])} isOpen={isWizardOpen} onOpenChange={setIsWizardOpen} trigger={
            <Button className="h-14 px-8 bg-blue-600 text-white rounded-2xl font-black uppercase"><Plus className="w-5 h-5 mr-3" /> Add Institution</Button>
          } />
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
        {filteredSchools.map((school, i) => (
          <motion.div key={school.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Card className="glass-card border-none rounded-[3rem] overflow-hidden p-10 h-full flex flex-col">
              <div className="flex justify-between items-start mb-8">
                <div className="w-20 h-20 bg-white shadow-xl rounded-2xl flex items-center justify-center p-3"><img src={school.logo} alt="Logo" className="max-w-full" /></div>
                <Badge className="bg-slate-900 text-white uppercase">{school.code}</Badge>
              </div>
              <div className="space-y-6 flex-1">
                <h4 className="text-2xl font-black text-slate-900 uppercase leading-none">{school.name}</h4>
                <p className="text-xs text-slate-500 font-bold italic">"{school.motto}"</p>
                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-xs font-bold text-slate-600"><User className="w-4 h-4 text-blue-600" /> {school.headteacher}</div>
                  <div className="flex items-center gap-3 text-xs font-bold text-slate-600"><MapPin className="w-4 h-4 text-indigo-600" /> {school.address}</div>
                </div>
              </div>
              <div className="pt-8 mt-8 border-t flex gap-4">
                <Button variant="outline" className="flex-1 rounded-2xl uppercase font-black text-[10px]">Settings</Button>
                <Button variant="ghost" size="icon" className="text-red-400" onClick={() => setSchools(p => p.filter(s => s.id !== school.id))}><Trash2 className="w-5 h-5" /></Button>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export const StudentManagement: React.FC<{
  school: School; 
  role: Role;
  students: Student[]; 
  setStudents: React.Dispatch<React.SetStateAction<Student[]>>;
  classes: Class[];
}> = ({ school, role, students: allStudents, setStudents, classes: allClasses }) => {
  const [search, setSearch] = useState('');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [formData, setFormData] = useState({ name: '', classId: '', studentId: '', picture: '' });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const schoolStudents = allStudents.filter(s => s.schoolId === school.id);
  const filteredStudents = schoolStudents.filter(s => s.name.toLowerCase().includes(search.toLowerCase()));
  const schoolClasses = allClasses.filter(c => c.schoolId === school.id);
  const canCreate = role === 'SUPER_ADMIN' || role === 'SCHOOL_ADMIN';

  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.classId || !formData.studentId) {
      toast.error('Please fill all fields');
      return;
    }
    const newStudent: Student = {
      id: `std-${Date.now()}`,
      schoolId: school.id,
      name: formData.name,
      classId: formData.classId,
      studentId: formData.studentId,
      picture: formData.picture,
      status: 'active',
      attendance: '0/0',
      conduct: 'Satisfactory',
      interest: 'N/A'
    };
    setStudents(prev => [...prev, newStudent]);
    setIsAddOpen(false);
    setFormData({ name: '', classId: '', studentId: '', picture: '' });
    toast.success('Student added successfully');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.size < 2 * 1024 * 1024) {
      const reader = new FileReader();
      reader.onloadend = () => setFormData(prev => ({ ...prev, picture: reader.result as string }));
      reader.readAsDataURL(file);
    } else if (file) toast.error('Image must be < 2MB');
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="relative w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input placeholder="Search students..." className="pl-10" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        {canCreate && (
          <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild><Button className="bg-blue-600"><Plus className="w-4 h-4 mr-2" /> Add Student</Button></DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader><DialogTitle>Add New Student</DialogTitle></DialogHeader>
              <form onSubmit={handleAddStudent} className="space-y-4 pt-4">
                <div className="flex flex-col items-center gap-4 py-4 border-b">
                  <div className="w-32 h-32 rounded-full border bg-slate-50 flex items-center justify-center overflow-hidden">
                    {formData.picture ? <img src={formData.picture} alt="Preview" className="w-full h-full object-cover" /> : <User className="w-12 h-12 text-slate-400" />}
                  </div>
                  <div className="flex gap-2 w-full max-w-[240px]">
                    <Button type="button" variant="outline" className="flex-1 h-9 text-xs" onClick={() => fileInputRef.current?.click()}>Upload</Button>
                    <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
                  </div>
                </div>
                <div className="space-y-2"><Label>Full Name</Label><Input placeholder="Name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} /></div>
                <div className="space-y-2"><Label>Student ID</Label><Input placeholder="ID" value={formData.studentId} onChange={e => setFormData({...formData, studentId: e.target.value})} /></div>
                <div className="space-y-2">
                  <Label>Class</Label>
                  <Select onValueChange={val => setFormData({...formData, classId: val})} value={formData.classId}>
                    <SelectTrigger><SelectValue placeholder="Select class" /></SelectTrigger>
                    <SelectContent>{schoolClasses.map(cls => <SelectItem key={cls.id} value={cls.id}>{cls.name}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <DialogFooter><Button type="submit" className="bg-blue-600">Add Student</Button></DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>
      <Card>
        <Table>
          <TableHeader><TableRow><TableHead>Photo</TableHead><TableHead>ID</TableHead><TableHead>Name</TableHead><TableHead>Class</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
          <TableBody>
            {filteredStudents.length > 0 ? filteredStudents.map(s => (
              <TableRow key={s.id}>
                <TableCell><div className="w-10 h-10 rounded-full bg-slate-100 overflow-hidden">{s.picture && <img src={s.picture} className="w-full h-full object-cover" />}</div></TableCell>
                <TableCell className="font-mono text-xs">{s.studentId}</TableCell>
                <TableCell className="font-bold">{s.name}</TableCell>
                <TableCell><Badge variant="outline">{allClasses.find(c => c.id === s.classId)?.name}</Badge></TableCell>
                <TableCell className="text-right"><Button variant="ghost" size="icon" onClick={() => setStudents(p => p.filter(st => st.id !== s.id))}><Trash2 className="w-4 h-4 text-red-400" /></Button></TableCell>
              </TableRow>
            )) : <TableRow><TableCell colSpan={5} className="text-center py-8">No students found</TableCell></TableRow>}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
};

export const TeacherManagement: React.FC<{
  school: School; 
  role: Role;
  teachers: Teacher[]; 
  setTeachers: React.Dispatch<React.SetStateAction<Teacher[]>>;
  subjects: Subject[];
  classes: Class[];
}> = ({ school, role, teachers: allTeachers, setTeachers, subjects: allSubjects, classes: allClasses }) => {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', selectedSubjects: [] as string[], selectedClasses: [] as string[] });

  const schoolTeachers = allTeachers.filter(t => t.schoolId === school.id);
  const schoolClasses = allClasses.filter(c => c.schoolId === school.id);
  const schoolSubjects = Array.from(new Set(allSubjects.filter(s => s.schoolId === school.id).map(s => s.name)));
  const canCreate = role === 'SUPER_ADMIN' || role === 'SCHOOL_ADMIN';

  const handleAddTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return toast.error('Enter teacher name');
    const newTeacher: Teacher = { id: `tea-${Date.now()}`, schoolId: school.id, name: formData.name, subjects: formData.selectedSubjects, classes: formData.selectedClasses };
    setTeachers(prev => [...prev, newTeacher]);
    setIsAddOpen(false);
    setFormData({ name: '', selectedSubjects: [], selectedClasses: [] });
    toast.success('Teacher added');
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-bold">Manage Teachers</h3>
        {canCreate && (
          <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild><Button className="bg-blue-600"><Plus className="w-4 h-4 mr-2" /> Add Teacher</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Add Teacher</DialogTitle></DialogHeader>
              <form onSubmit={handleAddTeacher} className="space-y-4 pt-4">
                <div className="space-y-2"><Label>Full Name</Label><Input value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} /></div>
                <DialogFooter><Button type="submit" className="bg-blue-600">Add Teacher</Button></DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {schoolTeachers.map(t => (
          <Card key={t.id} className="p-6 space-y-4 relative group">
            <h4 className="font-bold text-lg">{t.name}</h4>
            <Button variant="ghost" size="icon" className="absolute top-2 right-2 opacity-0 group-hover:opacity-100" onClick={() => setTeachers(p => p.filter(te => te.id !== t.id))}><X className="w-4 h-4" /></Button>
          </Card>
        ))}
      </div>
    </div>
  );
};

export const ClassesTab: React.FC<{
  school: School;
  role: 'SUPER_ADMIN' | 'SCHOOL_ADMIN' | 'TEACHER' | 'STUDENT';
  classes: Class[];
  setClasses: React.Dispatch<React.SetStateAction<Class[]>>;
  subjects: Subject[];
  setSubjects: React.Dispatch<React.SetStateAction<Subject[]>>;
}> = ({ school, role, classes: allClasses, setClasses, subjects: allSubjects, setSubjects }) => {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isSubjectModalOpen, setIsSubjectModalOpen] = useState(false);
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);
  const [className, setClassName] = useState('');
  const [newSubjectName, setNewSubjectName] = useState('');

  const schoolClasses = allClasses.filter(c => c.schoolId === school.id);
  const selectedClass = schoolClasses.find(c => c.id === selectedClassId);
  const classSubjects = allSubjects.filter(s => s.classId === selectedClassId);

  const canCreate = role === 'SUPER_ADMIN' || role === 'SCHOOL_ADMIN';

  const handleCreateClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!className) return;
    const newClass: Class = { id: `cls-${Date.now()}`, schoolId: school.id, name: className, studentsCount: 0 };
    setClasses(prev => [...prev, newClass]);
    setIsAddOpen(false);
    setClassName('');
    toast.success('Class created');
  };

  const handleAddSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubjectName || !selectedClassId) return;
    
    const newSubject: Subject = {
      id: `sub-${Date.now()}`,
      schoolId: school.id,
      name: newSubjectName,
      classId: selectedClassId
    };

    setSubjects(prev => [...prev, newSubject]);
    setNewSubjectName('');
    toast.success('Subject added');
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-bold">Academic Classes</h3>
        {canCreate && (
          <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild><Button className="bg-blue-600"><Plus className="w-4 h-4 mr-2" /> Create Class</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>New Class</DialogTitle></DialogHeader>
              <form onSubmit={handleCreateClass} className="space-y-4 pt-4">
                <Input placeholder="Class Name" value={className} onChange={e => setClassName(e.target.value)} />
                <DialogFooter><Button type="submit" className="bg-blue-600">Create Class</Button></DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {schoolClasses.map(c => (
          <motion.div
            key={c.id}
            whileHover={{ y: -5 }}
            transition={{ duration: 0.2 }}
          >
            <Card 
              className="p-6 cursor-pointer hover:shadow-xl transition-all duration-300 border-2 hover:border-blue-500/50 group relative overflow-hidden"
              onClick={() => {
                setSelectedClassId(c.id);
                setIsSubjectModalOpen(true);
              }}
            >
              <div className="absolute top-0 right-0 p-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <BookOpen className="w-5 h-5 text-blue-500" />
              </div>
              <h4 className="font-bold text-lg text-slate-900">{c.name}</h4>
              <p className="text-sm text-slate-500 font-medium">{c.studentsCount} Students</p>
              <div className="flex justify-between items-center mt-6 pt-4 border-t">
                <span className="text-[10px] font-black uppercase tracking-wider text-blue-600">Click to Manage Subjects</span>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="text-red-400 hover:text-red-600 hover:bg-red-50" 
                  onClick={(e) => {
                    e.stopPropagation();
                    setClasses(p => p.filter(cl => cl.id !== c.id));
                  }}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      <Dialog open={isSubjectModalOpen} onOpenChange={setIsSubjectModalOpen}>
        <DialogContent className="max-w-2xl rounded-[2rem]">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black uppercase tracking-tight">Subjects for {selectedClass?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-6 pt-6">
            <form onSubmit={handleAddSubject} className="flex gap-3">
              <Input 
                placeholder="Subject name (e.g. Mathematics)" 
                value={newSubjectName} 
                onChange={e => setNewSubjectName(e.target.value)} 
                className="h-12 rounded-xl"
              />
              <Button type="submit" className="h-12 px-6 bg-blue-600 rounded-xl font-bold uppercase text-xs tracking-widest">
                <Plus className="w-4 h-4 mr-2" /> Add
              </Button>
            </form>
            <div className="border rounded-2xl overflow-hidden bg-slate-50/50">
              <Table>
                <TableHeader><TableRow><TableHead className="font-black uppercase text-[10px] tracking-widest px-6">Subject Name</TableHead><TableHead className="text-right px-6 font-black uppercase text-[10px] tracking-widest">Actions</TableHead></TableRow></TableHeader>
                <TableBody>
                  {classSubjects.length > 0 ? classSubjects.map(sub => (
                    <TableRow key={sub.id} className="hover:bg-white transition-colors">
                      <TableCell className="font-bold text-slate-700 px-6">{sub.name}</TableCell>
                      <TableCell className="text-right px-6"><Button variant="ghost" size="icon" className="text-red-400 hover:text-red-600" onClick={() => setSubjects(p => p.filter(s => s.id !== sub.id))}><Trash2 className="w-4 h-4" /></Button></TableCell>
                    </TableRow>
                  )) : <TableRow><TableCell colSpan={2} className="text-center py-12 text-slate-400 font-bold italic uppercase text-xs tracking-widest">No subjects defined for this class</TableCell></TableRow>}
                </TableBody>
              </Table>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export { ClassesTab as ClassManagement };
