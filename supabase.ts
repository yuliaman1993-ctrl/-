import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface ScreeningResponse {
  id: string;
  created_at: string;
  specialty: string;
  experience_years: string;
  work_setting: string;
  weekly_hours: string;
  answers: Record<string, number>;
  gender: string;
  region: string;
  attempt: string;
  emotional_exhaustion: number;
  depersonalization: number;
  personal_accomplishment: number;
}
