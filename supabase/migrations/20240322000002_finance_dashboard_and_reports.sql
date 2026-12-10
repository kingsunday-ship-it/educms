-- Finance Dashboard Metrics and Reports
-- Description: Adds views for dashboard metrics and reporting

-- 1. View for Dashboard Metrics
CREATE OR REPLACE VIEW public.finance_dashboard_metrics AS
WITH daily_stats AS (
    SELECT 
        school_id,
        SUM(CASE WHEN payment_date = CURRENT_DATE THEN amount_paid ELSE 0 END) as school_fees_today
    FROM public.school_fee_payments
    GROUP BY school_id
),
feeding_stats AS (
    SELECT 
        school_id,
        SUM(CASE WHEN payment_date = CURRENT_DATE THEN amount_paid ELSE 0 END) as feeding_fees_today
    FROM public.feeding_payments
    GROUP BY school_id
),
outstanding_stats AS (
    SELECT 
        school_id,
        SUM(outstanding_balance) as total_outstanding_school_fees,
        COUNT(CASE WHEN outstanding_balance > 0 THEN 1 END) as school_fee_defaulters
    FROM public.student_school_fee_balances
    GROUP BY school_id
),
feeding_outstanding AS (
    SELECT 
        school_id,
        SUM(outstanding_balance) as total_outstanding_feeding_fees,
        COUNT(CASE WHEN outstanding_balance > 0 THEN 1 END) as feeding_defaulters
    FROM public.student_feeding_balances
    GROUP BY school_id
)
SELECT 
    s.id as school_id,
    COALESCE(ds.school_fees_today, 0) as school_fees_today,
    COALESCE(fs.feeding_fees_today, 0) as feeding_fees_today,
    COALESCE(os.total_outstanding_school_fees, 0) as total_outstanding_school_fees,
    COALESCE(fo.total_outstanding_feeding_fees, 0) as total_outstanding_feeding_fees,
    (COALESCE(os.school_fee_defaulters, 0) + COALESCE(fo.feeding_defaulters, 0)) as total_defaulters
FROM public.schools s
LEFT JOIN daily_stats ds ON s.id = ds.school_id
LEFT JOIN feeding_stats fs ON s.id = fs.school_id
LEFT JOIN outstanding_stats os ON s.id = os.school_id
LEFT JOIN feeding_outstanding fo ON s.id = fo.school_id;

-- 2. Create sms_logs table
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

-- 3. RLS for sms_logs
ALTER TABLE public.sms_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view sms logs for their school"
    ON public.sms_logs FOR SELECT
    USING (school_id IN (SELECT school_id FROM public.students));

-- 4. Function for Daily School Fee Report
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
        u.email::TEXT -- or profile name if exists
    FROM public.school_fee_payments p
    JOIN public.students s ON p.student_id = s.id
    JOIN public.classes c ON s.class_id = c.id
    LEFT JOIN auth.users u ON p.received_by = u.id
    WHERE p.school_id = p_school_id AND p.payment_date = p_date;
END;
$$ LANGUAGE plpgsql;