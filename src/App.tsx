import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { Role, School, Student, Teacher, Class, Subject, Score } from './types';
import { LoginPage, SchoolCodeEntry } from './pages/Auth';
import { DashboardLayout } from './components/Layout';
import { StudentManagement, TeacherManagement, ClassManagement, SchoolManagement } from './pages/Management';
import { ScoreManagement, ReportsPage } from './pages/Academic';
import { SettingsPage, BulkPdfPage, ClearDataPage } from './pages/Utility';
import { AuditLogs } from './pages/AuditLogs';
import { FinanceModule } from './pages/Finance/FinanceModule';
import { Card, CardContent } from './components/ui/card';
import { Toaster } from './components/ui/sonner';
import { GraduationCap, Users, UserSquare2, TrendingUp, AlertCircle, Calendar, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { MOCK_SCHOOLS, MOCK_STUDENTS, MOCK_TEACHERS, MOCK_CLASSES, MOCK_SUBJECTS, MOCK_SCORES } from './mock-data';
import { fetchSchoolsFromDb, saveSchoolToDb } from './integrations/supabase';
import { toast } from 'sonner';

const DashboardOverview: React.FC<{ 
  school: School; 
  role: Role;
  students: Student[];
  teachers: Teacher[];
  classes: Class[];
}> = ({ school, students, teachers, classes }) => {
  const schoolStudents = students.filter(s => s.schoolId === school.id);
  const schoolTeachers = teachers.filter(t => t.schoolId === school.id);
  const schoolClasses = classes.filter(c => c.schoolId === school.id);

  const stats = [
    { label: 'Total Students', value: schoolStudents.length.toString(), icon: Users, lightColor: 'bg-blue-50 text-blue-600' },
    { label: 'Active Teachers', value: schoolTeachers.length.toString(), icon: UserSquare2, lightColor: 'bg-indigo-50 text-indigo-600' },
    { label: 'Classes', value: schoolClasses.length.toString(), icon: GraduationCap, lightColor: 'bg-violet-50 text-violet-600' },
  ];

  return (
    <div className="space-y-12">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="glass-card border-none hover:shadow-3xl transition-all duration-500 rounded-[3rem] overflow-hidden group relative">
              <CardContent className="p-10 relative z-10">
                <div className="flex items-center justify-between mb-8">
                  <div className={`p-5 rounded-2xl ${stat.lightColor} shadow-inner bg-white/50 border border-white/50`}>
                    <stat.icon className="w-10 h-10 animate-float" />
                  </div>
                </div>
                <div className="space-y-2">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">{stat.label}</p>
                  <p className="text-6xl font-black text-slate-900 tracking-tighter">{stat.value}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

const AppRoutes: React.FC = () => {
  const [role, setRole] = useState<Role | null>(() => {
    const saved = localStorage.getItem('userRole');
    return saved ? (saved as Role) : null;
  });

  const [schools, setSchools] = useState<School[]>(() => {
    const saved = localStorage.getItem('schools_data');
    return saved ? JSON.parse(saved) : MOCK_SCHOOLS;
  });

  const [students, setStudents] = useState<Student[]>(() => {
    const saved = localStorage.getItem('students_data');
    return saved ? JSON.parse(saved) : MOCK_STUDENTS;
  });

  const [teachers, setTeachers] = useState<Teacher[]>(() => {
    const saved = localStorage.getItem('teachers_data');
    return saved ? JSON.parse(saved) : MOCK_TEACHERS;
  });

  const [classes, setClasses] = useState<Class[]>(() => {
    const saved = localStorage.getItem('classes_data');
    return saved ? JSON.parse(saved) : MOCK_CLASSES;
  });

  const [subjects, setSubjects] = useState<Subject[]>(() => {
    const saved = localStorage.getItem('subjects_data');
    return saved ? JSON.parse(saved) : MOCK_SUBJECTS;
  });

  const [scores, setScores] = useState<Score[]>(() => {
    const saved = localStorage.getItem('scores_data');
    return saved ? JSON.parse(saved) : MOCK_SCORES;
  });

  const [selectedSchool, setSelectedSchool] = useState<School | null>(() => {
    const saved = localStorage.getItem('selectedSchool');
    return saved ? JSON.parse(saved) : null;
  });
  
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (role) localStorage.setItem('userRole', role);
    else localStorage.removeItem('userRole');
  }, [role]);

  useEffect(() => {
    if (selectedSchool) localStorage.setItem('selectedSchool', JSON.stringify(selectedSchool));
    else localStorage.removeItem('selectedSchool');
  }, [selectedSchool]);

  useEffect(() => {
    localStorage.setItem('schools_data', JSON.stringify(schools));
    localStorage.setItem('students_data', JSON.stringify(students));
    localStorage.setItem('teachers_data', JSON.stringify(teachers));
    localStorage.setItem('classes_data', JSON.stringify(classes));
    localStorage.setItem('subjects_data', JSON.stringify(subjects));
    localStorage.setItem('scores_data', JSON.stringify(scores));
  }, [schools, students, teachers, classes, subjects, scores]);

  // Pull every registered school from Supabase on load so a shared link resolves
  // the same school on any device. Merge by school code (case-insensitive) so DB
  // rows win over stale localStorage copies without creating duplicates.
  useEffect(() => {
    let active = true;
    fetchSchoolsFromDb()
      .then(dbSchools => {
        if (!active || dbSchools.length === 0) return;
        setSchools(prev => {
          const byCode = new Map<string, School>();
          prev.forEach(s => byCode.set(s.code.toLowerCase(), s));
          dbSchools.forEach(s => byCode.set(s.code.toLowerCase(), s));
          return Array.from(byCode.values());
        });
      })
      .catch(() => { /* offline / no data yet: keep local schools */ });
    return () => { active = false; };
  }, []);

  const handleLogin = (newRole: Role, school?: School) => {
    setRole(newRole);
    if (school) {
      setSelectedSchool(school);
      navigate('/dashboard');
    } else {
      navigate('/enter-school-code');
    }
  };

  const handleSchoolSelect = (school: School) => {
    setSelectedSchool(school);
    navigate('/dashboard');
  };

  const handleLogout = () => {
    setRole(null);
    setSelectedSchool(null);
    localStorage.removeItem('userRole');
    localStorage.removeItem('selectedSchool');
    navigate('/login');
  };

  const handleAddSchool = (newSchool: School) => {
    setSchools(prev => {
      if (prev.some(s => s.code.toLowerCase() === newSchool.code.toLowerCase())) return prev;
      return [...prev, newSchool];
    });
    saveSchoolToDb(newSchool).then(({ error }) => {
      if (error) toast.error(`Saved on this device, but could not sync: ${error.message}`);
    });
  };

  const activeTab = location.pathname.split('/')[1] || 'dashboard';

  if (!role && location.pathname !== '/login') return <Navigate to="/login" replace />;
  if (role && !selectedSchool && !['/enter-school-code', '/login'].includes(location.pathname)) return <Navigate to="/enter-school-code" replace />;

  return (
    <Routes>
      <Route path="/login" element={<LoginPage onLogin={handleLogin} onSchoolSelect={handleSchoolSelect} schools={schools} teachers={teachers} />} />
      <Route 
        path="/enter-school-code" 
        element={
          <SchoolCodeEntry 
            onLogin={handleLogin} 
            onSchoolSelect={handleSchoolSelect} 
            onLogout={handleLogout}
            userRole={role!} 
            schools={schools}
            onAddSchool={handleAddSchool}
          />
        } 
      />
      
      <Route path="/:tab/*" element={
        <DashboardLayout
          role={role!}
          school={selectedSchool!}
          activeTab={activeTab}
          setActiveTab={(tab) => navigate(`/${tab}`)}
          onLogout={handleLogout}
          onBack={
            location.pathname !== '/dashboard' 
              ? () => navigate(-1) 
              : (role === 'SUPER_ADMIN' ? () => {
                  setSelectedSchool(null);
                  navigate('/enter-school-code');
                } : undefined)
          }
        >
          <TabContent 
            tab={activeTab} 
            school={selectedSchool!} 
            role={role!} 
            students={students}
            setStudents={setStudents}
            teachers={teachers}
            setTeachers={setTeachers}
            classes={classes}
            setClasses={setClasses}
            subjects={subjects}
            setSubjects={setSubjects}
            scores={scores}
            setScores={setScores}
            schools={schools}
            setSchools={setSchools}
          />
        </DashboardLayout>
      } />

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};

const TabContent: React.FC<{
  tab: string; 
  school: School; 
  role: Role;
  students: Student[];
  setStudents: React.Dispatch<React.SetStateAction<Student[]>>;
  teachers: Teacher[];
  setTeachers: React.Dispatch<React.SetStateAction<Teacher[]>>;
  classes: Class[];
  setClasses: React.Dispatch<React.SetStateAction<Class[]>>;
  subjects: Subject[];
  setSubjects: React.Dispatch<React.SetStateAction<Subject[]>>;
  scores: Score[];
  setScores: React.Dispatch<React.SetStateAction<Score[]>>;
  schools: School[];
  setSchools: React.Dispatch<React.SetStateAction<School[]>>;
}> = ({ 
  tab, school, role, 
  students, setStudents, 
  teachers, setTeachers,
  classes, setClasses,
  subjects, setSubjects,
  scores, setScores,
  schools, setSchools
}) => {
  switch (tab) {
    case 'dashboard':
      return <DashboardOverview school={school} role={role} students={students} teachers={teachers} classes={classes} />;
    case 'students':
      return <StudentManagement school={school} role={role} students={students} setStudents={setStudents} classes={classes} />;
    case 'teachers':
      return <TeacherManagement school={school} role={role} teachers={teachers} setTeachers={setTeachers} subjects={subjects} classes={classes} />;
    case 'classes':
      return <ClassManagement school={school} role={role} classes={classes} setClasses={setClasses} subjects={subjects} setSubjects={setSubjects} />;
    case 'scores':
      return <ScoreManagement school={school} role={role} students={students} subjects={subjects} classes={classes} scores={scores} setScores={setScores} />;
    case 'reports':
      return <ReportsPage school={school} students={students} classes={classes} subjects={subjects} scores={scores} />;
    case 'finance':
      return <FinanceModule school={school} role={role} classes={classes} />;
    case 'settings':
      return <SettingsPage school={school} />;
    case 'bulk-pdf':
      return <BulkPdfPage school={school} classes={classes} students={students} subjects={subjects} scores={scores} />;
    case 'audit-logs':
      return <AuditLogs />;
    case 'clear-data':
      return <ClearDataPage school={school} />;
    case 'schools':
      return <SchoolManagement schools={schools} setSchools={setSchools} role={role} />;
    default:
      return <DashboardOverview school={school} role={role} students={students} teachers={teachers} classes={classes} />;
  }
};

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
      <Toaster position="top-center" />
    </BrowserRouter>
  );
}