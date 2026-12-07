import { createClient, type SupabaseClient, type User } from "@supabase/supabase-js";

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

/** The currently signed-in Supabase user, or null. Never invents a user. */
export async function getCurrentUser(): Promise<User | null> {
  const sb = getSupabase();
  if (!sb) return null;
  const { data, error } = await sb.auth.getUser();
  if (error || !data.user) return null;
  return data.user;
}

export async function signOutUser(): Promise<void> {
  const sb = getSupabase();
  if (sb) await sb.auth.signOut();
}

/**
 * Continue with Google (Supabase OAuth). Returns an error message, or null
 * when the browser is being sent to Google. The Google provider must be
 * enabled in Supabase Auth settings — if it is not, Supabase returns an
 * error like "provider is not enabled" and we show it plainly instead of
 * pretending the sign-in worked.
 */
export async function signInWithGoogle(): Promise<string | null> {
  const sb = getSupabase();
  if (!sb) return "Google sign-in is not connected yet — Supabase is not set up on this site.";
  const { error } = await sb.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${window.location.origin}/auth/callback` },
  });
  return error ? error.message : null;
}

/**
 * Send a password-reset email. The link in the email goes to
 * /auth/callback, which hands a recovery session to /auth/reset-password.
 * Returns an error message, or null when the email was accepted.
 */
export async function sendPasswordReset(email: string): Promise<string | null> {
  const sb = getSupabase();
  if (!sb) return "Password reset is not connected yet — Supabase is not set up on this site.";
  const { error } = await sb.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/auth/callback`,
  });
  return error ? error.message : null;
}

/** Set a new password for the user signed in via a recovery link. */
export async function updatePassword(password: string): Promise<string | null> {
  const sb = getSupabase();
  if (!sb) return "Password reset is not connected yet — Supabase is not set up on this site.";
  const { error } = await sb.auth.updateUser({ password });
  return error ? error.message : null;
}

export interface SavedAudit {
  id: string;
  user_id: string;
  url: string;
  final_url: string | null;
  score: number;
  grade: string;
  title: string | null;
  word_count: number;
  checks: unknown;
  audited_at: string;
}

/**
 * Save a real audit for a real user. Returns "saved" | "table-missing" | "not-configured" | "error".
 * Best-effort: a failed save must never break the audit result itself.
 */
export async function saveAudit(
  userId: string,
  audit: { url: string; finalUrl: string; score: number; grade: string; title: string | null; wordCount: number; checks: unknown },
): Promise<"saved" | "table-missing" | "not-configured" | "error"> {
  const sb = getSupabase();
  if (!sb) return "not-configured";
  const { error } = await sb.from("audits").insert({
    user_id: userId,
    url: audit.url,
    final_url: audit.finalUrl,
    score: audit.score,
    grade: audit.grade,
    title: audit.title,
    word_count: audit.wordCount,
    checks: audit.checks,
  });
  if (!error) return "saved";
  // PostgREST "relation does not exist" — the audits table was never created in Supabase.
  if (error.code === "42P01" || /relation .* does not exist/i.test(error.message)) return "table-missing";
  return "error";
}

/** That user's own audits, newest first. Empty list when not configured or not signed in. */
export async function fetchAuditHistory(userId: string): Promise<SavedAudit[]> {
  const sb = getSupabase();
  if (!sb) return [];
  const { data, error } = await sb
    .from("audits")
    .select("id, user_id, url, final_url, score, grade, title, word_count, checks, audited_at")
    .eq("user_id", userId)
    .order("audited_at", { ascending: false })
    .limit(50);
  if (error || !data) return [];
  return data as SavedAudit[];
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
