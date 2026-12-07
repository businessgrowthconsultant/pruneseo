"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getSupabase, isSupabaseConfigured, updatePassword } from "../../../lib/supabase";

/**
 * Set a new password. Reached only from a Supabase password-reset link:
 * the email link goes to /auth/callback, which sends a recovery session
 * here. Without a recovery session this page says so plainly and points
 * back to /forgot-password — it never accepts a password for nobody.
 */
export default function ResetPasswordPage() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [hasSession, setHasSession] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [msg, setMsg] = useState("");
  const [ok, setOk] = useState(false);
  const [busy, setBusy] = useState(false);
  const connected = isSupabaseConfigured;

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const sb = getSupabase();
      if (!sb) { if (!cancelled) setChecking(false); return; }
      // Give the client a moment to pick the recovery token up from the URL.
      for (let i = 0; i < 10; i++) {
        const { data } = await sb.auth.getSession();
        if (data.session?.user) { if (!cancelled) { setHasSession(true); setChecking(false); } return; }
        await new Promise((r) => setTimeout(r, 300));
      }
      if (!cancelled) setChecking(false);
    })();
    return () => { cancelled = true; };
  }, []);

  const submit = async () => {
    if (!hasSession || busy) return;
    if (password.length < 8) { setMsg("Password must be at least 8 characters."); return; }
    if (password !== confirm) { setMsg("The two passwords do not match."); return; }
    setBusy(true);
    setMsg("");
    const err = await updatePassword(password);
    setBusy(false);
    if (err) { setMsg("Could not set the new password: " + err); return; }
    setOk(true);
    setMsg("Your password is set. You can log in with it now.");
    setTimeout(() => router.push("/login"), 2500);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-4">
      <div className="glass w-full max-w-md rounded-3xl p-8">
        <Link href="/" className="text-xl font-black">Prune<span className="grad-text">SEO</span></Link>
        <h1 className="mt-4 text-2xl font-black">Set a new password</h1>
        {checking ? (
          <p className="mt-3 text-sm text-moss">Checking your reset link…</p>
        ) : !connected ? (
          <p className="mt-3 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800">
            Password reset is not connected yet. Supabase is not set up on this site.
          </p>
        ) : !hasSession ? (
          <div>
            <p className="mt-3 rounded-xl border border-rose-300 bg-rose-50 p-3 text-sm text-rose-700">
              This reset link is not valid any more. It may have expired or already been used.
              Request a fresh one — the new link works for a short time only.
            </p>
            <Link href="/forgot-password" className="grad-btn mt-6 block rounded-full py-3 text-center font-bold">
              Request a new reset link
            </Link>
          </div>
        ) : (
          <div>
            <p className="mt-1 text-sm text-moss">Choose a new password, at least 8 characters.</p>
            <label className="mt-6 block text-sm font-semibold" htmlFor="new-password">New password</label>
            <div className="relative">
              <input
                id="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                type={showPassword ? "text" : "password"}
                placeholder="Choose a strong password"
                disabled={ok}
                className="mt-1 w-full rounded-xl border border-sand bg-white px-3 py-2.5 pr-16 outline-none focus:border-clay disabled:opacity-50"
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-moss hover:text-pine">
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
            <label className="mt-4 block text-sm font-semibold" htmlFor="confirm-password">Type it again</label>
            <input
              id="confirm-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              type={showPassword ? "text" : "password"}
              placeholder="Repeat the new password"
              disabled={ok}
              onKeyDown={(e) => { if (e.key === "Enter") void submit(); }}
              className="mt-1 w-full rounded-xl border border-sand bg-white px-3 py-2.5 outline-none focus:border-clay disabled:opacity-50"
            />
            {msg && <p className={`mt-3 text-sm ${ok ? "text-emerald-700" : "text-rose-700"}`}>{msg}</p>}
            <button onClick={() => void submit()} disabled={busy || ok} className="grad-btn mt-6 w-full rounded-full py-3 font-bold disabled:opacity-50">
              {busy ? "Setting password…" : ok ? "Password set ✓" : "Set new password"}
            </button>
            {ok && (
              <p className="mt-3 text-center text-sm">
                <Link href="/login" className="font-bold text-clay-deep">Go to log in →</Link>
              </p>
            )}
          </div>
        )}
        <p className="mt-4 text-center text-sm"><Link href="/" className="text-moss hover:text-pine">← Back to home</Link></p>
      </div>
    </div>
  );
}
