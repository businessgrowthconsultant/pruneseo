"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getSupabase, isSupabaseConfigured } from "../../../lib/supabase";

/**
 * Email-verification landing page.
 * Supabase sends users here after they click the confirmation link in their
 * email, with either #access_token=... (implicit flow) or ?code=... (PKCE).
 * The Supabase client picks the token up from the URL, we check the session,
 * and send a real signed-in user to /app. No fake login, ever.
 */
export default function AuthCallbackPage() {
  const router = useRouter();
  const [msg, setMsg] = useState("Confirming your email…");
  const [failed, setFailed] = useState(false);
  const connected = isSupabaseConfigured;

  useEffect(() => {
    const confirm = async () => {
      const sb = getSupabase();
      if (!sb) {
        setFailed(true);
        setMsg("Sign-in is not connected yet. Supabase is not set up on this site.");
        return;
      }
      try {
        // Password-reset links carry type=recovery (in the query for PKCE,
        // in the hash for the implicit flow). A recovery session is not a
        // normal sign-in — it goes to the page where the new password is set.
        const queryType = new URLSearchParams(window.location.search).get("type");
        const hashType = new URLSearchParams(window.location.hash.replace(/^#/, "")).get("type");
        const isRecovery = queryType === "recovery" || hashType === "recovery";
        // PKCE flow (?code=...) — exchange the code for a session.
        const code = new URLSearchParams(window.location.search).get("code");
        if (code) {
          const { error } = await sb.auth.exchangeCodeForSession(code);
          if (error) throw error;
        }
        // Implicit flow (#access_token=...) — the client detects the token
        // in the URL hash on load and stores the session.
        const { data, error } = await sb.auth.getSession();
        if (error) throw error;
        if (data.session?.user) {
          router.push(isRecovery ? "/auth/reset-password" : "/app");
          return;
        }
        setFailed(true);
        setMsg(
          "This confirmation link did not sign you in. It may have expired or already been used. " +
            "Please log in, or sign up again to get a fresh link.",
        );
      } catch (e) {
        setFailed(true);
        setMsg("Email confirmation failed: " + (e instanceof Error ? e.message : "unknown error"));
      }
    };
    void confirm();
  }, [router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-4">
      <div className="glass w-full max-w-md rounded-3xl p-8 text-center">
        <Link href="/" className="text-xl font-black">
          Prune<span className="grad-text">SEO</span>
        </Link>
        <h1 className="mt-4 text-2xl font-black">{failed ? "Email not confirmed" : "Confirming your email…"}</h1>
        <p className={`mt-3 text-sm ${failed ? "text-rose-700" : "text-moss"}`}>{msg}</p>
        {!connected && (
          <p className="mt-3 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800">
            Supabase is not connected on this site yet.
          </p>
        )}
        {failed && (
          <div className="mt-6 flex flex-col gap-3">
            <Link href="/login" className="grad-btn rounded-full py-3 font-bold">
              Go to log in
            </Link>
            <Link href="/signup" className="font-bold text-clay-deep">
              Sign up again
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
