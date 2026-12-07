"use client";

import { useState } from "react";
import Link from "next/link";
import { DISPOSITION_META, type Disposition } from "../lib/disposition";
import { PLANS } from "../lib/plans";
import { saveWaitlist, isSupabaseConfigured } from "../lib/supabase";
import { usePrune } from "../lib/store";

export function DemoBadge({ light = false }: { light?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${light ? "border-amber-400/50 bg-amber-400/10 text-amber-700" : "border-amber-400/40 bg-amber-400/10 text-amber-300"}`}>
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
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-ink/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-lg font-black">✂️</span>
          <span className="text-xl font-black tracking-tight">Prune<span className="grad-text">SEO</span></span>
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-medium text-violet-200 md:flex">
          <Link href="/audit" className="font-bold text-fuchsia-300 hover:text-white">Free Website Audit</Link>
          <Link href="/#how" className="hover:text-white">How it works</Link>
          <Link href="/#compare" className="hover:text-white">Why PruneSEO</Link>
          <Link href="/pricing" className="hover:text-white">Pricing</Link>
          <Link href="/demo" className="hover:text-white">Live demo</Link>
          <Link href="/#faq" className="hover:text-white">FAQ</Link>
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          <Link href="/login" className="rounded-full px-4 py-2 text-sm font-semibold text-violet-200 hover:text-white">Log in</Link>
          <Link href="/app" className="grad-btn rounded-full px-4 py-2 text-sm font-bold text-white shadow-lg shadow-fuchsia-900/50">Open the app</Link>
        </div>
        <button onClick={() => setOpen(!open)} className="rounded-lg border border-white/15 px-3 py-2 text-sm md:hidden" aria-label="Menu">☰</button>
      </div>
      {open && (
        <div className="space-y-1 border-t border-white/10 px-4 py-3 text-sm md:hidden">
          {[{ h: "/audit", l: "🔍 Free Website Audit" }, { h: "/#how", l: "How it works" }, { h: "/#compare", l: "Why PruneSEO" }, { h: "/pricing", l: "Pricing" }, { h: "/demo", l: "Live demo" }, { h: "/#faq", l: "FAQ" }, { h: "/login", l: "Log in" }, { h: "/app", l: "Open the app" }].map((x) => (
            <Link key={x.h} href={x.h} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2 hover:bg-white/10">{x.l}</Link>
          ))}
        </div>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-white/10 bg-black/30">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-4 sm:px-6">
        <div>
          <p className="text-lg font-black">Prune<span className="grad-text">SEO</span></p>
          <p className="mt-2 text-sm text-violet-300">Find dead products. Keep what ranks. Grow what sells.</p>
          <p className="mt-3 text-xs text-violet-400">Demo data is sample data only. Real Google, Shopify, and WooCommerce connections need your own keys.</p>
        </div>
        <div>
          <p className="font-bold">Product</p>
          <ul className="mt-2 space-y-1 text-sm text-violet-300">
            <li><Link href="/audit" className="hover:text-white">Free website audit</Link></li>
            <li><Link href="/demo" className="hover:text-white">Live demo</Link></li>
            <li><Link href="/pricing" className="hover:text-white">Pricing</Link></li>
            <li><Link href="/app" className="hover:text-white">Dashboard</Link></li>
            <li><Link href="/app/report" className="hover:text-white">White-label report</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-bold">Who it is for</p>
          <ul className="mt-2 space-y-1 text-sm text-violet-300">
            <li>SEO agencies</li>
            <li>Shopify stores</li>
            <li>WooCommerce stores</li>
            <li>Stores with 500–10,000 products</li>
          </ul>
        </div>
        <div>
          <p className="font-bold">Start</p>
          <ul className="mt-2 space-y-1 text-sm text-violet-300">
            <li><Link href="/signup" className="hover:text-white">14-day free trial</Link></li>
            <li><Link href="/login" className="hover:text-white">Log in</Link></li>
            <li><Link href="/#faq" className="hover:text-white">FAQ</Link></li>
          </ul>
        </div>
      </div>
      <p className="border-t border-white/10 py-4 text-center text-xs text-violet-400">© 2026 PruneSEO. No card needed for the free trial.</p>
    </footer>
  );
}

export function CheckoutModal() {
  const { checkoutPlan, setCheckoutPlan } = usePrune();
  const [email, setEmail] = useState("");
  const [done, setDone] = useState<"supabase" | "local" | null>(null);
  const [error, setError] = useState("");
  if (!checkoutPlan) return null;
  const plan = PLANS.find((p) => p.id === checkoutPlan);
  const submit = async () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError("Please enter a real email address."); return; }
    setError("");
    const where = await saveWaitlist(email, plan?.name, "checkout-interest");
    setDone(where === "error" ? "local" : where);
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" role="dialog" aria-modal="true">
      <div className="glass-strong w-full max-w-md rounded-2xl p-6 shadow-2xl">
        <div className="flex items-start justify-between">
          <h3 className="text-xl font-bold">{plan ? `${plan.name} — $${plan.monthly}/month` : "Start your free trial"}</h3>
          <button onClick={() => { setCheckoutPlan(null); setDone(null); setEmail(""); }} className="rounded-lg border border-white/15 px-2 py-1 text-sm" aria-label="Close">✕</button>
        </div>
        {done ? (
          <div className="mt-4">
            <p className="rounded-xl bg-emerald-500/15 border border-emerald-500/40 p-4 text-emerald-200">
              Thank you! We saved your email. We will email you when billing opens — your 14-day free trial starts then. No payment today.
            </p>
            <p className="mt-2 text-xs text-violet-300">{done === "supabase" ? "Saved to Supabase." : "Saved locally (demo mode — Supabase is not connected yet)."} No Stripe payment is live yet.</p>
            <button onClick={() => { setCheckoutPlan(null); setDone(null); setEmail(""); }} className="grad-btn mt-4 w-full rounded-full py-2.5 font-bold">Done</button>
          </div>
        ) : (
          <div className="mt-4">
            <p className="text-sm text-violet-200">Billing is not live yet. Leave your email and we will email you when your 14-day free trial can start. No card. No payment today.</p>
            <label className="mt-4 block text-sm font-semibold">Work email</label>
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="you@agency.com" className="mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 outline-none focus:border-fuchsia-400" />
            {error && <p className="mt-2 text-sm text-rose-300">{error}</p>}
            <button onClick={submit} className="grad-btn mt-4 w-full rounded-full py-2.5 font-bold">Notify me when billing opens</button>
            <p className="mt-2 text-center text-xs text-violet-300">Supabase {isSupabaseConfigured ? "connected" : "not connected — demo mode saves locally"}.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export function WaitlistForm({ source = "landing" }: { source?: string }) {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const submit = async () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setMsg("Please enter a real email address."); return; }
    const where = await saveWaitlist(email, undefined, source);
    setMsg(where === "supabase" ? "You are on the list! We saved your email in Supabase." : "You are on the list! Saved locally (demo mode — Supabase is not connected yet).");
  };
  return (
    <div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="Your work email" className="flex-1 rounded-full border border-white/20 bg-white/10 px-4 py-3 outline-none placeholder:text-violet-300 focus:border-fuchsia-400" />
        <button onClick={submit} className="grad-btn rounded-full px-6 py-3 font-bold shadow-lg shadow-fuchsia-900/50">Join the waitlist</button>
      </div>
      {msg && <p className="mt-2 text-sm text-emerald-300">{msg}</p>}
    </div>
  );
}
