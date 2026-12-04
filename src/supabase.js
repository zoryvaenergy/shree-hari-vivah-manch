import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://ttmcjysvzlzdwrchbdwd.supabase.co";
const supabaseAnonKey = "sb_publishable_MMzLlcbssKG845549zzhew_4Wpyxn1f";

export const supabase = createClient(
  supabaseUrl,
  supabaseAnonKey
);