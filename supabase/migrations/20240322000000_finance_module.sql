-- Migration for Finance Management Module
-- Description: Adds finance-related tables and updates students table

-- 1. Update students table
ALTER TABLE public.students 
ADD COLUMN IF NOT EXISTS parent_name TEXT,
ADD COLUMN IF NOT EXISTS parent_phone TEXT,
ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
ADD COLUMN IF NOT EXISTS admission_no TEXT UNIQUE;

-- 2. Create fee_structures table
CREATE TABLE IF NOT EXISTS public.fee_structures (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    school_id UUID REFERENCES public.schools(id) ON DELETE CASCADE,
    class_id UUID REFERENCES public.classes(id) ON DELETE CASCADE,
    academic_year TEXT NOT NULL,
    term TEXT NOT NULL,
    tuition_fee DECIMAL(12,2) DEFAULT 0,
    pta_fee DECIMAL(12,2) DEFAULT 0,
    exam_fee DECIMAL(12,2) DEFAULT 0,
    other_fee DECIMAL(12,2) DEFAULT 0,
    total_fee DECIMAL(12,2) GENERATED ALWAYS AS (tuition_fee + pta_fee + exam_fee + other_fee) STORED,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Create school_fee_payments table
CREATE TABLE IF NOT EXISTS public.school_fee_payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    school_id UUID REFERENCES public.schools(id) ON DELETE CASCADE,
    student_id UUID REFERENCES public.students(id) ON DELETE CASCADE,
    academic_year TEXT NOT NULL,
    term TEXT NOT NULL,
    amount_paid DECIMAL(12,2) NOT NULL CHECK (amount_paid > 0),
    payment_method TEXT NOT NULL,
    reference_no TEXT,
    receipt_no TEXT UNIQUE NOT NULL,
    remarks TEXT,
    received_by UUID REFERENCES auth.users(id),
    payment_date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 4. Create feeding_payments table
CREATE TABLE IF NOT EXISTS public.feeding_payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    school_id UUID REFERENCES public.schools(id) ON DELETE CASCADE,
    student_id UUID REFERENCES public.students(id) ON DELETE CASCADE,
    amount_paid DECIMAL(12,2) NOT NULL CHECK (amount_paid > 0),
    payment_method TEXT NOT NULL,
    reference_no TEXT,
    receipt_no TEXT UNIQUE NOT NULL,
    remarks TEXT,
    received_by UUID REFERENCES auth.users(id),
    payment_date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 5. Create feeding_attendance table
CREATE TABLE IF NOT EXISTS public.feeding_attendance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    school_id UUID REFERENCES public.schools(id) ON DELETE CASCADE,
    student_id UUID REFERENCES public.students(id) ON DELETE CASCADE,
    attendance_date DATE DEFAULT CURRENT_DATE,
    feeding_cost DECIMAL(12,2) NOT NULL DEFAULT 0,
    status TEXT DEFAULT 'present' CHECK (status IN ('present', 'absent')),
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(student_id, attendance_date)
);

-- 6. Create finance_settings table
CREATE TABLE IF NOT EXISTS public.finance_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    school_id UUID REFERENCES public.schools(id) ON DELETE CASCADE UNIQUE,
    payment_methods TEXT[] DEFAULT ARRAY['Cash', 'Mobile Money', 'Bank Transfer', 'Card', 'Cheque'],
    receipt_prefix TEXT DEFAULT 'RCP',
    receipt_next_number INT DEFAULT 1,
    sms_notifications_enabled BOOLEAN DEFAULT false,
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 7. RLS Policies

-- Enable RLS
ALTER TABLE public.fee_structures ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.school_fee_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feeding_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feeding_attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.finance_settings ENABLE ROW LEVEL SECURITY;

-- Policies for fee_structures
CREATE POLICY "Users can view fee structures for their school"
    ON public.fee_structures FOR SELECT
    USING (school_id IN (SELECT school_id FROM public.students)); -- Simplified for demo, usually matches user's school

