import React, { forwardRef } from 'react';
import { School, Student, Score, Subject, Class } from '../types';
import { calculateGrade } from '../mock-data';
import { calculateAggregate } from '../lib/utils';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { User, AlertCircle, Medal } from 'lucide-react';

interface ReportCardProps {
  school: School;
  student: Student;
  term: string;
  subjects: Subject[];
  scores: Score[];
  classes: Class[];
  allStudents: Student[];
}

export const ReportCard = forwardRef<HTMLDivElement, ReportCardProps>(({ 
  school, 
  student, 
  term, 
  subjects, 
  scores, 
  classes, 
  allStudents 
}, ref) => {
  const classSubjects = subjects.filter(sub => sub.classId === student.classId);
  const classStudents = allStudents.filter(s => s.classId === student.classId);
  const currentClass = classes.find(c => c.id === student.classId);
  const className = currentClass?.name || 'N/A';

  const getOrdinal = (n: number) => {
    const s = ["th", "st", "nd", "rd"];
    const v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  };

  // Calculate student performance for each subject
  const reportData = classSubjects.map(subject => {
    const studentScore = scores.find(s => s.studentId === student.id && s.subjectId === subject.id) || {
      test1: 0, groupWork: 0, test2: 0, project: 0, examScore: 0
    };
    
    const classTotal = (studentScore.test1 || 0) + (studentScore.groupWork || 0) + (studentScore.test2 || 0) + (studentScore.project || 0);
    const fiftyClass = classTotal * 0.5;
    const fiftyExam = (studentScore.examScore || 0) * 0.5;
    const total = fiftyClass + fiftyExam;
    const { grade, remark } = calculateGrade(total);

    // Subject Ranking logic
    const allSubjectTotals = classStudents.map(s => {
      const sc = scores.find(score => score.studentId === s.id && score.subjectId === subject.id) || {
        test1: 0, groupWork: 0, test2: 0, project: 0, examScore: 0
      };
      const ct = (sc.test1 || 0) + (sc.groupWork || 0) + (sc.test2 || 0) + (sc.project || 0);
      return (ct * 0.5) + ((sc.examScore || 0) * 0.5);
    }).sort((a, b) => b - a);
    
    const position = allSubjectTotals.indexOf(total) + 1;

    return {
      name: subject.name,
      fiftyClass,
      fiftyExam,
      total,
      grade,
      remark,
      position
    };
  });

  // Overall Class Performance Summary
  const overallRankings = classStudents.map(s => {
    const agg = calculateAggregate(s.id, subjects, scores);
    const rawTotal = classSubjects.reduce((acc, sub) => {
      const sc = scores.find(score => score.studentId === s.id && score.subjectId === sub.id) || {
        test1: 0, groupWork: 0, test2: 0, project: 0, examScore: 0
      };
      const ct = (sc.test1 || 0) + (sc.groupWork || 0) + (sc.test2 || 0) + (sc.project || 0);
      return acc + (ct * 0.5) + ((sc.examScore || 0) * 0.5);
    }, 0);
    return { id: s.id, aggregate: agg, total: rawTotal };
  }).sort((a, b) => a.aggregate - b.aggregate || b.total - a.total);

  const overallTotal = reportData.reduce((acc, curr) => acc + curr.total, 0);
  const average = overallTotal / (reportData.length || 1);
  const classPosition = overallRankings.findIndex(r => r.id === student.id) + 1;
  const aggregate = calculateAggregate(student.id, subjects, scores);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          @page {
            size: A4;
            margin: 0;
          }
          body {
            background: white !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          .printable-area {
            box-shadow: none !important;
            border: none !important;
            margin: 0 !important;
            padding: 10mm !important;
            width: 210mm !important;
            height: 297mm !important;
            background: white !important;
          }
        }
      `}} />
      <div 
        ref={ref}
        id="report-card-content"
        className="printable-area flex flex-col mx-auto bg-white p-10 md:p-12 border border-slate-200 relative"
        style={{ 
          width: '210mm', 
          minHeight: '297mm', 
          backgroundColor: '#ffffff', 
          boxSizing: 'border-box', 
          overflow: 'hidden'
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b-4 border-slate-900 pb-6 mb-6">
          <div className="flex items-center gap-5">
            <div className="w-24 h-24 bg-slate-50 rounded-lg flex items-center justify-center p-2 border border-slate-100 shadow-inner">
              <img src={school.logo} alt="School Crest" className="w-full h-full object-contain" crossOrigin="anonymous" />
            </div>
            <div className="max-w-md">
              <h1 className="text-3xl font-black text-slate-900 uppercase leading-none mb-1">{school.name}</h1>
              <p className="text-xs font-bold italic text-blue-600 mb-2 tracking-wide">{school.motto}</p>
              <p className="text-[10px] text-slate-500 leading-tight font-medium">{school.address}</p>
              <div className="flex items-center gap-3 mt-1">
                <p className="text-[10px] text-slate-700 font-bold uppercase bg-slate-100 px-2 py-0.5 rounded">{school.email}</p>
                <p className="text-[10px] text-slate-700 font-bold">{school.contact}</p>
              </div>
            </div>
          </div>
          
          <div className="flex flex-col items-end gap-3">
            <div className="w-28 h-32 border-2 border-slate-900 bg-slate-50 flex items-center justify-center overflow-hidden rounded shadow-sm relative">
              {student.picture ? (
                <img src={student.picture} alt={student.name} className="w-full h-full object-cover" crossOrigin="anonymous" />
              ) : (
                <User className="w-12 h-12 text-slate-200" />
              )}
              <div className="absolute bottom-0 right-0 bg-slate-900 text-white text-[8px] font-bold px-1.5 py-0.5">STUDENT ID</div>
            </div>
            <div className="text-right">
              <h2 className="text-xl font-black text-slate-900 border-b-2 border-slate-900 inline-block px-1">TERM REPORT</h2>
              <p className="text-xs font-black text-blue-600 uppercase mt-1">{term}</p>
            </div>
          </div>
        </div>

        {/* Student Info */}
        <div className="grid grid-cols-2 gap-x-12 gap-y-3 mb-6 bg-slate-50 p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="space-y-2">
            <div className="flex items-baseline gap-3">
              <span className="text-[10px] font-black uppercase text-slate-400 w-24 shrink-0">FULL NAME:</span>
              <span className="text-sm font-black uppercase border-b border-slate-300 flex-1 pb-0.5 text-slate-900">{student.name}</span>
            </div>
            <div className="flex items-baseline gap-3">
              <span className="text-[10px] font-black uppercase text-slate-400 w-24 shrink-0">STUDENT ID:</span>
              <span className="text-sm font-bold border-b border-slate-300 flex-1 pb-0.5 text-slate-700 font-mono">{student.studentId}</span>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex items-baseline gap-3">
              <span className="text-[10px] font-black uppercase text-slate-400 w-24 shrink-0">CLASS / LEVEL:</span>
              <span className="text-sm font-bold border-b border-slate-300 flex-1 pb-0.5 text-slate-800">{className}</span>
            </div>
            <div className="flex items-baseline gap-3">
              <span className="text-[10px] font-black uppercase text-slate-400 w-24 shrink-0">CLASS POP.:</span>
              <span className="text-sm font-bold border-b border-slate-300 flex-1 pb-0.5 text-slate-800">{classStudents.length} Students</span>
            </div>
          </div>
        </div>

        {/* Performance Table */}
        <div className="flex-1 overflow-hidden">
          <div className="border-2 border-slate-900 rounded-lg overflow-hidden shadow-sm">
            <Table className="border-collapse">
              <TableHeader className="bg-slate-900">
                <TableRow className="hover:bg-slate-900 border-none h-12">
                  <TableHead className="text-white font-black text-[10px] uppercase border-r border-slate-700">SUBJECTS</TableHead>
                  <TableHead className="text-white font-black text-[9px] uppercase border-r border-slate-700 text-center leading-tight w-32">CLASS SCORE (50%)</TableHead>
                  <TableHead className="text-white font-black text-[9px] uppercase border-r border-slate-700 text-center leading-tight w-32">EXAM SCORE (50%)</TableHead>
                  <TableHead className="text-white font-black text-[9px] uppercase border-r border-slate-700 text-center leading-tight bg-blue-700 w-24">TOTAL (100)</TableHead>
                  <TableHead className="text-white font-black text-[10px] uppercase border-r border-slate-700 text-center w-20">POS.</TableHead>
                  <TableHead className="text-white font-black text-[10px] uppercase border-r border-slate-700 text-center w-20">GRADE</TableHead>
                  <TableHead className="text-white font-black text-[10px] uppercase text-left pl-3">REMARKS</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reportData.length > 0 ? reportData.map((row, i) => (
                  <TableRow key={i} className="h-12 hover:bg-slate-50 transition-colors border-b border-slate-300">
                    <TableCell className="font-bold text-[11px] uppercase border-r border-slate-300 py-3 pl-4">{row.name}</TableCell>
                    <TableCell className="text-center text-[11px] border-r border-slate-300 font-bold bg-slate-50">{row.fiftyClass.toFixed(1)}</TableCell>
                    <TableCell className="text-center text-[11px] border-r border-slate-300 font-bold bg-slate-50">{row.fiftyExam.toFixed(1)}</TableCell>
                    <TableCell className="text-center text-sm border-r border-slate-300 font-black bg-blue-50 text-blue-700">{row.total.toFixed(0)}</TableCell>
                    <TableCell className="text-center text-[11px] border-r border-slate-300 font-black text-slate-500">{getOrdinal(row.position)}</TableCell>
                    <TableCell className="text-center text-[13px] border-r border-slate-300 font-black text-blue-900 bg-blue-50/20">{row.grade}</TableCell>
                    <TableCell className="text-[10px] font-bold italic text-slate-600 pl-3 uppercase">{row.remark}</TableCell>
                  </TableRow>
                )) : (
                  <TableRow>
                    <TableCell colSpan={7} className="h-40 text-center py-12 text-slate-400 bg-slate-50/50">
                      <div className="flex flex-col items-center gap-2">
                        <AlertCircle className="w-10 h-10 text-slate-200" />
                        <p className="font-bold uppercase tracking-widest text-[10px]">No Assessment Data Found</p>
                        <p className="text-[9px] uppercase font-bold text-slate-300">Please verify scores for this academic term</p>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Footer / Summary Area */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="border-2 border-slate-900 p-4 rounded-xl relative overflow-hidden bg-slate-50">
            <Medal className="absolute -top-3 -right-3 w-8 h-8 text-amber-500 fill-amber-100" />
            <h3 className="text-[10px] font-black uppercase mb-3 border-b-2 border-slate-900 pb-1">ACADEMIC PERFORMANCE</h3>
            <div className="space-y-2">
              <div className="flex justify-between text-[11px]"><span className="font-bold text-slate-500 uppercase">Aggregate:</span> <span className="font-black text-sm">{aggregate}</span></div>
              <div className="flex justify-between text-[11px]"><span className="font-bold text-slate-500 uppercase">Average:</span> <span className="font-black text-sm text-blue-700">{average.toFixed(1)}%</span></div>
              <div className="flex justify-between text-[11px]"><span className="font-bold text-slate-500 uppercase">Class Position:</span> <span className="font-black text-sm px-2 bg-slate-900 text-white rounded">{getOrdinal(classPosition)}</span></div>
            </div>
          </div>
          <div className="border-2 border-slate-200 p-4 rounded-xl">
            <h3 className="text-[10px] font-black uppercase mb-3 border-b-2 border-slate-200 pb-1">BEHAVIORAL REPORT</h3>
            <div className="space-y-2 text-slate-700">
              <div className="flex justify-between text-[11px]"><span className="font-bold uppercase">Attendance:</span> <span className="font-bold">{student.attendance || '45/50'}</span></div>
              <div className="flex justify-between text-[11px]"><span className="font-bold uppercase">Conduct:</span> <span className="font-bold uppercase">{student.conduct || 'EXCELLENT'}</span></div>
              <div className="flex justify-between text-[11px]"><span className="font-bold uppercase">Interest:</span> <span className="font-bold uppercase text-blue-600">{student.interest || 'HIGH'}</span></div>
            </div>
          </div>
          <div className="border-2 border-blue-800 p-4 rounded-xl bg-blue-900 text-white">
            <h3 className="text-[10px] font-black uppercase mb-3 border-b-2 border-blue-700 pb-1">PROMOTION STATUS</h3>
            <div className="flex flex-col h-full">
              <p className="text-[9px] font-bold uppercase mb-1 opacity-70">Recommendation:</p>
              <p className="text-xl font-black uppercase italic tracking-tighter">{average >= 40 ? 'PROMOTED' : 'RETAINED'}</p>
              <p className="text-[9px] font-medium opacity-60 mt-auto">Class in view: {average >= 40 ? 'Next Grade' : className}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-12 mb-8 mt-8">
          <div className="space-y-8">
            <div className="border-b border-slate-300 pb-1">
              <p className="text-[10px] font-black uppercase text-slate-400 mb-1">Class Teacher's Remark:</p>
              <p className="text-[11px] font-bold italic uppercase text-slate-800 min-h-[3em]">
                {reportData.length > 0 
                  ? (average >= 90 ? 'Exceptional performance. A model student for the entire class.' : average >= 75 ? 'Outstanding performance. Maintain this momentum.' : average >= 60 ? 'A good performance with room for improvement.' : 'Needs more focus on core subjects to reach full potential.')
                  : 'N/A - Data Pending Assessment'
                }
              </p>
            </div>
            <div className="flex justify-between items-end pt-4">
              <div className="w-32 border-t-2 border-slate-900 pt-1 text-center text-[9px] font-black uppercase">Teacher's Signature</div>
              <div className="text-[11px] font-bold text-slate-500">Date: {new Date().toLocaleDateString()}</div>
            </div>
          </div>
          <div className="space-y-8">
            <div className="border-b border-slate-300 pb-1">
              <p className="text-[10px] font-black uppercase text-slate-400 mb-1">Headteacher's Remark:</p>
              <p className="text-[11px] font-bold italic uppercase text-slate-800 min-h-[3em]">
                {reportData.length > 0 
                  ? (average >= 75 ? 'Highly commendable results. Keep striving for excellence.' : 'Satisfactory. Approved for progression.')
                  : 'Pending Final Review'
                }
              </p>
            </div>
            <div className="flex justify-between items-end pt-4">
              <div className="w-40 border-t-2 border-slate-900 pt-1 text-center text-[9px] font-black uppercase">Head Signature & Stamp</div>
              <div className="text-[11px] font-bold text-slate-500">Date: {new Date().toLocaleDateString()}</div>
            </div>
          </div>
        </div>

        <div className="mt-auto pt-6 text-center border-t border-slate-100">
          <p className="text-[8px] font-black uppercase text-slate-300 tracking-[0.2em]">Digital Document ID: GIS-RPT-{student.id.slice(-6)}-{new Date().getFullYear()}</p>
        </div>
      </div>
    </>
  );
});

ReportCard.displayName = 'ReportCard';
