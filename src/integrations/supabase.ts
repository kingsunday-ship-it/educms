import { createClient } from '@supabase/supabase-js';
import type { School } from '../types';

const supabaseUrl = 'https://perudavfcxjebvxzefkl.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBlcnVkYXZmY3hqZWJ2eHplZmtsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODEwMzExMjAsImV4cCI6MjA5NjYwNzEyMH0.MvFflUnq2HKwYrh0PDr9Yp9TiYH_I4i4ZOhEuXqfcvo';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Map a live DB row (snake_case, school_code/logo_url) to the frontend School shape.
const rowToSchool = (r: any): School => ({
  id: String(r.id),
  name: r.name ?? '',
  code: r.school_code ?? '',
  address: r.address ?? '',
  contact: r.contact ?? '',
  email: r.email ?? '',
  motto: r.motto ?? '',
  headteacher: r.headteacher ?? '',
  logo: r.logo_url ?? '',
});

// Fetch every registered school so a shared link sees the same data on any device.
export const fetchSchoolsFromDb = async (): Promise<School[]> => {
  const { data, error } = await supabase.from('schools').select('*');
  if (error) throw error;
  return (data ?? []).map(rowToSchool);
};

// Persist a newly registered school. Upsert on the unique school_code so re-saving
// the same code updates rather than duplicating. The uuid id is DB-generated.
export const saveSchoolToDb = async (school: School): Promise<{ error: Error | null }> => {
  const { error } = await supabase.from('schools').upsert(
    {
      name: school.name,
      school_code: school.code,
      logo_url: school.logo,
      contact: school.contact,
      address: school.address,
      email: school.email,
      motto: school.motto,
      headteacher: school.headteacher,
    },
    { onConflict: 'school_code' }
  );
  return { error: error ? new Error(error.message) : null };
};

// Verify a school login (name / email / code + code / password) against the DB.
export const verifySchoolCredentials = async (
  username: string,
  password: string
): Promise<School | null> => {
  const u = username.trim().toLowerCase();
  const p = password.trim().toLowerCase();
  if (!u || !p) return null;
  const { data, error } = await supabase
    .from('schools')
    .select('*')
    .or(`school_code.eq.${u},name.ilike.${u.replace(/[%_]/g, '')},email.ilike.${u.replace(/[%_]/g, '')}`);
  if (error || !data) return null;
  const match = data.find(
    (r: any) =>
      String(r.school_code ?? '').toLowerCase() === p ||
      String(r.name ?? '').toLowerCase() === u ||
      String(r.email ?? '').toLowerCase() === u
  );
  if (!match) return null;
  // Require the code/password to actually match for a successful login.
  if (String(match.school_code ?? '').toLowerCase() !== p) return null;
  return rowToSchool(match);
};

export const logSMS = async (schoolId: string, studentId: string, phone: string, message: string) => {
  const { error } = await supabase
    .from('sms_logs')
    .insert({
      school_id: schoolId,
      student_id: studentId,
      phone_number: phone,
      message: message,
      status: 'sent'
    });
  return { error };
};

export const getStudentStatement = async (studentId: string) => {
  const { data, error } = await supabase.rpc('get_student_statement', {
    p_student_id: studentId
  });
  return { data, error };
};

export const getDailySchoolFeeReport = async (schoolId: string, date: string) => {
  const { data, error } = await supabase.rpc('get_daily_school_fee_report', {
    p_school_id: schoolId,
    p_date: date
  });
  return { data, error };
};

export const getDailyFeedingReport = async (schoolId: string, date: string) => {
  const { data, error } = await supabase.rpc('get_daily_feeding_report', {
    p_school_id: schoolId,
    p_date: date
  });
  return { data, error };
};
