"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { getSupabase, isSupabaseConfigured } from "../../lib/supabase";

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [ok, setOk] = useState(false);
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const connected = isSupabaseConfigured;

  const submit = async () => {
    if (!connected) return; // Button is disabled when not connected; never fake an account.
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setMsg("Please enter a real email address."); return; }
    if (password.length < 8) { setMsg("Password must be at least 8 characters."); return; }
    setBusy(true);
    setMsg("");
    const sb = getSupabase();
    if (!sb) { setBusy(false); setMsg("Sign-up is not connected yet."); return; }
    const { data, error } = await sb.auth.signUp({
      email,
      password,
      // Send the verification link to the live site, never localhost:
      // without this Supabase falls back to its Site URL (localhost:3000).
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    setBusy(false);
    if (error) { setMsg("Sign-up failed: " + error.message); return; }
    if (data.session?.user) {
      // Email confirmation is off in this project — the account is live now.
      router.push("/app");
      return;
    }
    // Email confirmation is on — the account exists, but the user must confirm first.
    setOk(true);
    setMsg("Account created! Check your email to confirm it, then log in. Your 14-day free trial starts when you first log in.");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-ink via-[#221040] to-ink px-4">
      <div className="glass w-full max-w-md rounded-3xl p-8">
        <Link href="/" className="text-xl font-black">Prune<span className="grad-text">SEO</span></Link>
        <h1 className="mt-4 text-2xl font-black">Start your 14-day free trial</h1>
        {connected ? (
          <p className="mt-1 text-sm text-violet-300">All features, 14 days free, no card needed. A real account is created in Supabase.</p>
        ) : (
          <p className="mt-3 rounded-xl border border-amber-400/40 bg-amber-400/10 p-3 text-sm text-amber-200">
            Sign-up is not connected yet. Supabase is not set up on this site, so no real account
            can be created right now. Connect Supabase (see supabase/schema.sql) to turn sign-up on.
          </p>
        )}
        <label className="mt-6 block text-sm font-semibold">Work email</label>
        <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="you@agency.com" disabled={!connected} className="mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 outline-none focus:border-fuchsia-400 disabled:opacity-50" />
        <label className="mt-4 block text-sm font-semibold">Password (8+ characters)</label>
        <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" placeholder="Choose a strong password" disabled={!connected} onKeyDown={(e) => { if (e.key === "Enter") void submit(); }} className="mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 outline-none focus:border-fuchsia-400 disabled:opacity-50" />
        {msg && <p className={`mt-3 text-sm ${ok ? "text-emerald-300" : "text-rose-300"}`}>{msg}</p>}
        <button onClick={() => void submit()} disabled={busy || !connected || ok} className="grad-btn mt-6 w-full rounded-full py-3 font-bold disabled:opacity-50">
          {busy ? "Creating account…" : connected ? "Start free trial" : "Sign-up not connected yet"}
        </button>
        {ok && <p className="mt-3 text-center text-sm"><Link href="/login" className="font-bold text-fuchsia-300">Go to log in →</Link></p>}
        <p className="mt-3 text-center text-xs text-violet-300">No payment today. Billing is not live yet — we will email you when it opens.</p>
        <p className="mt-4 text-center text-sm text-violet-300">Already have an account? <Link href="/login" className="font-bold text-fuchsia-300">Log in</Link></p>
      </div>
    </div>
  );
}
