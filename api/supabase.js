import "dotenv/config";
import { createClient } from "@supabase/supabase-js";

// Uses the service_role key: it must stay on the server only (never in the client).
export const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY,
  { auth: { persistSession: false } },
);
