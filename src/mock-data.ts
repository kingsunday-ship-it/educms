import { Role, School, Student, Teacher, Class, Subject, Score, GradingScale } from './types';

export interface User {
  id: string;
  email: string;
  password: string;
  role: Role;
  name: string;
}

const DEFAULT_LOGO = 'https://storage.googleapis.com/dala-prod-public-storage/generated-images/f8dd7bf2-0110-4217-a7f1-3a1567be4e68/school-crest-logo-77acb150-1778426402208.webp';

export const MOCK_ADMINS: User[] = [
  {
    id: 'admin-1',
    email: 'kingsunday383@gmail.com',
    password: 'king123',
    role: 'SUPER_ADMIN',
    name: 'System Administrator'
  },
  {
    id: 'admin-2',
    email: 'Greenwood International School',
    password: 'GWIS001',
    role: 'SCHOOL_ADMIN',
    name: 'Greenwood Admin'
  }
];

export const MOCK_SCHOOLS: School[] = [
  {
    id: 'sch-1',
    name: 'Greenwood International School',
    code: 'GWIS001',
    address: '123 Education Lane, Knowledge City',
    contact: '+1 234 567 890',
    email: 'info@greenwood.edu',
    motto: 'Strive for Excellence',
    headteacher: 'Dr. Sarah Jenkins',
    logo: DEFAULT_LOGO
  },
  {
    id: 'sch-2',
    name: 'Horizon Academy',
    code: 'HA2024',
    address: '456 Future Way, Tech Hub',
    contact: '+1 987 654 321',
    email: 'admin@horizon.edu',
    motto: 'Infinite Possibilities',
    headteacher: 'Mr. John Smith',
    logo: DEFAULT_LOGO
  }
];

export const MOCK_CLASSES: Class[] = [
  { id: 'cls-1', schoolId: 'sch-1', name: 'Grade 10A', studentsCount: 25 },
  { id: 'cls-2', schoolId: 'sch-1', name: 'Grade 10B', studentsCount: 22 },
  { id: 'cls-3', schoolId: 'sch-2', name: 'Year 7 Alpha', studentsCount: 18 }
];

export const MOCK_SUBJECTS: Subject[] = [
  { id: 'sub-1', schoolId: 'sch-1', name: 'Mathematics', classId: 'cls-1' },
  { id: 'sub-2', schoolId: 'sch-1', name: 'English Literature', classId: 'cls-1' },
  { id: 'sub-3', schoolId: 'sch-1', name: 'Physics', classId: 'cls-1' },
  { id: 'sub-4', schoolId: 'sch-1', name: 'History', classId: 'cls-1' }
];

export const MOCK_STUDENTS: Student[] = [
  { 
    id: 'std-1', 
    schoolId: 'sch-1', 
    name: 'Alice Cooper', 
    classId: 'cls-1', 
    studentId: '2024-001', 
    status: 'active',
    attendance: '45/50', 
    conduct: 'Excellent', 
    interest: 'High',
    picture: 'https://storage.googleapis.com/dala-prod-public-storage/generated-images/f8dd7bf2-0110-4217-a7f1-3a1567be4e68/student-photo-1-66a20a76-1778241477215.webp'
  },
  { 
    id: 'std-2', 
    schoolId: 'sch-1', 
    name: 'Bob Marley', 
    classId: 'cls-1', 
    studentId: '2024-002', 
    status: 'active',
    attendance: '48/50', 
    conduct: 'Good', 
    interest: 'Average',
    picture: 'https://storage.googleapis.com/dala-prod-public-storage/generated-images/f8dd7bf2-0110-4217-a7f1-3a1567be4e68/student-photo-2-f7cba636-1778241476607.webp'
  },
  { 
    id: 'std-3', 
    schoolId: 'sch-1', 
    name: 'Charlie Sheen', 
    classId: 'cls-1', 
    studentId: '2024-003', 
    status: 'active',
    attendance: '42/50', 
    conduct: 'Fair', 
    interest: 'Low',
    picture: 'https://storage.googleapis.com/dala-prod-public-storage/generated-images/f8dd7bf2-0110-4217-a7f1-3a1567be4e68/student-photo-3-0d1c73b6-1778241477245.webp'
  }
];

export const MOCK_TEACHERS: Teacher[] = [
  { id: 'tea-1', schoolId: 'sch-1', name: 'Mr. Anderson', subjects: ['Mathematics'], classes: ['Grade 10A'] },
  { id: 'tea-2', schoolId: 'sch-1', name: 'Ms. Baker', subjects: ['English Literature'], classes: ['Grade 10A'] }
];

export const MOCK_SCORES: Score[] = [
  { studentId: 'std-1', subjectId: 'sub-1', test1: 25, groupWork: 18, test2: 24, project: 19, examScore: 88 },
  { studentId: 'std-1', subjectId: 'sub-2', test1: 28, groupWork: 20, test2: 27, project: 18, examScore: 92 },
  { studentId: 'std-2', subjectId: 'sub-1', test1: 20, groupWork: 15, test2: 22, project: 16, examScore: 75 },
  { studentId: 'std-3', subjectId: 'sub-1', test1: 15, groupWork: 12, test2: 18, project: 14, examScore: 60 }
];

// Updated to 1-9 Scale as per image request (WAEC Numerical Scale)
export const GRADING_SYSTEM: GradingScale[] = [
  { grade: '1', min: 90, max: 100, remark: 'Highest / Excellent' },
  { grade: '2', min: 80, max: 89, remark: 'Very High / Very Good' },
  { grade: '3', min: 70, max: 79, remark: 'High / Good' },
  { grade: '4', min: 60, max: 69, remark: 'Above Average / Credit' },
  { grade: '5', min: 50, max: 59, remark: 'Average / Credit' },
  { grade: '6', min: 40, max: 49, remark: 'Below Average / Credit' },
  { grade: '7', min: 30, max: 39, remark: 'Low / Pass' },
  { grade: '8', min: 20, max: 29, remark: 'Very Low / Pass' },
  { grade: '9', min: 0, max: 19, remark: 'Lowest / Fail' }
];

export const calculateGrade = (score: number) => {
  const roundedScore = Math.round(score);
  const g = GRADING_SYSTEM.find(gs => roundedScore >= gs.min && roundedScore <= gs.max);
  return g ? { grade: g.grade, remark: g.remark } : { grade: '9', remark: 'Lowest / Fail' };
};