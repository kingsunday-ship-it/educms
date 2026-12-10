-- Refinement for Finance Management Module
-- Description: Adds fullname to students and balance tracking to payments

-- 1. Update students table
ALTER TABLE public.students 
ADD COLUMN IF NOT EXISTS fullname TEXT;

-- Sync fullname with name
UPDATE public.students SET fullname = name WHERE fullname IS NULL;

-- 2. Add balance tracking to payments for historical accuracy on receipts
ALTER TABLE public.school_fee_payments
ADD COLUMN IF NOT EXISTS current_balance DECIMAL(12,2),
ADD COLUMN IF NOT EXISTS previous_balance DECIMAL(12,2);

ALTER TABLE public.feeding_payments
ADD COLUMN IF NOT EXISTS current_balance DECIMAL(12,2),
ADD COLUMN IF NOT EXISTS previous_balance DECIMAL(12,2);

-- 3. Update the receipt generation function to also capture balances
CREATE OR REPLACE FUNCTION public.generate_receipt_number()
RETURNS TRIGGER AS $$
DECLARE
    v_prefix TEXT;
    v_next_val INT;
    v_prev_balance DECIMAL(12,2);
BEGIN
    -- 1. Get receipt settings
    SELECT receipt_prefix, receipt_next_number 
    INTO v_prefix, v_next_val
    FROM public.finance_settings
    WHERE school_id = NEW.school_id
    FOR UPDATE;

    IF v_prefix IS NULL THEN
        v_prefix := 'RCP';
        v_next_val := 1;
        INSERT INTO public.finance_settings (school_id, receipt_prefix, receipt_next_number)
        VALUES (NEW.school_id, v_prefix, v_next_val + 1)
        ON CONFLICT (school_id) DO UPDATE 
        SET receipt_next_number = public.finance_settings.receipt_next_number + 1;
    ELSE
        UPDATE public.finance_settings
        SET receipt_next_number = receipt_next_number + 1
        WHERE school_id = NEW.school_id;
    END IF;

    -- 2. Set the receipt number
    NEW.receipt_no := v_prefix || '-' || TO_CHAR(CURRENT_DATE, 'YYYYMMDD') || '-' || LPAD(v_next_val::TEXT, 4, '0');

    -- 3. Capture balances at time of payment
    IF TG_TABLE_NAME = 'school_fee_payments' THEN
        SELECT outstanding_balance INTO v_prev_balance
        FROM public.student_school_fee_balances
        WHERE student_id = NEW.student_id;
        
        NEW.previous_balance := COALESCE(v_prev_balance, 0);
        NEW.current_balance := COALESCE(v_prev_balance, 0) - NEW.amount_paid;
    ELSIF TG_TABLE_NAME = 'feeding_payments' THEN
        SELECT outstanding_balance INTO v_prev_balance
        FROM public.student_feeding_balances
        WHERE student_id = NEW.student_id;
        
        NEW.previous_balance := COALESCE(v_prev_balance, 0);
        NEW.current_balance := COALESCE(v_prev_balance, 0) - NEW.amount_paid;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 4. Ensure RLS is updated for new columns (usually automatic but good to check)
-- No changes needed to RLS as they are column additions.

-- 5. Add a helper function for the Dashboard to get Defaulters List
CREATE OR REPLACE FUNCTION public.get_defaulters_list(p_school_id UUID, p_type TEXT DEFAULT 'all')
RETURNS TABLE (
    student_id UUID,
    student_name TEXT,
    admission_no TEXT,
    class_name TEXT,
    school_fee_balance NUMERIC,
    feeding_balance NUMERIC
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        s.id,
        s.name,
        s.admission_no,
        c.name as class_name,
        COALESCE(sb.outstanding_balance, 0)::NUMERIC,
        COALESCE(fb.outstanding_balance, 0)::NUMERIC
    FROM public.students s
    JOIN public.classes c ON s.class_id = c.id
    LEFT JOIN public.student_school_fee_balances sb ON s.id = sb.student_id
    LEFT JOIN public.student_feeding_balances fb ON s.id = fb.student_id
    WHERE s.school_id = p_school_id
    AND (
        (p_type = 'school' AND sb.outstanding_balance > 0) OR
        (p_type = 'feeding' AND fb.outstanding_balance > 0) OR
        (p_type = 'all' AND (sb.outstanding_balance > 0 OR fb.outstanding_balance > 0))
    );
END;
$$ LANGUAGE plpgsql;