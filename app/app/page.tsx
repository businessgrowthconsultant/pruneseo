"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { DemoBadge, DispositionBadge } from "../../components/ui";
import { usePrune, money } from "../../lib/store";
import { countByDisposition, DISPOSITION_META, type Disposition } from "../../lib/disposition";
import { fetchAuditHistory, getCurrentUser, isSupabaseConfigured, type SavedAudit } from "../../lib/supabase";

const DonutChart = dynamic(() => import("../../components/Charts").then((m) => m.DonutChart), { ssr: false });
const MiniBarChart = dynamic(() => import("../../components/Charts").then((m) => m.MiniBarChart), { ssr: false });

const ORDER: Disposition[] = ["Keep", "Enrich", "Merge", "Redirect", "Noindex-Draft", "Delete"];
const COLORS: Record<Disposition, string> = { Keep: "#1E7A4C", Enrich: "#D97706", Merge: "#0F766E", Redirect: "#0284C7", "Noindex-Draft": "#78716C", Delete: "#DC2626" };

export default function Dashboard() {
  const { products, results, store, applied, history, runScan, scanProgress, lastScanAt, setCheckoutPlan } = usePrune();
  const counts = useMemo(() => countByDisposition(results), [results]);
  const totalClicks = products.reduce((s, p) => s + p.clicks90d, 0);
  const totalRevenue = products.reduce((s, p) => s + p.revenue90d, 0);
  const dead = products.filter((p) => p.clicks90d === 0 && p.orders90d === 0).length;
  const appliedCount = Object.keys(applied).length;
  const indexedNow = store.indexedTotal - Object.values(applied).filter((a) => a === "Redirect" || a === "Noindex-Draft" || a === "Delete").length * Math.max(1, Math.round(store.skus / 24));
  const donut = ORDER.filter((d) => counts[d] > 0).map((d) => ({ name: DISPOSITION_META[d].label, value: counts[d], fill: COLORS[d] }));
  const bar = ORDER.map((d) => ({ name: DISPOSITION_META[d].label, count: counts[d], fill: COLORS[d] }));
  const recent = history.slice(0, 6);

  // Real audit history for the signed-in user — never demo data.
  const [auditUser, setAuditUser] = useState<string | null>(null);
  const [auditUserChecked, setAuditUserChecked] = useState(false);
  const [audits, setAudits] = useState<SavedAudit[]>([]);
  const [trialDaysLeft, setTrialDaysLeft] = useState<number | null>(null);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const user = await getCurrentUser().catch(() => null);
      if (cancelled) return;
      setAuditUser(user?.email ?? null);
      setAuditUserChecked(true);
      // Trial days left from the real signup date — not a hardcoded number.
      if (user?.created_at) {
        const day = Math.floor((Date.now() - new Date(user.created_at).getTime()) / 86400000) + 1;
        setTrialDaysLeft(Math.max(0, 14 - Math.min(Math.max(day, 1), 14) + 1));
      }
      if (user) {
        const rows = await fetchAuditHistory(user.id).catch(() => []);
        if (!cancelled) setAudits(rows);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-black">Dashboard — {store.name}</h1>
          <p className="mt-1 text-moss">{store.platform} · {store.skus.toLocaleString()} SKUs · Sample of 24 products shown · Last scan: {lastScanAt}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={runScan} disabled={scanProgress !== null} className="grad-btn rounded-full px-5 py-2.5 text-sm font-bold disabled:opacity-50">{scanProgress !== null ? `Scanning… ${scanProgress}%` : "▶ Run scan"}</button>
          <Link href="/app/scan" className="rounded-full border border-sand bg-white px-5 py-2.5 text-sm font-bold">View full scan →</Link>
        </div>
      </div>
      {scanProgress !== null && <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-pine/10"><div className="h-full bg-pine transition-all" style={{ width: `${scanProgress}%` }} /></div>}

      <div className="mt-6 rounded-2xl border border-clay/40 bg-clay/10 p-4">
        {trialDaysLeft === null ? (
          <>
            <p className="font-bold">Start your 14-day free trial — all features, no card needed.</p>
            <p className="mt-1 text-sm text-moss">You are browsing the demo. Sign up and your trial starts on your signup day — the days left here are counted from your real account, not guessed.</p>
            <Link href="/signup" className="mt-3 inline-block rounded-full bg-white px-4 py-2 text-sm font-bold text-pine-deep">Start free trial</Link>
          </>
        ) : trialDaysLeft > 0 ? (
          <>
            <p className="font-bold">🎉 Your 14-day free trial is active — {trialDaysLeft} day{trialDaysLeft === 1 ? "" : "s"} left.</p>
            <p className="mt-1 text-sm text-moss">All features are on. No card needed. When the trial ends, pick a plan or stop — we never charge in secret.</p>
            <button onClick={() => setCheckoutPlan("growth")} className="mt-3 rounded-full bg-white px-4 py-2 text-sm font-bold text-pine-deep">See plans &amp; upgrade</button>
          </>
        ) : (
          <>
            <p className="font-bold">Your 14-day free trial has ended.</p>
            <p className="mt-1 text-sm text-moss">Pick a plan to keep using PruneSEO on your real stores. The demo stays free to browse.</p>
            <button onClick={() => setCheckoutPlan("growth")} className="mt-3 rounded-full bg-white px-4 py-2 text-sm font-bold text-pine-deep">See plans &amp; upgrade</button>
          </>
        )}
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { l: "Products in sample", v: String(products.length) },
          { l: "Google clicks (90 days)", v: totalClicks.toLocaleString() },
          { l: "Dead products (0 clicks, 0 orders)", v: `${dead}` },
          { l: "Revenue in sample (90 days)", v: money(totalRevenue) },
        ].map((s) => (
          <div key={s.l} className="glass rounded-3xl p-5"><p className="text-2xl font-black sm:text-3xl">{s.v}</p><p className="mt-1 text-sm text-moss">{s.l}</p></div>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { l: "Indexed pages now (store total)", v: indexedNow.toLocaleString() },
          { l: "Actions applied", v: String(appliedCount) },
          { l: "Still to approve", v: String(products.length - counts.Keep - appliedCount < 0 ? 0 : products.length - counts.Keep - appliedCount) },
          { l: "Products to keep", v: String(counts.Keep) },
        ].map((s) => (
          <div key={s.l} className="glass rounded-3xl p-5"><p className="text-2xl font-black sm:text-3xl">{s.v}</p><p className="mt-1 text-sm text-moss">{s.l}</p></div>
        ))}
      </div>

      {/* My website audits — real history for the signed-in user only. */}
      <div className="glass mt-6 rounded-3xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold">My website audits</h2>
          <Link href="/audit" className="grad-btn rounded-full px-4 py-2 text-sm font-bold">🔍 Run a new audit</Link>
        </div>
        {!isSupabaseConfigured ? (
          <p className="mt-3 text-sm text-amber-800">Login is not connected yet — Supabase is not set up on this site, so no audit history is saved. Audits still work on the <Link href="/audit" className="font-bold text-clay-deep">free audit page</Link>, but they are not stored.</p>
        ) : !auditUserChecked ? (
          <p className="mt-3 text-sm text-moss">Checking your account…</p>
        ) : !auditUser ? (
          <p className="mt-3 text-sm text-moss">You are not signed in. <Link href="/login" className="font-bold text-clay-deep">Log in</Link> to save your audits and see them here. Audits you run without logging in are not stored.</p>
        ) : audits.length === 0 ? (
          <p className="mt-3 text-sm text-moss">Signed in as <b>{auditUser}</b>. You have no saved audits yet — run one from the <Link href="/audit" className="font-bold text-clay-deep">free audit page</Link> and it will appear here.</p>
        ) : (
          <div>
            <p className="mt-2 text-sm text-moss">Signed in as <b>{auditUser}</b> · {audits.length} saved audit{audits.length === 1 ? "" : "s"} (newest first)</p>
            <ul className="mt-3 space-y-2">
              {audits.slice(0, 10).map((a) => (
                <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white p-3">
                  <div className="min-w-0">
                    <p className="break-all font-bold">{a.url}</p>
                    <p className="text-xs text-moss">{new Date(a.audited_at).toLocaleString()}{a.title ? ` · ${a.title.slice(0, 60)}` : ""}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-pine/10 px-3 py-1 text-sm font-black">{a.score}/100 · {a.grade}</span>
                    <Link href={`/audit?url=${encodeURIComponent(a.url)}`} className="rounded-full border border-sand px-3 py-1 text-sm font-bold">Audit again</Link>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="glass rounded-3xl p-6">
          <h2 className="text-lg font-bold">What to do with each product</h2>
          <p className="text-sm text-moss">One clear action per product — computed from clicks, sales, index status, and links.</p>
          <div className="mx-auto mt-2 h-64 max-w-sm"><DonutChart data={donut} /></div>
          <div className="mt-2 flex flex-wrap gap-2">{ORDER.map((d) => <span key={d} className="flex items-center gap-1.5 text-sm"><span className="h-3 w-3 rounded-full" style={{ background: COLORS[d] }} />{DISPOSITION_META[d].label}: <b>{counts[d]}</b></span>)}</div>
        </div>
        <div className="glass rounded-3xl p-6">
          <h2 className="text-lg font-bold">Actions per product</h2>
          <p className="text-sm text-moss">Most products in this sample need an action. That is normal for a big catalog.</p>
          <div className="mt-2 h-64"><MiniBarChart data={bar} /></div>
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="glass rounded-3xl p-6">
          <h2 className="text-lg font-bold">Top products to look at first</h2>
          <ul className="mt-3 space-y-3">
            {products.filter((p) => results.get(p.id)?.disposition !== "Keep").slice(0, 4).map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-3 rounded-2xl bg-white p-3">
                <div><p className="font-bold">{p.name}</p><p className="text-xs text-moss">{p.clicks90d} clicks · {p.orders90d} orders · {p.indexStatus}</p></div>
                <DispositionBadge d={results.get(p.id)!.disposition} />
              </li>
            ))}
          </ul>
          <Link href="/app/queue" className="mt-4 inline-block font-bold text-clay-deep">Go to the approve queue →</Link>
        </div>
        <div className="glass rounded-3xl p-6">
          <h2 className="text-lg font-bold">Recent actions</h2>
          {recent.length === 0 ? (
            <p className="mt-3 text-sm text-moss">No actions yet. Approve something in the queue and apply it — it will show up here, with an Undo button.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {recent.map((h) => (
                <li key={h.id} className="rounded-2xl bg-white p-3 text-sm"><b>{h.action}</b> — {h.productName}<br /><span className="text-xs text-moss">{h.time} · {h.detail}</span></li>
              ))}
            </ul>
          )}
          <Link href="/app/tracker" className="mt-4 inline-block font-bold text-clay-deep">See before / after tracking →</Link>
        </div>
      </div>
      <p className="mt-6 text-center text-xs text-moss"><DemoBadge /> All numbers on this page come from the 24-product demo set, scaled for {store.name}.</p>
    </div>
  );
}
