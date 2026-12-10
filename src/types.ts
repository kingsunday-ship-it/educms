export type Role = 'SUPER_ADMIN' | 'SCHOOL_ADMIN' | 'TEACHER';

export interface School {
  id: string;
  name: string;
  code: string;
  address: string;
  contact: string;
  email: string;
  motto: string;
  headteacher: string;
  logo: string;
}

export interface Student {
  id: string;
  schoolId: string;
  classId: string;
  name: string;
  studentId: string; // Internal system ID
  admission_no?: string; // School's admission number
  parent_name?: string;
  parent_phone?: string;
  status: 'active' | 'inactive';
  picture?: string;
  attendance?: string;
  conduct?: string;
  interest?: string;
  created_at?: string;
}

export interface Teacher {
  id: string;
  schoolId: string;
  name: string;
  subjects: string[];
  classes: string[];
}

export interface Class {
  id: string;
  schoolId: string;
  name: string;
  studentsCount: number;
}

export interface Subject {
  id: string;
  schoolId: string;
  name: string;
  classId: string;
}

export interface Score {
  studentId: string;
  subjectId: string;
  test1: number;       // Cass Test 1 (30)
  groupWork: number;   // Group Work (20)
  test2: number;       // Test 2 (30)
  project: number;     // Project (20)
  examScore: number;   // Exam (100)
}

export interface GradingScale {
  grade: string;
  min: number;
  max: number;
  remark: string;
}

// Finance Module Types
export interface FeeStructure {
  id: string;
  school_id: string;
  class_id: string;
  academic_year: string;
  term: string;
  tuition_fee: number;
  pta_fee: number;
  exam_fee: number;
  other_fee: number;
  total_fee: number;
}

export interface SchoolFeePayment {
  id: string;
  school_id: string;
  student_id: string;
  academic_year: string;
  term: string;
  amount_paid: number;
  payment_method: string;
  reference_no?: string;
  receipt_no: string;
  remarks?: string;
  received_by: string;
  payment_date: string;
  created_at: string;
}

export interface FeedingPayment {
  id: string;
  school_id: string;
  student_id: string;
  amount_paid: number;
  payment_method: string;
  reference_no?: string;
  receipt_no: string;
  remarks?: string;
  received_by: string;
  payment_date: string;
  created_at: string;
}

export interface FeedingAttendance {
  id: string;
  school_id: string;
  student_id: string;
  attendance_date: string;
  feeding_cost: number;
  status: 'present' | 'absent';
}

export interface FinanceSettings {
  id: string;
  school_id: string;
  payment_methods: string[];
  receipt_prefix: string;
  receipt_next_number: number;
  sms_notifications_enabled: boolean;
}

export interface StudentBalance {
  student_id: string;
  school_id: string;
  admission_no: string;
  name: string;
  total_fees: number;
  amount_paid: number;
  outstanding_balance: number;
}

export interface StudentFeedingBalance {
  student_id: string;
  school_id: string;
  admission_no?: string;
  name: string;
  total_feeding_cost: number;
  amount_paid: number;
  outstanding_balance: number;
}

export interface FinanceDashboardMetrics {
  school_id: string;
  school_fees_collected_today: number;
  feeding_fees_collected_today: number;
  total_outstanding_school_fees: number;
  total_outstanding_feeding_fees: number;
  school_fee_defaulters_count: number;
  feeding_fee_defaulters_count: number;
}