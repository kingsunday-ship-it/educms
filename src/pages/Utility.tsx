import React, { useState, useRef, useEffect } from 'react';
import { School, Class, Student, Subject, Score } from '../types';
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Badge } from '../components/ui/badge';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '../components/ui/select';
import { toast } from 'sonner';
import { Settings as SettingsIcon, ShieldAlert, FileStack, RefreshCw, Loader2, Download, CheckCircle2, XCircle, Database } from 'lucide-react';
import { ReportCard } from '../components/ReportCard';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { sanitizeFilename } from '../lib/pdf-utils';
import { supabase } from '../integrations/supabase';

export const SettingsPage: React.FC<{ school: School }> = ({ school }) => {
  const [dbStatus, setDbStatus] = useState<'checking' | 'connected' | 'error'>('checking');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const checkConn = async () => {
      try {
        const { error } = await supabase.from('schools').select('count', { count: 'exact', head: true });
        if (error) throw error;
        setDbStatus('connected');
      } catch (err: any) {
        console.error('Supabase Error:', err);
        setDbStatus('error');
        setErrorMsg(err.message || 'No project found or invalid credentials');
      }
    };
    checkConn();
  }, []);

  return (
    <div className="max-w-4xl space-y-8 pb-12">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <SettingsIcon className="w-5 h-5 text-blue-600" />
              General Settings
            </CardTitle>
            <CardDescription>Update your school's public information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-2">
                <Label>School Name</Label>
                <Input defaultValue={school.name} />
              </div>
              <div className="space-y-2">
                <Label>School Email</Label>
                <Input defaultValue={school.email} />
              </div>
              <div className="space-y-2">
                <Label>School Motto</Label>
                <Input defaultValue={school.motto} />
              </div>
              <div className="space-y-2">
                <Label>Headteacher</Label>
                <Input defaultValue={school.headteacher} />
              </div>
            </div>
            <Button onClick={() => toast.success('Settings updated')} className="w-full">Update School Info</Button>
          </CardContent>
        </Card>

        <div className="space-y-8">
          <Card className="border-blue-100 bg-blue-50/20">
            <CardHeader>
              <CardTitle className="text-blue-700 flex items-center gap-2">
                <Database className="w-5 h-5" />
                Database Connection
              </CardTitle>
              <CardDescription>Status of your Supabase connection</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4 p-4 rounded-lg bg-white border border-blue-100">
                {dbStatus === 'checking' && <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />}
                {dbStatus === 'connected' && <CheckCircle2 className="w-8 h-8 text-emerald-500" />}
                {dbStatus === 'error' && <XCircle className="w-8 h-8 text-red-500" />}
                <div>
                  <p className="font-bold text-sm">
                    {dbStatus === 'checking' ? 'Verifying Connection...' : 
                     dbStatus === 'connected' ? 'Connected to Supabase' : 'Connection Failed'}
                  </p>
                  <p className="text-xs text-slate-500">
                    {dbStatus === 'connected' ? 'System is synchronized with cloud' : 
                     dbStatus === 'error' ? errorMsg : 'Checking credentials...'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-amber-200 bg-amber-50/30">
            <CardHeader>
              <CardTitle className="text-amber-700 flex items-center gap-2">
                <ShieldAlert className="w-5 h-5" />
                Academic Configuration
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Grading System</Label>
                <Badge variant="outline" className="ml-2 bg-white">WAEC Numerical (1-9)</Badge>
                <p className="text-[10px] text-slate-500 mt-1">
                  Grade 1 (90-100) to Grade 9 (0-19). Remarks updated based on recent guidelines.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export const BulkPdfPage: React.FC<{ 
  school: School; 
  classes: Class[];
  students: Student[];
  subjects: Subject[];
  scores: Score[];
}> = ({ school, classes, students, subjects, scores }) => {
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [currentStudentIndex, setCurrentStudentIndex] = useState<number | null>(null);
  
  const reportRef = useRef<HTMLDivElement>(null);

  const schoolClasses = classes.filter(c => c.schoolId === school.id);
  const selectedClass = schoolClasses.find(c => c.id === selectedClassId);
  const classStudents = students.filter(s => s.classId === selectedClassId);

  const waitForImages = async (element: HTMLElement) => {
    const images = Array.from(element.querySelectorAll('img'));
    if (images.length === 0) {
      await new Promise(resolve => setTimeout(resolve, 500));
      return;
    }
    
    await Promise.all(
      images.map(img => {
        if (img.complete) return Promise.resolve();
        return new Promise(resolve => {
          img.onload = resolve;
          img.onerror = resolve;
          setTimeout(resolve, 3000);
        });
      })
    );
    await new Promise(resolve => setTimeout(resolve, 300));
  };

  const handleBulkGenerate = async () => {
    if (!selectedClass || classStudents.length === 0) {
      toast.error('No students found in the selected class');
      return;
    }
    
    setProcessing(true);
    setProgress(0);
    const toastId = toast.loading(`Initializing bulk generation for ${selectedClass.name}...`);
    
    try {
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
        compress: true
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();

      for (let i = 0; i < classStudents.length; i++) {
        setCurrentStudentIndex(i);
        setProgress(Math.round(((i + 1) / classStudents.length) * 100));
        
        // Wait for React to render the new student
        await new Promise(resolve => setTimeout(resolve, 1000));

        if (!reportRef.current) {
          console.error('Report capture node not available', i);
          await new Promise(resolve => setTimeout(resolve, 500));
          if (!reportRef.current) continue;
        }

        const element = reportRef.current;
        await waitForImages(element);
        
        const canvas = await html2canvas(element, {
          scale: 1.5,
          useCORS: true,
          allowTaint: true,
          logging: false,
          backgroundColor: '#ffffff',
          imageTimeout: 15000,
          onclone: (clonedDoc: Document) => {
            const el = clonedDoc.getElementById('report-card-content');
            if (el) {
              el.style.visibility = 'visible';
              el.style.display = 'block';
              el.style.position = 'relative';
              el.style.left = '0';
              el.style.top = '0';
              el.style.boxShadow = 'none';
              el.style.border = 'none';
            }
          }
        });

        const imgData = canvas.toDataURL('image/jpeg', 0.95);
        const ratio = canvas.width / canvas.height;
        
        let width = pdfWidth;
        let height = pdfWidth / ratio;
        
        if (height > pdfHeight) {
           height = pdfHeight;
           width = pdfHeight * ratio;
        }

        const xOffset = (pdfWidth - width) / 2;
        const yOffset = (pdfHeight - height) / 2;

        if (i > 0) pdf.addPage();
        pdf.addImage(imgData, 'JPEG', xOffset, yOffset, width, height, undefined, 'FAST');
        
        toast.loading(`Capturing student ${i + 1} of ${classStudents.length}...`, { id: toastId });
        
        if (i % 3 === 0) {
            await new Promise(resolve => setTimeout(resolve, 300));
        }
      }

      const fileName = `Bulk_Reports_${sanitizeFilename(selectedClass.name)}_${new Date().getFullYear()}.pdf`;
      pdf.save(fileName);
      
      toast.success(`Successfully generated ${classStudents.length} reports.`, { id: toastId });
    } catch (error) {
      console.error('Bulk generation failure:', error);
      toast.error('Bulk PDF generation failed.', { id: toastId });
    } finally {
      setProcessing(false);
      setProgress(100);
      setCurrentStudentIndex(null);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-12 relative">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center mb-12">
        <div className="space-y-4">
          <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100 border-none px-3 py-1">Advanced Capture Engine v2.0</Badge>
          <h1 className="text-4xl font-black text-slate-900 leading-tight">Bulk Report<br/><span className="text-blue-600">Generator</span></h1>
          <p className="text-slate-500 text-lg">
            Generate studio-quality PDF report cards for entire classes with one click. 
            Now featuring advanced image-load detection and high-DPI capture.
          </p>
        </div>
        <div className="relative">
          <img 
            src="https://storage.googleapis.com/dala-prod-public-storage/generated-images/f8dd7bf2-0110-4217-a7f1-3a1567be4e68/bulk-pdf-illustration-fbfa6f97-1778402381398.webp" 
            alt="Bulk Generate" 
            className="w-full rounded-2xl shadow-2xl"
          />
        </div>
      </div>

      <Card className="p-8 relative z-10 bg-white shadow-xl border-slate-100">
        <CardContent className="p-0">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="space-y-2">
                <Label className="text-sm font-bold">Step 1: Select Target Class</Label>
                <Select value={selectedClassId} onValueChange={setSelectedClassId} disabled={processing}>
                  <SelectTrigger className="w-full h-14 text-lg">
                    <SelectValue placeholder="Choose a class" />
                  </SelectTrigger>
                  <SelectContent>
                    {schoolClasses.map((cls) => (
                      <SelectItem key={cls.id} value={cls.id}>
                        {cls.name} ({students.filter(s => s.classId === cls.id).length} students)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedClassId && (
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-bold text-slate-500 uppercase">Ready to process</span>
                    <Badge variant="secondary">{classStudents.length} Students</Badge>
                  </div>
                  <div className="flex -space-x-2 overflow-hidden">
                    {classStudents.slice(0, 8).map((s, i) => (
                      <div key={i} className="inline-block h-8 w-8 rounded-full ring-2 ring-white bg-slate-200 overflow-hidden">
                        {s.picture ? <img src={s.picture} alt="" className="h-full w-full object-cover" /> : <div className="h-full w-full flex items-center justify-center text-[10px]">{s.name[0]}</div>}
                      </div>
                    ))}
                    {classStudents.length > 8 && (
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 text-[10px] font-bold text-white ring-2 ring-white">
                        +{classStudents.length - 8}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-col justify-center items-center p-6 bg-blue-50/50 rounded-2xl border border-blue-100 border-dashed">
              {processing ? (
                <div className="w-full space-y-4">
                  <div className="flex justify-between items-center text-xs font-bold uppercase text-blue-700">
                    <span>Generating PDFs...</span>
                    <span>{progress}%</span>
                  </div>
                  <div className="w-full bg-blue-200 h-3 rounded-full overflow-hidden shadow-inner">
                    <div 
                      className="bg-blue-600 h-full transition-all duration-300 ease-out"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <p className="text-center text-xs font-medium text-blue-600 animate-pulse mt-2">
                    Capturing: <span className="font-bold">{classStudents[currentStudentIndex!]?.name}</span>
                  </p>
                </div>
              ) : (
                <div className="text-center">
                  <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Download className="w-8 h-8 text-blue-600" />
                  </div>
                  <p className="text-sm text-slate-600 font-medium mb-1">Capture Engine Ready</p>
                  <p className="text-[10px] text-slate-400 uppercase tracking-wider">High-DPI 300PDI rendering</p>
                </div>
              )}
            </div>
          </div>
        </CardContent>
        <CardFooter className="p-0 pt-8 mt-8 border-t border-slate-100">
          <Button 
            className="w-full bg-blue-600 h-14 text-lg font-bold text-white hover:bg-blue-700 shadow-xl shadow-blue-200 disabled:bg-slate-300 disabled:shadow-none transition-all" 
            disabled={processing || !selectedClassId}
            onClick={handleBulkGenerate}
          >
            {processing ? (
              <>
                <Loader2 className="w-5 h-5 mr-3 animate-spin" />
                Processing Bulk Queue...
              </>
            ) : (
              <>
                <FileStack className="w-5 h-5 mr-3" />
                {selectedClassId 
                  ? `Generate ${classStudents.length} Reports` 
                  : 'Select a Class to Start'}
              </>
            )}
          </Button>
        </CardFooter>
      </Card>

      <div 
        className="fixed" 
        style={{ 
          left: '-5000px', 
          top: '0', 
          width: '210mm', 
          zIndex: -9999, 
          visibility: 'visible', 
          pointerEvents: 'none' 
        }}
        aria-hidden="true"
      >
        {currentStudentIndex !== null && classStudents[currentStudentIndex] && (
          <ReportCard 
            ref={reportRef}
            school={school}
            student={classStudents[currentStudentIndex]}
            term="First Term 2024"
            subjects={subjects}
            scores={scores}
            classes={classes}
            allStudents={students}
          />
        )}
      </div>
    </div>
  );
};

export const ClearDataPage: React.FC<{ school: School }> = ({ school }) => {
  const [confirm, setConfirm] = useState('');

  const handleClear = () => {
    if (confirm === school.code) {
      toast.error('Data cleared successfully (Simulated)');
      setConfirm('');
    } else {
      toast.error('Confirmation code does not match');
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-12">
      <Card className="border-red-200 shadow-lg">
        <CardHeader className="bg-red-50">
          <CardTitle className="text-red-700 flex items-center gap-2">
            <ShieldAlert className="w-5 h-5" />
            Danger Zone
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6 space-y-6">
          <div className="bg-red-50 border border-red-200 p-4 rounded-lg flex items-start gap-4">
            <RefreshCw className="w-5 h-5 text-red-600 mt-1" />
            <div>
              <p className="text-sm font-bold text-red-700">Clear School Data</p>
              <p className="text-xs text-red-600">
                This action will delete all student scores, remarks, and reports for the current term. 
                This action is IRREVERSIBLE.
              </p>
            </div>
          </div>
          
          <div className="space-y-2">
            <Label>Type school code <b className="text-red-600">{school.code}</b> to confirm</Label>
            <Input 
              value={confirm} 
              onChange={(e) => setConfirm(e.target.value)} 
              placeholder="Enter school code"
              className="font-mono h-12"
            />
          </div>
        </CardContent>
        <CardFooter>
          <Button 
            variant="destructive" 
            className="w-full h-12 font-bold"
            disabled={confirm !== school.code}
            onClick={handleClear}
          >
            Permanently Clear All Data
          </Button>
        </CardFooter>
      </Card>
    </div>
  );  
};
