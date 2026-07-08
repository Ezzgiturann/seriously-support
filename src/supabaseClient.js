import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://bhrojsrtgwoeujithhfo.supabase.co';
const supabaseAnonKey =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJocm9qc3J0Z3dvZXVqaXRoaGZvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM0MTMxNjAsImV4cCI6MjA5ODk4OTE2MH0.EYPLQyOLFKn8RDEqjCQM0zDzsdq1WW5ooNm_kthx2mE';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
