"use client";

import Link from "next/link";
import { useState } from "react";
import { isSupabaseConfigured, sendPasswordReset } from "../../lib/supabase";

/**
 * Forgot password — sends a Supabase reset email. The link in the email
 * goes to /auth/callback, which hands the recovery session to
 * /auth/reset-password. We always show the same success message, even if
 * the address has no account — that is deliberate, so nobody can probe
 * which emails are registered.
 */
export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const connected = isSupabaseConfigured;

  const submit = async () => {
    if (!connected || busy) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setMsg("Please enter a real email address."); return; }
    setBusy(true);
    setMsg("");
    const err = await sendPasswordReset(email);
    setBusy(false);
    if (err) { setMsg("Could not send the reset email: " + err); return; }
    setSent(true);
    setMsg("If an account exists for that email, a reset link is on its way. Check your inbox (and spam folder) — the link opens the live site, not localhost.");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-4">
      <div className="glass w-full max-w-md rounded-3xl p-8">
        <Link href="/" className="text-xl font-black">Prune<span className="grad-text">SEO</span></Link>
        <h1 className="mt-4 text-2xl font-black">Forgot your password?</h1>
        {connected ? (
          <p className="mt-1 text-sm text-moss">Enter the email you signed up with. We will send you a link to set a new password.</p>
        ) : (
          <p className="mt-3 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800">
            Password reset is not connected yet. Supabase is not set up on this site.
          </p>
        )}
        <label className="mt-6 block text-sm font-semibold" htmlFor="reset-email">Email</label>
        <input
          id="reset-email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          type="email"
          placeholder="you@agency.com"
          disabled={!connected || sent}
          onKeyDown={(e) => { if (e.key === "Enter") void submit(); }}
          className="mt-1 w-full rounded-xl border border-sand bg-white px-3 py-2.5 outline-none focus:border-clay disabled:opacity-50"
        />
        {msg && <p className={`mt-3 text-sm ${sent ? "text-emerald-700" : "text-rose-700"}`}>{msg}</p>}
        <button onClick={() => void submit()} disabled={busy || !connected || sent} className="grad-btn mt-6 w-full rounded-full py-3 font-bold disabled:opacity-50">
          {busy ? "Sending…" : sent ? "Reset link sent" : "Send reset link"}
        </button>
        {sent && (
          <p className="mt-3 text-center text-sm">
            <Link href="/login" className="font-bold text-clay-deep">Back to log in →</Link>
          </p>
        )}
        <p className="mt-4 text-center text-sm text-moss">
          Remembered it? <Link href="/login" className="font-bold text-clay-deep">Log in</Link>
        </p>
        <p className="mt-2 text-center text-sm"><Link href="/" className="text-moss hover:text-pine">← Back to home</Link></p>
      </div>
    </div>
  );
}
