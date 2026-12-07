"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { DemoBadge, CheckoutModal } from "../../components/ui";
import { usePrune } from "../../lib/store";
import { DEMO_STORES } from "../../lib/demo-data";
import { getCurrentUser, isSupabaseConfigured, signOutUser } from "../../lib/supabase";

const NAV = [
  { href: "/app", label: "📊 Dashboard" },
  { href: "/audit", label: "🌐 Website audit" },
  { href: "/app/scan", label: "🔍 Scan" },
  { href: "/app/queue", label: "✅ Approve queue" },
  { href: "/app/tracker", label: "📈 Tracker" },
  { href: "/app/stores", label: "🏬 Stores" },
  { href: "/app/report", label: "📄 Report" },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { store, setStore, setCheckoutPlan } = usePrune();
  const [open, setOpen] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  useEffect(() => {
    getCurrentUser().then((u) => setUserEmail(u?.email ?? null)).catch(() => setUserEmail(null));
  }, []);
  const logOut = async () => {
    await signOutUser();
    setUserEmail(null);
    router.push("/login");
  };
  return (
    <div className="min-h-screen bg-gradient-to-b from-ink via-[#221040] to-ink">
      <CheckoutModal />
      <header className="sticky top-0 z-40 border-b border-white/10 bg-ink/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button onClick={() => setOpen(!open)} className="rounded-lg border border-white/15 px-3 py-2 text-sm lg:hidden" aria-label="Menu">☰</button>
            <Link href="/" className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-lg font-black">✂️</span>
              <span className="text-lg font-black">Prune<span className="grad-text">SEO</span></span>
            </Link>
            <span className="hidden rounded-full border border-emerald-400/40 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-bold text-emerald-300 sm:inline-block">14-day trial · Day 1 of 14</span>
          </div>
          <div className="flex items-center gap-2">
            <label className="sr-only" htmlFor="store-switch">Active store</label>
            <select id="store-switch" value={store.id} onChange={(e) => setStore(e.target.value)} className="rounded-full border border-white/15 bg-white/5 px-3 py-2 text-sm font-semibold outline-none">
              {DEMO_STORES.map((s) => <option key={s.id} value={s.id} className="bg-ink">{s.name} — {s.platform}</option>)}
            </select>
            <button onClick={() => setCheckoutPlan("growth")} className="grad-btn hidden rounded-full px-4 py-2 text-sm font-bold sm:block">Upgrade</button>
            {userEmail ? (
              <span className="flex items-center gap-2">
                <span className="hidden max-w-40 truncate rounded-full border border-emerald-400/40 bg-emerald-500/10 px-3 py-2 text-xs font-bold text-emerald-300 sm:inline-block" title={userEmail}>{userEmail}</span>
                <button onClick={() => void logOut()} className="rounded-full border border-white/20 px-3 py-2 text-sm font-semibold">Log out</button>
              </span>
            ) : (
              <Link href="/login" className="rounded-full border border-white/20 px-3 py-2 text-sm font-semibold">Log in</Link>
            )}
          </div>
        </div>
        <nav className={`border-t border-white/10 px-4 sm:px-6 ${open ? "block" : "hidden"} lg:block`}>
          <div className="mx-auto flex max-w-7xl flex-col gap-1 py-2 lg:flex-row lg:gap-2">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className={`rounded-full px-4 py-2 text-sm font-semibold ${pathname === n.href ? "bg-fuchsia-600 text-white" : "text-violet-200 hover:bg-white/10"}`}>{n.label}</Link>
            ))}
            <span className="ml-auto hidden items-center lg:flex"><DemoBadge /></span>
          </div>
        </nav>
      </header>
      {!isSupabaseConfigured && (
        <div className="border-b border-amber-400/30 bg-amber-400/10 px-4 py-2 text-center text-xs font-semibold text-amber-200">
          DEMO MODE — Supabase is not connected. Login is not connected yet, and all data below is sample data stored in your browser only. Connect Supabase + your own Google/Shopify/WooCommerce keys for real stores. The free website audit still works — it fetches live pages.
        </div>
      )}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
