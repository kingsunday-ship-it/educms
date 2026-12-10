import { createClient } from "@supabase/supabase-js";
import type { Database } from "./types";

const SUPABASE_URL = "https://perudavfcxjebvxzefkl.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBlcnVkYXZmY3hqZWJ2eHplZmtsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODEwMzExMjAsImV4cCI6MjA5NjYwNzEyMH0.MvFflUnq2HKwYrh0PDr9Yp9TiYH_I4i4ZOhEuXqfcvo";

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY);
