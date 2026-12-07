"use client";

import dynamic from "next/dynamic";
import { useMemo } from "react";
import { DemoBadge } from "../../../components/ui";
import { usePrune } from "../../../lib/store";

const TrackerChartsInner = dynamic(() => import("../../../components/TrackerCharts"), { ssr: false });

export default function TrackerPage() {
  const { store, applied, products, results } = usePrune();

  const data = useMemo(() => {
    const prunedCount = Object.values(applied).filter((a) => a === "Redirect" || a === "Noindex-Draft" || a === "Delete").length;
    const keptCount = Object.values(applied).filter((a) => a === "Keep" || a === "Enrich" || a === "Merge").length;
    const perItem = Math.max(1, Math.round(store.skus / 24));
    const baseIndexed = store.indexedTotal;
    const baseClicks = store.clicksTotal90d / 13; // weekly average from 90 days
    // 8 weeks: first 4 baseline (before), then clean-up starts week 5; applied items shift the numbers.
    return Array.from({ length: 8 }, (_, i) => {
      const week = i + 1;
      const after = week >= 5;
      const progress = after ? (week - 4) / 4 : 0;
      const prunedSoFar = Math.round(prunedCount * perItem * progress);
      const indexed = baseIndexed - prunedSoFar;
      // Redirects recover some traffic; noindex/draft cuts crawl waste, clicks on kept pages rise slightly.
      const clicks = Math.round(baseClicks * (1 + (after ? 0.02 * progress + prunedCount * 0.004 * progress : 0)));
      return { week: `Week ${week}`, indexed, clicks, pruned: prunedSoFar, kept: keptCount };
    });
  }, [store, applied]);

  const current = data[data.length - 1];
  const baseline = data[3];
  const indexedChange = baseline.indexed - current.indexed;
  const clicksChange = Math.round(((current.clicks - baseline.clicks) / baseline.clicks) * 100);
  const prunedTotal = Object.values(applied).filter((a) => a === "Redirect" || a === "Noindex-Draft" || a === "Delete").length;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-black">Tracker — before / after</h1>
          <p className="mt-1 max-w-2xl text-violet-300">Weeks 1–4 are the baseline, before the clean-up. Weeks 5–8 show what happens after you apply actions. The numbers move when you apply or undo items in the queue.</p>
        </div>
        <DemoBadge />
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { l: "Indexed pages — Week 4 (before)", v: baseline.indexed.toLocaleString() },
          { l: "Indexed pages — Week 8 (now)", v: current.indexed.toLocaleString() },
          { l: "Indexed pages removed", v: `−${indexedChange.toLocaleString()}`, sub: `${prunedTotal} demo products pruned × store scale` },
          { l: "Weekly Google clicks change", v: `${clicksChange >= 0 ? "+" : ""}${clicksChange}%`, sub: "Projected from redirects + cleaner crawl" },
        ].map((s) => (
          <div key={s.l} className="glass rounded-3xl p-5">
            <p className="text-2xl font-black">{s.v}</p>
            <p className="mt-1 text-sm text-violet-300">{s.l}</p>
            {s.sub && <p className="text-xs text-violet-400">{s.sub}</p>}
          </div>
        ))}
      </div>

      <div className="glass mt-6 rounded-3xl p-6">
        <h2 className="text-lg font-bold">Indexed pages, week by week</h2>
        <p className="text-sm text-violet-300">Fewer indexed pages is good here — it means the dead pages are gone and Google can focus on the good ones.</p>
        <div className="mt-4 h-72"><TrackerChartsInner data={data} kind="indexed" /></div>
      </div>
      <div className="glass mt-4 rounded-3xl p-6">
        <h2 className="text-lg font-bold">Weekly Google clicks, week by week</h2>
        <p className="text-sm text-violet-300">Clicks on the kept products should rise as Google spends less time on dead pages and redirects send old traffic to live products.</p>
        <div className="mt-4 h-72"><TrackerChartsInner data={data} kind="clicks" /></div>
      </div>
      <div className="glass mt-4 rounded-3xl p-6">
        <h2 className="text-lg font-bold">Products pruned vs kept</h2>
        <p className="text-sm text-violet-300">Pruned = Redirect, Noindex/Draft, or Delete applied. Kept = Keep, Enrich, or Merge applied.</p>
        <div className="mt-4 h-72"><TrackerChartsInner data={data} kind="pruned" /></div>
      </div>

      <div className="mt-6 overflow-x-auto rounded-3xl">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead><tr className="bg-white/10"><th className="p-3">Week</th><th className="p-3">Indexed pages</th><th className="p-3">Weekly clicks</th><th className="p-3">Pages pruned so far</th></tr></thead>
          <tbody className="divide-y divide-white/10">
            {data.map((d) => (
              <tr key={d.week} className="bg-white/[.03]"><td className="p-3 font-bold">{d.week}{d.week === "Week 4" ? " (baseline)" : ""}{d.week === "Week 8" ? " (now)" : ""}</td><td className="p-3">{d.indexed.toLocaleString()}</td><td className="p-3">{d.clicks.toLocaleString()}</td><td className="p-3">{d.pruned.toLocaleString()}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-sm text-violet-300">These are demo numbers, scaled from the 24-product sample for {store.name}. A real store shows real Search Console numbers here after you connect Google.</p>
    </div>
  );
}
