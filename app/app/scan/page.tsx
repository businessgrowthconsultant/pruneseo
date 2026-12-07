"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { DemoBadge, DispositionBadge } from "../../../components/ui";
import { usePrune } from "../../../lib/store";
import { countByDisposition, DISPOSITION_META, type Disposition } from "../../../lib/disposition";

const ORDER: Disposition[] = ["Keep", "Enrich", "Merge", "Redirect", "Noindex-Draft", "Delete"];

export default function ScanPage() {
  const { products, results, approved, toggleApprove, approveAll, clearApprovals, applyApproved, applied, runScan, scanProgress, store } = usePrune();
  const [filter, setFilter] = useState<Disposition | "All">("All");
  const [query, setQuery] = useState("");
  const counts = useMemo(() => countByDisposition(results), [results]);
  const shown = products.filter((p) => {
    if (filter !== "All" && results.get(p.id)?.disposition !== filter) return false;
    if (query && !p.name.toLowerCase().includes(query.toLowerCase()) && !p.sku.toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  });

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-black">Scan — {store.name}</h1>
          <p className="mt-1 text-violet-300">Google clicks + sales + links, joined for every product. One clear action per product, with the reason.</p>
        </div>
        <DemoBadge />
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name or SKU…" className="w-full max-w-xs rounded-full border border-white/15 bg-white/5 px-4 py-2.5 outline-none placeholder:text-violet-300 focus:border-fuchsia-400 sm:w-auto" />
        <select value={filter} onChange={(e) => setFilter(e.target.value as Disposition | "All")} className="rounded-full border border-white/15 bg-white/5 px-4 py-2.5 outline-none">
          <option value="All" className="bg-ink">All actions ({products.length})</option>
          {ORDER.map((d) => <option key={d} value={d} className="bg-ink">{DISPOSITION_META[d].label} ({counts[d]})</option>)}
        </select>
        <button onClick={runScan} disabled={scanProgress !== null} className="grad-btn rounded-full px-5 py-2.5 text-sm font-bold disabled:opacity-50">{scanProgress !== null ? `Scanning… ${scanProgress}%` : "▶ Run scan"}</button>
      </div>
      {scanProgress !== null && <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-white/10"><div className="h-full bg-gradient-to-r from-violet-500 to-fuchsia-500 transition-all" style={{ width: `${scanProgress}%` }} /></div>}

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <span className="text-sm font-semibold">{approved.size} selected</span>
        <button onClick={() => approveAll(shown.map((p) => p.id))} className="rounded-full border border-white/20 bg-white/5 px-4 py-2 text-sm font-bold">Approve all shown</button>
        <button onClick={clearApprovals} className="rounded-full border border-white/20 bg-white/5 px-4 py-2 text-sm font-bold">Clear</button>
        <button onClick={applyApproved} disabled={approved.size === 0} className="grad-btn rounded-full px-5 py-2 text-sm font-bold disabled:opacity-50">Apply approved ({approved.size})</button>
        <Link href="/app/queue" className="font-bold text-fuchsia-300">Review in the queue →</Link>
      </div>

      <div className="mt-5 overflow-x-auto rounded-3xl">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead>
            <tr className="bg-white/10">
              <th className="p-3">✓</th><th className="p-3">Product</th><th className="p-3">Clicks</th><th className="p-3">Impr.</th><th className="p-3">Pos.</th><th className="p-3">Google</th><th className="p-3">Orders</th><th className="p-3">Revenue</th><th className="p-3">Links</th><th className="p-3">Words</th><th className="p-3">Action</th><th className="p-3">Why</th><th className="p-3">State</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {shown.map((p) => {
              const r = results.get(p.id)!;
              return (
                <tr key={p.id} className="bg-white/[.03] align-top">
                  <td className="p-3"><input type="checkbox" checked={approved.has(p.id)} onChange={() => toggleApprove(p.id)} aria-label={`Approve ${p.name}`} className="h-4 w-4 accent-fuchsia-500" /></td>
                  <td className="p-3"><p className="font-bold">{p.name}</p><p className="text-xs text-violet-400">{p.sku} · ${p.price} · {p.url}</p></td>
                  <td className="p-3">{p.clicks90d}</td>
                  <td className="p-3">{p.impressions90d.toLocaleString()}</td>
                  <td className="p-3">{p.position > 0 ? p.position.toFixed(1) : "—"}</td>
                  <td className="p-3">{p.indexStatus}</td>
                  <td className="p-3">{p.orders90d}</td>
                  <td className="p-3">${p.revenue90d.toLocaleString()}</td>
                  <td className="p-3">{p.internalLinks} in · {p.backlinks} out</td>
                  <td className="p-3">{p.descWords}</td>
                  <td className="p-3"><DispositionBadge d={r.disposition} />{r.redirectToName && <p className="mt-1 text-xs text-sky-300">→ {r.redirectToName}</p>}</td>
                  <td className="p-3 max-w-[220px]"><ul className="list-disc pl-4 text-xs text-violet-300">{r.evidence.map((e, i) => <li key={i}>{e}</li>)}</ul></td>
                  <td className="p-3">{applied[p.id] ? <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs font-bold text-emerald-300">Applied</span> : <span className="text-xs text-violet-400">Pending</span>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {shown.length === 0 && <p className="mt-6 text-center text-violet-300">No products match. Clear the search or filter.</p>}
    </div>
  );
}
