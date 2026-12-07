"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DISPOSITION_META, type Disposition } from "../lib/disposition";
import { PLANS } from "../lib/plans";
import { saveWaitlist, isSupabaseConfigured, getCurrentUser, signOutUser, signInWithGoogle } from "../lib/supabase";
import { usePrune } from "../lib/store";

/** "Continue with Google" button, shared by /login and /signup. */
export function GoogleButton({ label, disabled }: { label: string; disabled?: boolean }) {
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const go = async () => {
    if (busy) return;
    setBusy(true);
    setMsg("");
    const err = await signInWithGoogle();
    setBusy(false);
    // No error means the browser is leaving for Google — nothing more to do.
    if (err) setMsg(err);
  };
  return (
    <div>
      <button
        type="button"
        onClick={() => void go()}
        disabled={disabled || busy}
        className="flex w-full items-center justify-center gap-2 rounded-full border border-sand bg-white py-3 font-bold shadow-sm transition hover:bg-cream disabled:opacity-50"
      >
        <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
          <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.5 6.1 29.5 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z" />
          <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.5 6.1 29.5 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
          <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
          <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z" />
        </svg>
        {busy ? "Opening Google…" : label}
      </button>
      {msg && <p className="mt-2 text-sm text-rose-700">{msg}</p>}
      <p className="mt-2 text-center text-xs text-moss">
        Google sign-in needs the Google provider turned on in Supabase Auth settings. If it is off, Google will show an error instead.
      </p>
    </div>
  );
}

export function DemoBadge({ light = false }: { light?: boolean }) {
  void light; // Same warm amber on light and dark surfaces — one honest label.
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
      <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
      Demo store — sample data, not a real client
    </span>
  );
}

