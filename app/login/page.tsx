"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { getSupabase, isSupabaseConfigured } from "../../lib/supabase";
import { usePrune } from "../../lib/store";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const { setDemoSession } = usePrune();

  const submit = async () => {
    setBusy(true);
    setMsg("");
    const sb = getSupabase();
    if (sb) {
      const { error } = await sb.auth.signInWithPassword({ email, password });
      setBusy(false);
      if (error) { setMsg("Login failed: " + error.message); return; }
      router.push("/app");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 4) {
      setBusy(false);
      setMsg("Demo mode: enter any email and a password of 4+ characters.");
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
        <h1 className="mt-4 text-2xl font-black">Welcome back</h1>
        <p className="mt-1 text-sm text-violet-300">
          {isSupabaseConfigured ? "Log in with your PruneSEO account." : "Demo mode — Supabase is not connected yet. Any email + a 4+ character password signs you in locally. No real account is created."}
        </p>
        <label className="mt-6 block text-sm font-semibold">Email</label>
        <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="you@agency.com" className="mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 outline-none focus:border-fuchsia-400" />
        <label className="mt-4 block text-sm font-semibold">Password</label>
        <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" placeholder="••••••••" className="mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 outline-none focus:border-fuchsia-400" />
        {msg && <p className="mt-3 text-sm text-rose-300">{msg}</p>}
        <button onClick={submit} disabled={busy} className="grad-btn mt-6 w-full rounded-full py-3 font-bold disabled:opacity-50">{busy ? "Logging in…" : "Log in"}</button>
        <p className="mt-4 text-center text-sm text-violet-300">No account yet? <Link href="/signup" className="font-bold text-fuchsia-300">Start your 14-day free trial</Link></p>
        <p className="mt-2 text-center text-sm"><Link href="/" className="text-violet-300 hover:text-white">← Back to home</Link></p>
      </div>
    </div>
  );
}
