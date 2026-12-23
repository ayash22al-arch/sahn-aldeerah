
import { createClient } from "@supabase/supabase-js";

// Supabase project configuration
const SUPABASE_URL = "https://lawlngnavtmhglhybrqc.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_k1K0Igr3R2ar0oyMUFQLZw_YhiQNjg2";

// Create Supabase client
export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY,
  {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
      storage: window.sessionStorage,
    },
    realtime: {
      params: {
        eventsPerSecond: 10,
      },
    },
  }
);
