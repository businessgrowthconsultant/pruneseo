import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export const isSupabaseConfigured =
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) && Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

let browserClient: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  if (browserClient) return browserClient;
  browserClient = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL as string,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string,
  );
  return browserClient;
}

/** Save a waitlist / checkout-interest row. Returns "supabase" | "local" | "error". */
export async function saveWaitlist(email: string, plan?: string, source?: string): Promise<"supabase" | "local" | "error"> {
  const sb = getSupabase();
  if (sb) {
    const { error } = await sb.from("waitlist").insert({ email, plan: plan ?? null, source: source ?? "landing" });
    if (!error) return "supabase";
  }
  try {
    const raw = localStorage.getItem("pruneseo-waitlist");
    const list = raw ? (JSON.parse(raw) as unknown[]) : [];
    list.push({ email, plan: plan ?? null, source: source ?? "landing", at: new Date().toISOString() });
    localStorage.setItem("pruneseo-waitlist", JSON.stringify(list));
    return "local";
  } catch {
    return "error";
  }
}
