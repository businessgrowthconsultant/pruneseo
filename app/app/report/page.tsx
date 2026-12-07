"use client";

import { useMemo, useState } from "react";
import { DemoBadge, DispositionBadge } from "../../../components/ui";
import { usePrune } from "../../../lib/store";
import { countByDisposition, DISPOSITION_META, type Disposition } from "../../../lib/disposition";

const ORDER: Disposition[] = ["Keep", "Enrich", "Merge", "Redirect", "Noindex-Draft", "Delete"];

export default function ReportPage() {
  const { products, results, store, applied, agencyName, setAgencyName } = usePrune();
  const [showLogo, setShowLogo] = useState(true);
  const counts = useMemo(() => countByDisposition(results), [results]);
  const appliedCount = Object.keys(applied).length;
  const dead = products.filter((p) => p.clicks90d === 0 && p.orders90d === 0).length;
  const today = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

  const downloadCsv = () => {
    const header = "Product,SKU,Price,Clicks 90d,Impressions 90d,Avg position,Index status,Orders 90d,Revenue 90d,Internal links,Description words,Disposition,Redirect target,Applied\n";
    const rows = products.map((p) => {
      const r = results.get(p.id)!;
      const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
      return [esc(p.name), p.sku, p.price, p.clicks90d, p.impressions90d, p.position || "", esc(p.indexStatus), p.orders90d, p.revenue90d, p.internalLinks, p.descWords, r.disposition, esc(r.redirectToName ?? ""), applied[p.id] ?? ""].join(",");
    }).join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pruneseo-report-${store.id}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="no-print flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-black">White-label report</h1>
          <p className="mt-1 max-w-2xl text-moss">A clean report you can send to a client. Put your agency name on it, print it, or download the CSV. Available on the Agency plan.</p>
        </div>
        <DemoBadge />
      </div>

      <div className="no-print mt-5 flex flex-wrap items-center gap-3">
        <label className="text-sm font-semibold">Agency name on the report</label>
        <input value={agencyName} onChange={(e) => setAgencyName(e.target.value)} className="rounded-full border border-sand bg-white px-4 py-2.5 outline-none focus:border-clay" />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={showLogo} onChange={(e) => setShowLogo(e.target.checked)} className="h-4 w-4 accent-clay" /> Show logo mark</label>
        <button onClick={downloadCsv} className="grad-btn rounded-full px-5 py-2.5 text-sm font-bold">⬇ Download CSV</button>
        <button onClick={() => window.print()} className="rounded-full border border-sand bg-white px-5 py-2.5 text-sm font-bold">🖨 Print / save as PDF</button>
      </div>

      <div className="print-card glass mt-6 rounded-3xl p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            {showLogo ? (
              <p className="text-2xl font-black">{agencyName}</p>
            ) : (
              <p className="text-2xl font-black">Catalog SEO Clean-up Report</p>
            )}
            <p className="text-sm text-moss">{showLogo ? "Catalog SEO Clean-up Report" : `Prepared for ${store.name}`}</p>
          </div>
          <div className="text-right text-sm">
            <p><b>Store:</b> {store.name} ({store.platform})</p>
            <p><b>Date:</b> {today}</p>
            <p><b>SKUs:</b> {store.skus.toLocaleString()}</p>
          </div>
        </div>
        <p className="mt-6 leading-relaxed">
          We scanned the catalog with Google Search Console data (clicks, impressions, index status), sales data (orders and revenue in the last 90 days), and internal links.
          Every product got one clear action. {dead} of the {products.length} sampled products had 0 clicks and 0 orders in 90 days.
          {appliedCount > 0 ? ` ${appliedCount} actions have been applied so far.` : " No actions have been applied yet — this report shows the plan."}
        </p>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {ORDER.map((d) => (
            <div key={d} className="rounded-2xl bg-white p-4">
              <DispositionBadge d={d} />
              <p className="mt-2 text-2xl font-black">{counts[d]}</p>
              <p className="text-xs text-moss">{DISPOSITION_META[d].plain}</p>
            </div>
          ))}
        </div>
        <h2 className="mt-8 text-lg font-bold">Products in this report</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead><tr className="border-b border-sand"><th className="p-2">Product</th><th className="p-2">Clicks</th><th className="p-2">Orders</th><th className="p-2">Google</th><th className="p-2">Action</th><th className="p-2">Applied</th></tr></thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className="border-b border-sand">
                  <td className="p-2 font-semibold">{p.name}</td>
                  <td className="p-2">{p.clicks90d}</td>
                  <td className="p-2">{p.orders90d}</td>
                  <td className="p-2">{p.indexStatus}</td>
                  <td className="p-2"><DispositionBadge d={results.get(p.id)!.disposition} /></td>
                  <td className="p-2">{applied[p.id] ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-6 text-xs text-moss">Prepared by {agencyName} with PruneSEO. Demo data — sample products, not a real client. Real reports use the client's live Search Console and sales data.</p>
      </div>
    </div>
  );
}
