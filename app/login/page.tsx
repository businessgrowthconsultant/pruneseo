"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { getSupabase, isSupabaseConfigured } from "../../lib/supabase";
import { GoogleButton } from "../../components/ui";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const connected = isSupabaseConfigured;

  const submit = async () => {
    if (!connected) return; // Button is disabled when not connected; never fake a login.
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setMsg("Please enter a real email address."); return; }
    if (password.length < 6) { setMsg("Password must be at least 6 characters."); return; }
    setBusy(true);
    setMsg("");
    const sb = getSupabase();
    if (!sb) { setBusy(false); setMsg("Login is not connected yet."); return; }
    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) { setMsg("Login failed: " + error.message); return; }
    if (!data.user) { setMsg("Login did not return an account. Try again."); return; }
    router.push("/app");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-4">
      <div className="glass w-full max-w-md rounded-3xl p-8">
        <Link href="/" className="text-xl font-black">Prune<span className="grad-text">SEO</span></Link>
        <h1 className="mt-4 text-2xl font-black">Welcome back</h1>
        {connected ? (
          <p className="mt-1 text-sm text-moss">Log in with your real PruneSEO account.</p>
        ) : (
          <p className="mt-3 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800">
            Login is not connected yet. Supabase is not set up on this site, so no real account
            can be signed in right now. Connect Supabase (see supabase/schema.sql) to turn login on.
          </p>
        )}
        <div className="mt-6">
          <GoogleButton label="Continue with Google" disabled={!connected} />
        </div>
        <div className="my-5 flex items-center gap-3 text-xs font-semibold text-moss">
          <span className="h-px flex-1 bg-sand" />
          or log in with email
          <span className="h-px flex-1 bg-sand" />
        </div>
        <label className="block text-sm font-semibold" htmlFor="login-email">Email</label>
        <input id="login-email" value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="you@agency.com" disabled={!connected} className="mt-1 w-full rounded-xl border border-sand bg-white px-3 py-2.5 outline-none focus:border-clay disabled:opacity-50" />
        <div className="mt-4 flex items-center justify-between">
          <label className="text-sm font-semibold" htmlFor="login-password">Password</label>
          <Link href="/forgot-password" className="text-sm font-bold text-clay-deep hover:text-pine">Forgot password?</Link>
        </div>
        <div className="relative">
          <input
            id="login-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type={showPassword ? "text" : "password"}
            placeholder="••••••••"
            disabled={!connected}
            onKeyDown={(e) => { if (e.key === "Enter") void submit(); }}
            className="mt-1 w-full rounded-xl border border-sand bg-white px-3 py-2.5 pr-16 outline-none focus:border-clay disabled:opacity-50"
          />
          <button type="button" onClick={() => setShowPassword(!showPassword)} disabled={!connected} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-moss hover:text-pine disabled:opacity-50">
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>
        {msg && <p className="mt-3 text-sm text-rose-700">{msg}</p>}
        <button onClick={() => void submit()} disabled={busy || !connected} className="grad-btn mt-6 w-full rounded-full py-3 font-bold disabled:opacity-50">
          {busy ? "Logging in…" : connected ? "Log in" : "Login not connected yet"}
        </button>
        <p className="mt-4 text-center text-sm text-moss">No account yet? <Link href="/signup" className="font-bold text-clay-deep">Start your 14-day free trial</Link></p>
        <p className="mt-2 text-center text-sm"><Link href="/" className="text-moss hover:text-pine">← Back to home</Link></p>
        <p className="mt-3 text-center text-xs text-moss">You can still use the <Link href="/audit" className="font-bold text-clay-deep">free website audit</Link> without an account — it just will not be saved to any history.</p>
      </div>
    </div>
  );
}