export function DispositionBadge({ d }: { d: Disposition }) {
  return <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${DISPOSITION_META[d].badge}`}>{DISPOSITION_META[d].label}</span>;
}

export function SiteNav() {
  const [open, setOpen] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const router = useRouter();
  useEffect(() => {
    getCurrentUser().then((u) => setUserEmail(u?.email ?? null)).catch(() => setUserEmail(null));
  }, []);
  const logOut = async () => {
    await signOutUser();
    setUserEmail(null);
    router.push("/login");
  };
  const mobileLinks = [
    { h: "/audit", l: "🔍 Free Website Audit" },
    { h: "/#how", l: "How it works" },
    { h: "/#compare", l: "Why PruneSEO" },
    { h: "/pricing", l: "Pricing" },
    { h: "/demo", l: "Live demo" },
    { h: "/#faq", l: "FAQ" },
    { h: "/app", l: "Open the app" },
    ...(userEmail ? [] : [{ h: "/login", l: "Log in" }]),
  ];
  return (
    <header className="sticky top-0 z-40 border-b border-sand bg-paper/90 backdrop-blur-xl">
      <div className="hidden border-b border-sand bg-white md:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 text-xs font-semibold text-moss sm:px-6">
          <span>✂️ Let&apos;s prune something amazing!</span>
          <span>Free website audit · 14-day free trial · No card needed</span>
        </div>
      </div>
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-pine text-lg font-black text-white">✂️</span>
          <span className="text-xl font-black tracking-tight">Prune<span className="grad-text">SEO</span></span>
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-medium text-moss md:flex">
          <Link href="/audit" className="font-bold text-clay-deep hover:text-pine">Free Website Audit</Link>
          <Link href="/#how" className="hover:text-pine">How it works</Link>
          <Link href="/#compare" className="hover:text-pine">Why PruneSEO</Link>
          <Link href="/pricing" className="hover:text-pine">Pricing</Link>
          <Link href="/demo" className="hover:text-pine">Live demo</Link>
          <Link href="/#faq" className="hover:text-pine">FAQ</Link>
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          {userEmail ? (
            <>
              <span className="max-w-44 truncate rounded-full border border-sand bg-white px-3 py-2 text-xs font-bold text-moss" title={userEmail}>{userEmail}</span>
              <button onClick={() => void logOut()} className="rounded-full border border-sand bg-white px-4 py-2 text-sm font-semibold hover:bg-cream">Log out</button>
            </>
          ) : (
            <Link href="/login" className="rounded-full px-4 py-2 text-sm font-semibold text-moss hover:text-pine">Log in</Link>
          )}
          <Link href="/app" className="grad-btn rounded-full px-4 py-2 text-sm font-bold text-white shadow-lg shadow-pine/25">Open the app</Link>
        </div>
        <button onClick={() => setOpen(!open)} className="rounded-lg border border-sand px-3 py-2 text-sm md:hidden" aria-label="Menu">☰</button>
      </div>
      {open && (
        <div className="space-y-1 border-t border-sand px-4 py-3 text-sm md:hidden">
          {mobileLinks.map((x) => (
            <Link key={x.h} href={x.h} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2 hover:bg-pine/5">{x.l}</Link>
          ))}
          {userEmail && (
            <button onClick={() => { setOpen(false); void logOut(); }} className="block w-full rounded-lg px-3 py-2 text-left font-semibold hover:bg-pine/5">
              Log out ({userEmail})
            </button>
          )}
        </div>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-pine-deep text-[#C9D8EA]">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-4 sm:px-6">
        <div>
          <p className="text-lg font-black text-white">Prune<span className="text-straw">SEO</span></p>
          <p className="mt-2 text-sm">Find dead products. Keep what ranks. Grow what sells.</p>
          <p className="mt-3 text-xs text-[#8FA8C4]">Demo data is sample data only. Real Google, Shopify, and WooCommerce connections need your own keys.</p>
        </div>
        <div>
          <p className="font-bold uppercase tracking-widest text-straw">Product</p>
          <ul className="mt-2 space-y-1 text-sm">
            <li><Link href="/audit" className="hover:text-white">Free website audit</Link></li>
            <li><Link href="/demo" className="hover:text-white">Live demo</Link></li>
            <li><Link href="/pricing" className="hover:text-white">Pricing</Link></li>
            <li><Link href="/app" className="hover:text-white">Dashboard</Link></li>
            <li><Link href="/app/report" className="hover:text-white">White-label report</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-bold uppercase tracking-widest text-straw">Who it is for</p>
          <ul className="mt-2 space-y-1 text-sm">
            <li>SEO agencies</li>
            <li>Shopify stores</li>
            <li>WooCommerce stores</li>
            <li>Stores with 500–10,000 products</li>
          </ul>
        </div>
        <div>
          <p className="font-bold uppercase tracking-widest text-straw">Start</p>
          <ul className="mt-2 space-y-1 text-sm">
            <li><Link href="/signup" className="hover:text-white">14-day free trial</Link></li>
            <li><Link href="/login" className="hover:text-white">Log in</Link></li>
            <li><Link href="/#faq" className="hover:text-white">FAQ</Link></li>
          </ul>
          <p className="mt-5 inline-flex h-28 w-28 items-center justify-center rounded-full border-2 border-dashed border-straw/70 p-3 text-center text-xs font-bold leading-snug text-straw">
            Prune with care, keep what ranks.
          </p>
        </div>
      </div>
      <p className="border-t border-white/10 py-4 text-center text-xs text-[#8FA8C4]">© 2026 PruneSEO. No card needed for the free trial.</p>
    </footer>
  );
}

export function CheckoutModal() {
  const { checkoutPlan, setCheckoutPlan } = usePrune();
  const [email, setEmail] = useState("");
  const [done, setDone] = useState<"supabase" | "local" | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (!checkoutPlan) return null;
  const plan = PLANS.find((p) => p.id === checkoutPlan);
  const submit = async () => {
    if (busy) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError("Please enter a real email address."); return; }
    setError("");
    setBusy(true);
    const where = await saveWaitlist(email, plan?.name, "checkout-interest");
    setBusy(false);
    if (where === "error") { setError("Could not save your email. Please try again."); return; }
    setDone(where);
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" role="dialog" aria-modal="true">
      <div className="glass-strong w-full max-w-md rounded-2xl p-6 shadow-2xl">
        <div className="flex items-start justify-between">
          <h3 className="text-xl font-bold">{plan ? `${plan.name} — $${plan.monthly}/month` : "Start your free trial"}</h3>
          <button onClick={() => { setCheckoutPlan(null); setDone(null); setEmail(""); }} className="rounded-lg border border-sand px-2 py-1 text-sm" aria-label="Close">✕</button>
        </div>
        {done ? (
          <div className="mt-4">
            <p className="rounded-xl bg-emerald-100 border border-emerald-300 p-4 text-emerald-800">
              Thank you! We saved your email. We will email you when billing opens — your 14-day free trial starts then. No payment today.
            </p>
            <p className="mt-2 text-xs text-moss">{done === "supabase" ? "Saved to Supabase." : "Saved locally (demo mode — Supabase is not connected yet)."} No Stripe payment is live yet.</p>
            <button onClick={() => { setCheckoutPlan(null); setDone(null); setEmail(""); }} className="grad-btn mt-4 w-full rounded-full py-2.5 font-bold">Done</button>
          </div>
        ) : (
          <div className="mt-4">
            <p className="text-sm text-moss">Billing is not live yet. Leave your email and we will email you when your 14-day free trial can start. No card. No payment today.</p>
            <label className="mt-4 block text-sm font-semibold">Work email</label>
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="you@agency.com" onKeyDown={(e) => { if (e.key === "Enter") void submit(); }} className="mt-1 w-full rounded-xl border border-sand bg-white px-3 py-2.5 outline-none focus:border-clay" />
            {error && <p className="mt-2 text-sm text-rose-700">{error}</p>}
            <button onClick={() => void submit()} disabled={busy} className="grad-btn mt-4 w-full rounded-full py-2.5 font-bold disabled:opacity-50">{busy ? "Saving…" : "Notify me when billing opens"}</button>
            <p className="mt-2 text-center text-xs text-moss">Supabase {isSupabaseConfigured ? "connected" : "not connected — demo mode saves locally"}.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export function WaitlistForm({ source = "landing", dark = false }: { source?: string; dark?: boolean }) {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [isError, setIsError] = useState(false);
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    if (busy) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setIsError(true); setMsg("Please enter a real email address."); return; }
    setBusy(true);
    setIsError(false);
    setMsg("");
    const where = await saveWaitlist(email, undefined, source);
    setBusy(false);
    if (where === "error") {
      setIsError(true);
      setMsg("Could not save your email. Please try again.");
      return;
    }
    setIsError(false);
    setMsg(where === "supabase" ? "You are on the list! We saved your email in Supabase." : "You are on the list! Saved locally (demo mode — Supabase is not connected yet).");
  };
  return (
    <div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          type="email"
          placeholder="Your work email"
          onKeyDown={(e) => { if (e.key === "Enter") void submit(); }}
          className={dark
            ? "flex-1 rounded-full border border-white/40 bg-white/10 px-4 py-3 text-white outline-none placeholder:text-white/60 focus:border-white"
            : "flex-1 rounded-full border border-sand bg-white px-4 py-3 outline-none placeholder:text-moss/60 focus:border-clay"}
        />
        <button onClick={() => void submit()} disabled={busy} className="grad-btn rounded-full px-6 py-3 font-bold shadow-lg shadow-pine/25 disabled:opacity-50">
          {busy ? "Joining…" : "Join the waitlist"}
        </button>
      </div>
      {msg && <p className={`mt-2 text-sm ${isError ? "text-rose-700" : dark ? "text-white/85" : "text-emerald-700"}`}>{msg}</p>}
    </div>
  );
}
