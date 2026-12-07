"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { getSupabase, isSupabaseConfigured } from "../../lib/supabase";
import { usePrune } from "../../lib/store";

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const { setDemoSession } = usePrune();

  const submit = async () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setMsg("Please enter a real email address."); return; }
    if (password.length < 8) { setMsg("Password must be at least 8 characters."); return; }
    setBusy(true);
    setMsg("");
    const sb = getSupabase();
    if (sb) {
      const { error } = await sb.auth.signUp({ email, password });
      setBusy(false);
      if (error) { setMsg("Sign-up failed: " + error.message); return; }
      setMsg("Account created! Check your email to confirm, then log in. Your 14-day free trial starts when billing opens.");
      return;
    }
    setDemoSession(true);
    setBusy(false);
    router.push("/app");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-ink via-[#221040] to-ink px-4">
      <div className="glass w-full max-w-md rounded-3xl p-8">
        <Link href="/" className="text-xl font-black">Prune<span className="grad-text">SEO</span></Link>
        <h1 className="mt-4 text-2xl font-black">Start your 14-day free trial</h1>
        <p className="mt-1 text-sm text-violet-300">
          All features, 14 days free, no card needed.
          {isSupabaseConfigured ? "" : " Demo mode — Supabase is not connected yet, so this creates a local demo session only."}
        </p>
        <label className="mt-6 block text-sm font-semibold">Work email</label>
        <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="you@agency.com" className="mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 outline-none focus:border-fuchsia-400" />
        <label className="mt-4 block text-sm font-semibold">Password (8+ characters)</label>
        <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" placeholder="Choose a strong password" className="mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 outline-none focus:border-fuchsia-400" />
        {msg && <p className="mt-3 text-sm text-emerald-300">{msg}</p>}
        <button onClick={submit} disabled={busy} className="grad-btn mt-6 w-full rounded-full py-3 font-bold disabled:opacity-50">{busy ? "Creating account…" : "Start free trial"}</button>
        <p className="mt-3 text-center text-xs text-violet-300">No payment today. Billing is not live yet — we will email you when it opens.</p>
        <p className="mt-4 text-center text-sm text-violet-300">Already have an account? <Link href="/login" className="font-bold text-fuchsia-300">Log in</Link></p>
      </div>
    </div>
  );
}
