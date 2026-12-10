-- Audit triggers for Finance Module
-- Description: Adds auditing to finance tables and prevents deletion of payments

-- 1. Add audit triggers to finance tables
DROP TRIGGER IF EXISTS audit_fee_structures_trigger ON public.fee_structures;
CREATE TRIGGER audit_fee_structures_trigger
AFTER INSERT OR UPDATE OR DELETE ON public.fee_structures
FOR EACH ROW EXECUTE FUNCTION public.handle_audit_log();

DROP TRIGGER IF EXISTS audit_school_fee_payments_trigger ON public.school_fee_payments;
CREATE TRIGGER audit_school_fee_payments_trigger
AFTER INSERT OR UPDATE OR DELETE ON public.school_fee_payments
FOR EACH ROW EXECUTE FUNCTION public.handle_audit_log();

DROP TRIGGER IF EXISTS audit_feeding_payments_trigger ON public.feeding_payments;
CREATE TRIGGER audit_feeding_payments_trigger
AFTER INSERT OR UPDATE OR DELETE ON public.feeding_payments
FOR EACH ROW EXECUTE FUNCTION public.handle_audit_log();

DROP TRIGGER IF EXISTS audit_feeding_attendance_trigger ON public.feeding_attendance;
CREATE TRIGGER audit_feeding_attendance_trigger
AFTER INSERT OR UPDATE OR DELETE ON public.feeding_attendance
FOR EACH ROW EXECUTE FUNCTION public.handle_audit_log();

-- 2. Prevent permanent deletion of payments
CREATE OR REPLACE FUNCTION public.prevent_payment_deletion()
RETURNS TRIGGER AS $$
BEGIN
    RAISE EXCEPTION 'Payments cannot be permanently deleted. Use reverse or void functionality instead.';
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS prevent_delete_school_fees ON public.school_fee_payments;
CREATE TRIGGER prevent_delete_school_fees
BEFORE DELETE ON public.school_fee_payments
FOR EACH ROW EXECUTE FUNCTION public.prevent_payment_deletion();

DROP TRIGGER IF EXISTS prevent_delete_feeding_fees ON public.feeding_payments;
CREATE TRIGGER prevent_delete_feeding_fees
BEFORE DELETE ON public.feeding_payments
FOR EACH ROW EXECUTE FUNCTION public.prevent_payment_deletion();

-- 3. Function to generate receipt numbers automatically
CREATE OR REPLACE FUNCTION public.generate_receipt_number()
RETURNS TRIGGER AS $$
DECLARE
    v_prefix TEXT;
    v_next_val INT;
BEGIN
    -- Get prefix and next number from settings
    SELECT receipt_prefix, receipt_next_number 
    INTO v_prefix, v_next_val
    FROM public.finance_settings
    WHERE school_id = NEW.school_id
    FOR UPDATE;

    IF v_prefix IS NULL THEN
        v_prefix := 'RCP';
        v_next_val := 1;
        -- Initialize settings if not exists
        INSERT INTO public.finance_settings (school_id, receipt_prefix, receipt_next_number)
        VALUES (NEW.school_id, v_prefix, v_next_val + 1)
        ON CONFLICT (school_id) DO UPDATE 
        SET receipt_next_number = public.finance_settings.receipt_next_number + 1;
    ELSE
        -- Update settings
        UPDATE public.finance_settings
        SET receipt_next_number = receipt_next_number + 1
        WHERE school_id = NEW.school_id;
    END IF;

    -- Set the receipt number
    NEW.receipt_no := v_prefix || '-' || TO_CHAR(CURRENT_DATE, 'YYYYMMDD') || '-' || LPAD(v_next_val::TEXT, 4, '0');
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-generate receipt number if not provided
DROP TRIGGER IF EXISTS trg_generate_school_fee_receipt ON public.school_fee_payments;
CREATE TRIGGER trg_generate_school_fee_receipt
BEFORE INSERT ON public.school_fee_payments
FOR EACH ROW
WHEN (NEW.receipt_no IS NULL OR NEW.receipt_no = '')
EXECUTE FUNCTION public.generate_receipt_number();

DROP TRIGGER IF EXISTS trg_generate_feeding_receipt ON public.feeding_payments;
CREATE TRIGGER trg_generate_feeding_receipt
BEFORE INSERT ON public.feeding_payments
FOR EACH ROW
WHEN (NEW.receipt_no IS NULL OR NEW.receipt_no = '')
EXECUTE FUNCTION public.generate_receipt_number();