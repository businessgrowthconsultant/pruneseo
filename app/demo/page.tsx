"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { SiteNav, SiteFooter, DemoBadge, DispositionBadge } from "../../components/ui";
import { usePrune } from "../../lib/store";
import { countByDisposition, DISPOSITION_META, type Disposition } from "../../lib/disposition";

const ORDER: Disposition[] = ["Keep", "Enrich", "Merge", "Redirect", "Noindex-Draft", "Delete"];

export default function DemoPage() {
  const { products, results, approved, toggleApprove, approveAll, clearApprovals, applyApproved, applied, runScan, scanProgress, lastScanAt, store } = usePrune();
  const [filter, setFilter] = useState<Disposition | "All">("All");
  const counts = useMemo(() => countByDisposition(results), [results]);
  const shown = products.filter((p) => filter === "All" || results.get(p.id)?.disposition === filter);
  const appliedCount = Object.keys(applied).length;

  return (
    <div className="min-h-screen bg-gradient-to-b from-ink via-[#221040] to-ink">
      <SiteNav />
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-3xl font-black sm:text-4xl">Interactive demo — try the scan</h1>
            <p className="mt-2 max-w-2xl text-violet-200">This is the same scan engine the real app uses. The store below is sample data. Approve actions, apply them, and undo them — nothing here touches a real store.</p>
          </div>
          <DemoBadge />
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button onClick={runScan} disabled={scanProgress !== null} className="grad-btn rounded-full px-6 py-3 font-bold disabled:opacity-50">
            {scanProgress !== null ? `Scanning… ${scanProgress}%` : "▶ Run scan again"}
          </button>
          <span className="text-sm text-violet-300">Store: {store.name} ({store.platform}, {store.skus.toLocaleString()} SKUs) · Last scan: {lastScanAt}</span>
          {scanProgress !== null && (
            <div className="h-2 w-48 overflow-hidden rounded-full bg-white/10"><div className="h-full bg-gradient-to-r from-violet-500 to-fuchsia-500 transition-all" style={{ width: `${scanProgress}%` }} /></div>
          )}
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {ORDER.map((d) => (
            <button key={d} onClick={() => setFilter(filter === d ? "All" : d)} className={`rounded-2xl border p-4 text-left ${filter === d ? "border-fuchsia-400 bg-fuchsia-500/15" : "glass"}`}>
              <DispositionBadge d={d} />
              <p className="mt-2 text-2xl font-black">{counts[d]}</p>
              <p className="text-xs text-violet-300">products · click to filter</p>
            </button>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <span className="text-sm font-semibold">{approved.size} selected · {appliedCount} applied</span>
          <button onClick={() => approveAll(shown.filter((p) => results.get(p.id)?.disposition !== "Delete").map((p) => p.id))} className="rounded-full border border-white/20 bg-white/5 px-4 py-2 text-sm font-bold">Approve all shown</button>
          <button onClick={clearApprovals} className="rounded-full border border-white/20 bg-white/5 px-4 py-2 text-sm font-bold">Clear selection</button>
          <button onClick={applyApproved} disabled={approved.size === 0} className="grad-btn rounded-full px-5 py-2 text-sm font-bold disabled:opacity-50">Apply approved ({approved.size})</button>
          <Link href="/app/queue" className="rounded-full border border-fuchsia-400/50 px-5 py-2 text-sm font-bold text-fuchsia-300">Open the approve queue →</Link>
        </div>

        <div className="mt-6 overflow-x-auto rounded-3xl">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead>
              <tr className="bg-white/10">
                <th className="p-3">✓</th>
                <th className="p-3">Product</th>
                <th className="p-3">Clicks / Orders (90d)</th>
                <th className="p-3">Google</th>
                <th className="p-3">Action</th>
                <th className="p-3">Why — in plain words</th>
                <th className="p-3">State</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {shown.map((p) => {
                const r = results.get(p.id)!;
                return (
                  <tr key={p.id} className="bg-white/[.03] align-top">
                    <td className="p-3"><input type="checkbox" checked={approved.has(p.id)} onChange={() => toggleApprove(p.id)} aria-label={`Approve ${p.name}`} className="h-4 w-4 accent-fuchsia-500" /></td>
                    <td className="p-3"><p className="font-bold">{p.name}</p><p className="text-xs text-violet-400">{p.sku} · ${p.price}</p></td>
                    <td className="p-3">{p.clicks90d} clicks<br />{p.orders90d} orders · ${p.revenue90d.toLocaleString()}</td>
                    <td className="p-3">{p.indexStatus}<br /><span className="text-xs text-violet-400">{p.position > 0 ? `Pos. ${p.position.toFixed(1)}` : "Never ranked"}</span></td>
                    <td className="p-3"><DispositionBadge d={r.disposition} />{r.redirectToName && <p className="mt-1 text-xs text-sky-300">→ {r.redirectToName}</p>}</td>
                    <td className="p-3 max-w-xs"><p className="text-violet-200">{DISPOSITION_META[r.disposition].plain}</p><ul className="mt-1 list-disc pl-4 text-xs text-violet-300">{r.evidence.map((e, i) => <li key={i}>{e}</li>)}</ul></td>
                    <td className="p-3">{applied[p.id] ? <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs font-bold text-emerald-300">Applied: {applied[p.id]}</span> : <span className="text-xs text-violet-400">Not applied</span>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {shown.length === 0 && <p className="mt-6 text-center text-violet-300">No products with this action. Try another filter.</p>}
        <p className="mt-6 text-center text-sm text-violet-300">Delete never appears in this scan. Only you can choose Delete, one product at a time, after you confirm. <Link href="/signup" className="font-bold text-fuchsia-300">Start your free trial →</Link></p>
      </main>
      <SiteFooter />
    </div>
  );
}