CREATE POLICY "Users can manage fee structures for their school"
    ON public.fee_structures FOR ALL
    USING (school_id IN (SELECT school_id FROM public.students));

-- Policies for school_fee_payments
CREATE POLICY "Users can view school fee payments for their school"
    ON public.school_fee_payments FOR SELECT
    USING (school_id IN (SELECT school_id FROM public.students));

CREATE POLICY "Users can insert school fee payments for their school"
    ON public.school_fee_payments FOR INSERT
    WITH CHECK (school_id IN (SELECT school_id FROM public.students));

-- Policies for feeding_payments
CREATE POLICY "Users can view feeding payments for their school"
    ON public.feeding_payments FOR SELECT
    USING (school_id IN (SELECT school_id FROM public.students));

CREATE POLICY "Users can insert feeding payments for their school"
    ON public.feeding_payments FOR INSERT
    WITH CHECK (school_id IN (SELECT school_id FROM public.students));

-- Policies for feeding_attendance
CREATE POLICY "Users can view feeding attendance for their school"
    ON public.feeding_attendance FOR SELECT
    USING (school_id IN (SELECT school_id FROM public.students));

CREATE POLICY "Users can manage feeding attendance for their school"
    ON public.feeding_attendance FOR ALL
    USING (school_id IN (SELECT school_id FROM public.students));

-- Policies for finance_settings
CREATE POLICY "Users can view finance settings for their school"
    ON public.finance_settings FOR SELECT
    USING (school_id IN (SELECT school_id FROM public.students));

CREATE POLICY "Users can manage finance settings for their school"
    ON public.finance_settings FOR ALL
    USING (school_id IN (SELECT school_id FROM public.students));

-- 8. Views for Balances

-- View for School Fee Balances
CREATE OR REPLACE VIEW public.student_school_fee_balances AS
SELECT 
    s.id AS student_id,
    s.school_id,
    s.admission_no,
    s.name,
    COALESCE(fs.total_fee, 0) AS total_fees,
    COALESCE(p.total_paid, 0) AS amount_paid,
    (COALESCE(fs.total_fee, 0) - COALESCE(p.total_paid, 0)) AS outstanding_balance
FROM public.students s
LEFT JOIN public.fee_structures fs ON s.class_id = fs.class_id -- Simplified: assuming latest term
LEFT JOIN (
    SELECT student_id, SUM(amount_paid) AS total_paid
    FROM public.school_fee_payments
    GROUP BY student_id
) p ON s.id = p.student_id;

-- View for Feeding Balances
CREATE OR REPLACE VIEW public.student_feeding_balances AS
SELECT 
    s.id AS student_id,
    s.school_id,
    s.name,
    COALESCE(fa.total_cost, 0) AS total_feeding_cost,
    COALESCE(fp.total_paid, 0) AS amount_paid,
    (COALESCE(fa.total_cost, 0) - COALESCE(fp.total_paid, 0)) AS outstanding_balance
FROM public.students s
LEFT JOIN (
    SELECT student_id, SUM(feeding_cost) AS total_cost
    FROM public.feeding_attendance
    WHERE status = 'present'
    GROUP BY student_id
) fa ON s.id = fa.student_id
LEFT JOIN (
    SELECT student_id, SUM(amount_paid) AS total_paid
    FROM public.feeding_payments
    GROUP BY student_id
) fp ON s.id = fp.student_id;

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_school_fee_payments_student_id ON public.school_fee_payments(student_id);
CREATE INDEX IF NOT EXISTS idx_feeding_payments_student_id ON public.feeding_payments(student_id);
CREATE INDEX IF NOT EXISTS idx_feeding_attendance_student_id ON public.feeding_attendance(student_id);
CREATE INDEX IF NOT EXISTS idx_fee_structures_class_id ON public.fee_structures(class_id);