import { useState, useEffect, ReactNode } from "react"
import { createClient, SupabaseClient } from "@supabase/supabase-js"

export const DBContext = ({ children }: { children: ReactNode }) => {
  const [client, setClient] = useState<SupabaseClient>(null);

  useEffect(() => {
    const supabase = createClient(
      process.env.SUPABASE_URL, process.env.SUPABASE_PUBLISHABLE_KEY
    );
    setClient(supabase);
  }, []);
}