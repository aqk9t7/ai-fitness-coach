import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "https://fdovijjywbrjpjtkatfi.supabase.co";
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_Gpe8aiE3p08Ltyh8qwhOyw_eABes5jH";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

