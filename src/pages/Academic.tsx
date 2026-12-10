import React, { useState, useEffect, useMemo, useRef } from 'react';
import { School, Student, Score, Subject, Role, Class } from '../types';
import { calculateGrade } from '../mock-data';
import { calculateAggregate } from '../lib/utils';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { ReportCard } from '../components/ReportCard';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { ChevronLeft, Printer, FileDown, Search, Filter, User, Calculator, Loader2 } from 'lucide-react';
import { Badge } from '../components/ui/badge';
import { Label } from '../components/ui/label';
import { toast } from 'sonner';
import { useLocation } from 'react-router-dom';
import { generatePDF, sanitizeFilename } from '../lib/pdf-utils';

export const ScoreManagement: React.FC<{
  school: School; 
  role: Role;
  students: Student[];
  subjects: Subject[];
  classes: Class[];
  scores: Score[];
  setScores: React.Dispatch<React.SetStateAction<Score[]>>;
}> = ({ school, role, students: allStudents, subjects: allSubjects, classes: allClasses, scores: allScores, setScores }) => {
  const location = useLocation();
  const schoolClasses = allClasses.filter(c => c.schoolId === school.id);
  
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');

  // Handle navigation from Management page
  useEffect(() => {
    if (location.state?.classId) {
      setSelectedClass(location.state.classId);
    } else if (schoolClasses.length > 0 && !selectedClass) {
      setSelectedClass(schoolClasses[0].id);
    }
  }, [location.state, schoolClasses]);

  const classSubjects = useMemo(() => 
    allSubjects.filter(s => s.classId === selectedClass),
    [allSubjects, selectedClass]
  );

  useEffect(() => {
    if (location.state?.subjectId) {
      setSelectedSubject(location.state.subjectId);
    } else if (classSubjects.length > 0 && !selectedSubject) {
      setSelectedSubject(classSubjects[0].id);
    }
  }, [location.state, classSubjects]);

  const students = allStudents.filter(s => s.classId === selectedClass);
  const subject = allSubjects.find(s => s.id === selectedSubject);

  // Calculate Positions
  const rankings = useMemo(() => {
    const studentTotals = students.map(s => {
      const score = allScores.find(sc => sc.studentId === s.id && sc.subjectId === selectedSubject) || {
        test1: 0, groupWork: 0, test2: 0, project: 0, examScore: 0
      };
      const classTotal = (score.test1 || 0) + (score.groupWork || 0) + (score.test2 || 0) + (score.project || 0);
      const a = classTotal * 0.5;
      const b = (score.examScore || 0) * 0.5;
      return { id: s.id, total: a + b };
    });

    studentTotals.sort((a, b) => b.total - a.total);

    const ranks: Record<string, number> = {};
    let currentRank = 1;
    for (let i = 0; i < studentTotals.length; i++) {
      if (i > 0 && studentTotals[i].total < studentTotals[i - 1].total) {
        currentRank = i + 1;
      }
      ranks[studentTotals[i].id] = currentRank;
    }
    return ranks;
  }, [students, allScores, selectedSubject]);

  const handleScoreChange = (studentId: string, subjectId: string, field: keyof Score, value: string) => {
    let numValue = parseInt(value) || 0;
    
    // Validation based on prompt constraints
    if (field === 'test1' && numValue > 30) numValue = 30;
    if (field === 'groupWork' && numValue > 20) numValue = 20;
    if (field === 'test2' && numValue > 30) numValue = 30;
    if (field === 'project' && numValue > 20) numValue = 20;
    if (field === 'examScore' && numValue > 100) numValue = 100;
    if (numValue < 0) numValue = 0;

    setScores(prev => {
      const existingIndex = prev.findIndex(s => s.studentId === studentId && s.subjectId === subjectId);
      if (existingIndex > -1) {
        const newScores = [...prev];
        newScores[existingIndex] = { ...newScores[existingIndex], [field]: numValue };
        return newScores;
      } else {
        return [...prev, {
          studentId,
          subjectId,
          test1: 0,
          groupWork: 0,
          test2: 0,
          project: 0,
          examScore: 0,
          [field]: numValue
        } as Score];
      }
    });
  };

  const getOrdinal = (n: number) => {
    const s = ["th", "st", "nd", "rd"];
    const v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center no-print">
        <div className="flex flex-wrap gap-4">
          <div className="w-48">
            <Label className="text-[10px] uppercase font-bold text-slate-500 mb-1 block">Select Class</Label>
            <Select value={selectedClass} onValueChange={(val) => { setSelectedClass(val); setSelectedSubject(''); }}>
              <SelectTrigger>
                <SelectValue placeholder="Select Class" />
              </SelectTrigger>
              <SelectContent>
                {schoolClasses.map(c => (
                  <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="w-48">
            <Label className="text-[10px] uppercase font-bold text-slate-500 mb-1 block">Select Subject</Label>
            <Select value={selectedSubject} onValueChange={setSelectedSubject}>
              <SelectTrigger>
                <SelectValue placeholder="Select Subject" />
              </SelectTrigger>
              <SelectContent>
                {classSubjects.map(s => (
                  <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="flex gap-2 self-end">
           <Button variant="outline" onClick={() => window.print()}>
            <Printer className="w-4 h-4 mr-2" /> Print Sheet
          </Button>
          <Button className="bg-blue-600 text-white shadow-lg shadow-blue-200" onClick={() => toast.success('Scores saved successfully')}>
            Save Changes
          </Button>
        </div>
      </div>

      <Card className="overflow-hidden shadow-md border-slate-200">
        <div className="bg-slate-900 p-4 text-white flex justify-between items-center">
          <div>
            <h3 className="font-bold flex items-center gap-2">
              <Badge variant="secondary" className="bg-blue-600 text-white border-none">{allClasses.find(c => c.id === selectedClass)?.name || 'Select Class'}</Badge>
              <span>{subject?.name || 'Select Subject'} - Detailed Assessment</span>
            </h3>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 text-xs border-r border-slate-700 pr-4">
              <Calculator className="w-3 h-3 text-blue-400" />
              <span className="opacity-70">Auto-Calculating System</span>
            </div>
            <span className="text-xs font-mono opacity-70">TERM 1 ACADEMIC YEAR 2024</span>
          </div>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50">
              <TableRow className="text-[10px] uppercase font-bold text-slate-600">
                <TableHead className="w-12 text-center border-r">S/N</TableHead>
                <TableHead className="min-w-[150px] border-r">Student Name</TableHead>
                <TableHead className="text-center border-r bg-blue-50/30">Cass T1 (30)</TableHead>
                <TableHead className="text-center border-r bg-blue-50/30">GW (20)</TableHead>
                <TableHead className="text-center border-r bg-blue-50/30">Test 2 (30)</TableHead>
                <TableHead className="text-center border-r bg-blue-50/30">Proj. (20)</TableHead>
                <TableHead className="text-center border-r bg-blue-600 text-white font-black">Class (100)</TableHead>
                <TableHead className="text-center border-r bg-blue-50/50">50% (A)</TableHead>
                <TableHead className="text-center border-r bg-indigo-50/30">Exam (100)</TableHead>
                <TableHead className="text-center border-r bg-indigo-50/50">50% (B)</TableHead>
                <TableHead className="text-center border-r bg-slate-900 text-white font-black">Total (100)</TableHead>
                <TableHead className="text-center border-r bg-slate-100">Pos.</TableHead>
                <TableHead className="text-center border-r">Grade</TableHead>
                <TableHead className="min-w-[120px]">Remark</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {students.length > 0 ? students.map((student, idx) => {
                const score = allScores.find(s => s.studentId === student.id && s.subjectId === selectedSubject) || {
                  test1: 0, groupWork: 0, test2: 0, project: 0, examScore: 0
                };
                const classTotal = (score.test1 || 0) + (score.groupWork || 0) + (score.test2 || 0) + (score.project || 0);
                const a = classTotal * 0.5;
                const b = (score.examScore || 0) * 0.5;
                const total = a + b;
                const { grade, remark } = calculateGrade(total);
                const position = rankings[student.id];

                return (
                  <TableRow key={student.id} className="hover:bg-slate-50 transition-colors h-12">
                    <TableCell className="text-center border-r font-medium text-slate-500">{idx + 1}</TableCell>
                    <TableCell className="border-r">
                      <span className="font-bold text-xs text-slate-900 uppercase">{student.name}</span>
                    </TableCell>
                    <TableCell className="p-0 border-r w-16">
                      <Input 
                        type="number" 
                        value={score.test1 || ''} 
                        placeholder="0" 
                        onChange={(e) => handleScoreChange(student.id, selectedSubject, 'test1', e.target.value)}
                        className="h-12 border-none text-center rounded-none focus-visible:ring-1 focus-visible:ring-blue-500 text-xs font-bold"
                      />
                    </TableCell>
                    <TableCell className="p-0 border-r w-16">
                      <Input 
                        type="number"
                        value={score.groupWork || ''} 
                        placeholder="0"
                        onChange={(e) => handleScoreChange(student.id, selectedSubject, 'groupWork', e.target.value)}
                        className="h-12 border-none text-center rounded-none focus-visible:ring-1 focus-visible:ring-blue-500 text-xs font-bold"
                      />
                    </TableCell>
                    <TableCell className="p-0 border-r w-16">
                      <Input 
                        type="number"
                        value={score.test2 || ''} 
                        placeholder="0"
                        onChange={(e) => handleScoreChange(student.id, selectedSubject, 'test2', e.target.value)}
                        className="h-12 border-none text-center rounded-none focus-visible:ring-1 focus-visible:ring-blue-500 text-xs font-bold"
                      />
                    </TableCell>
                    <TableCell className="p-0 border-r w-16">
                      <Input 
                        type="number"
                        value={score.project || ''} 
                        placeholder="0"
                        onChange={(e) => handleScoreChange(student.id, selectedSubject, 'project', e.target.value)}
                        className="h-12 border-none text-center rounded-none focus-visible:ring-1 focus-visible:ring-blue-500 text-xs font-bold"
                      />
                    </TableCell>
                    <TableCell className="text-center border-r font-bold bg-blue-600/10 text-blue-700 text-xs">{classTotal}</TableCell>
                    <TableCell className="text-center border-r text-xs font-bold text-slate-600">{a.toFixed(1)}</TableCell>
                    <TableCell className="p-0 border-r w-20">
                      <Input 
                        type="number"
                        value={score.examScore || ''} 
                        placeholder="0"
                        onChange={(e) => handleScoreChange(student.id, selectedSubject, 'examScore', e.target.value)}
                        className="h-12 border-none text-center rounded-none font-black bg-indigo-50/10 focus-visible:ring-1 focus-visible:ring-indigo-500 text-xs"
                      />
                    </TableCell>
                    <TableCell className="text-center border-r text-xs font-bold text-slate-600">{b.toFixed(1)}</TableCell>
                    <TableCell className="text-center border-r font-black bg-slate-900 text-white text-sm">{total.toFixed(0)}</TableCell>
                    <TableCell className="text-center border-r text-[10px] font-black text-blue-600 bg-slate-50">
                      {position ? getOrdinal(position) : '-'}
                    </TableCell>
                    <TableCell className="text-center border-r">
                      <Badge 
                        variant={grade === '9' ? 'destructive' : 'outline'} 
                        className={`h-6 px-1 min-w-[32px] justify-center font-bold ${
                          grade === '1' || grade === '2' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 
                          grade === '3' || grade === '4' ? 'bg-blue-50 text-blue-700 border-blue-200' : ''
                        }`}
                      >
                        {grade}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-[10px] font-bold text-slate-500 whitespace-nowrap uppercase">{remark}</TableCell>
                  </TableRow>
                );
              }) : (
                <TableRow>
                  <TableCell colSpan={14} className="text-center py-12 text-slate-500">No students found for this class</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </Card>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 no-print">
        <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl flex items-start gap-3">
          <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white shrink-0">
            <Calculator className="w-4 h-4" />
          </div>
          <div>
            <p className="text-sm font-bold text-blue-900">Calculation Formula</p>
            <p className="text-[11px] text-blue-700 leading-relaxed mt-1">
              Class Total (100) = Test 1 (30) + GW (20) + Test 2 (30) + Project (20)<br/>
              Overall Score = (Class Total × 0.5) + (Exam Score × 0.5)
            </p>
          </div>
        </div>
        <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl flex items-start gap-3">
          <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-white shrink-0">
            <Filter className="w-4 h-4" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900">Grading Policy</p>
            <p className="text-[10px] text-slate-600 leading-relaxed mt-1 font-mono uppercase">
              1: 90-100 | 2: 80-89 | 3: 70-79 | 4: 60-69 | 5: 50-59 | 6: 40-49 | 7: 30-39 | 8: 20-29 | 9: 0-19
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export const ReportsPage: React.FC<{
  school: School; 
  students: Student[];
  classes: Class[];
  subjects: Subject[];
  scores: Score[];
}> = ({ school, students: allStudents, classes: allClasses, subjects, scores }) => {
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [search, setSearch] = useState('');
  const [downloading, setDownloading] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  const filteredStudents = allStudents.filter(s => 
    s.schoolId === school.id && 
    s.name.toLowerCase().includes(search.toLowerCase())
  );

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadDigital = async () => {
    if (!selectedStudent || !reportRef.current) {
      if (!selectedStudent) toast.error('No student selected');
      if (!reportRef.current) toast.error('Report content not ready');
      return;
    }
    
    setDownloading(true);
    const toastId = toast.loading('Generating digital report...');
    
    try {
      await new Promise(resolve => setTimeout(resolve, 500));

      await generatePDF(reportRef.current, {
        fileName: `Report_Card_${sanitizeFilename(selectedStudent.name)}_${new Date().getFullYear()}.pdf`,
        scale: 2
      });

      toast.success('Report downloaded successfully', { id: toastId });
    } catch (error) {
      console.error('Download failed:', error);
      toast.error('Failed to generate PDF. Please try again.', { id: toastId });
    } finally {
      setDownloading(false);
    }
  };

  if (selectedStudent) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center no-print bg-white p-4 rounded-xl shadow-sm border border-slate-100">
          <Button variant="ghost" onClick={() => setSelectedStudent(null)} className="hover:bg-slate-50">
            <ChevronLeft className="w-4 h-4 mr-2" /> Back to Student List
          </Button>
          <div className="flex gap-3">
            <Button variant="outline" onClick={handlePrint} disabled={downloading} className="border-slate-200">
              <Printer className="w-4 h-4 mr-2 text-slate-500" /> Print Physical PDF
            </Button>
            <Button 
              className="bg-blue-600 text-white shadow-lg shadow-blue-200" 
              onClick={handleDownloadDigital}
              disabled={downloading}
            >
              {downloading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Building Digital Copy...
                </>
              ) : (
                <>
                  <FileDown className="w-4 h-4 mr-2" /> Download Digital Copy
                </>
              )}
            </Button>
          </div>
        </div>
        <div className="flex justify-center bg-slate-100/50 p-8 rounded-2xl border-2 border-dashed border-slate-200">
          <ReportCard 
            ref={reportRef}
            school={school} 
            student={selectedStudent} 
            term="First Term 2024" 
            subjects={subjects}
            scores={scores}
            classes={allClasses}
            allStudents={allStudents}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h3 className="text-2xl font-black text-slate-900">Academic Reports</h3>
          <p className="text-sm text-slate-500 font-medium">Select a student to generate their terminal assessment</p>
        </div>
        <div className="flex gap-2 w-full md:w-auto">
           <div className="relative flex-1 md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input 
              placeholder="Search by name or student ID..." 
              className="pl-10 h-11 bg-white border-slate-200 shadow-sm focus:ring-2 focus:ring-blue-100"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button variant="outline" className="h-11 border-slate-200"><Filter className="w-4 h-4 mr-2 text-slate-400" /> Filters</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredStudents.length > 0 ? filteredStudents.map(student => (
          <Card key={student.id} className="hover:shadow-xl transition-all duration-300 group overflow-hidden border-slate-100">
            <div className="h-1.5 bg-blue-600 w-0 group-hover:w-full transition-all duration-500" />
            <CardContent className="pt-6">
              <div className="flex gap-4 items-center mb-6">
                <div className="w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center border border-slate-100 text-blue-600 shadow-inner group-hover:bg-blue-50 transition-colors">
                   {student.picture ? (
                    <img src={student.picture} alt="" className="w-full h-full object-cover rounded-2xl" />
                  ) : (
                    <User className="w-8 h-8" />
                  )}
                </div>
                <div>
                  <h4 className="font-bold text-lg text-slate-900 group-hover:text-blue-600 transition-colors">{student.name}</h4>
                  <p className="text-xs font-mono text-slate-400 uppercase tracking-wider">{student.studentId}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 mb-6">
                <div className="text-[10px] uppercase font-bold text-slate-400 border border-slate-100 p-2.5 rounded-xl bg-slate-50/50">
                  <p className="mb-1">Class</p>
                  <p className="text-slate-900">{allClasses.find(c => c.id === student.classId)?.name || 'N/A'}</p>
                </div>
                <div className="text-[10px] uppercase font-bold text-slate-400 border border-slate-100 p-2.5 rounded-xl bg-slate-50/50">
                  <p className="mb-1">Aggregate</p>
                  <p className="text-blue-600">{calculateAggregate(student.id, subjects, scores)}</p>
                </div>
              </div>
              <Button 
                className="w-full bg-slate-900 hover:bg-blue-600 text-white h-11 transition-all rounded-xl"
                onClick={() => setSelectedStudent(student)}
              >
                View Detailed Report
              </Button>
            </CardContent>
          </Card>
        )) : (
          <div className="col-span-full py-20 text-center">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-slate-200" />
            </div>
            <p className="text-slate-500 font-medium">No students match your search criteria</p>
            <Button variant="link" onClick={() => setSearch('')}>Clear search filters</Button>
          </div>
        )}
      </div>
    </div>
  );
};
