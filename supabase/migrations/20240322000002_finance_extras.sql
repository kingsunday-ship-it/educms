-- Finance Extras: SMS Logs and Reporting Functions
-- Description: Adds sms_logs table and helper functions for financial reports

-- 1. Create sms_logs table
CREATE TABLE IF NOT EXISTS public.sms_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    school_id UUID REFERENCES public.schools(id) ON DELETE CASCADE,
    student_id UUID REFERENCES public.students(id) ON DELETE CASCADE,
    phone_number TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT DEFAULT 'pending', -- pending, sent, failed
    provider_response JSONB,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. RLS for sms_logs
ALTER TABLE public.sms_logs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can view sms logs for their school" ON public.sms_logs;
CREATE POLICY "Users can view sms logs for their school"
    ON public.sms_logs FOR SELECT
    USING (school_id IN (SELECT school_id FROM public.students));

-- 3. Function for Daily School Fee Report
CREATE OR REPLACE FUNCTION public.get_daily_school_fee_report(p_school_id UUID, p_date DATE)
RETURNS TABLE (
    payment_date DATE,
    receipt_no TEXT,
    student_name TEXT,
    class_name TEXT,
    amount_paid NUMERIC,
    payment_method TEXT,
    received_by_name TEXT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        p.payment_date,
        p.receipt_no,
        s.name,
        c.name,
        p.amount_paid,
        p.payment_method,
        u.email::TEXT
    FROM public.school_fee_payments p
    JOIN public.students s ON p.student_id = s.id
    JOIN public.classes c ON s.class_id = c.id
    LEFT JOIN auth.users u ON p.received_by = u.id
    WHERE p.school_id = p_school_id AND p.payment_date = p_date;
END;
$$ LANGUAGE plpgsql;

-- 4. Function for Daily Feeding Report
CREATE OR REPLACE FUNCTION public.get_daily_feeding_report(p_school_id UUID, p_date DATE)
RETURNS TABLE (
    payment_date DATE,
    receipt_no TEXT,
    student_name TEXT,
    amount_paid NUMERIC,
    payment_method TEXT,
    received_by_name TEXT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        p.payment_date,
        p.receipt_no,
        s.name,
        p.amount_paid,
        p.payment_method,
        u.email::TEXT
    FROM public.feeding_payments p
    JOIN public.students s ON p.student_id = s.id
    LEFT JOIN auth.users u ON p.received_by = u.id
    WHERE p.school_id = p_school_id AND p.payment_date = p_date;
END;
$$ LANGUAGE plpgsql;