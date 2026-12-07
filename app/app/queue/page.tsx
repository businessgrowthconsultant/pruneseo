"use client";

import { useMemo, useState } from "react";
import { DispositionBadge } from "../../../components/ui";
import { usePrune } from "../../../lib/store";
import { DISPOSITION_META, type Disposition } from "../../../lib/disposition";

export default function QueuePage() {
  const { products, results, approved, toggleApprove, approveAll, clearApprovals, applyApproved, applyOne, applied, undoOne, undoLast, history } = usePrune();
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [confirmText, setConfirmText] = useState("");

  const queued = useMemo(
    () => products.filter((p) => !applied[p.id] && results.get(p.id)?.disposition !== "Keep"),
    [products, applied, results],
  );
  const appliedList = useMemo(() => products.filter((p) => applied[p.id]), [products, applied]);
  const queuedIds = queued.map((p) => p.id);

  const doDelete = (id: string) => {
    if (confirmText.trim().toLowerCase() !== "delete") return;
    applyOne(id, "Delete");
    setDeleteTarget(null);
    setConfirmText("");
  };

  return (
    <div>
      <h1 className="text-3xl font-black">Approve queue</h1>
      <p className="mt-1 max-w-3xl text-violet-300">
        Nothing happens until you approve it. Approve one product, or approve them all — then click Apply. Every applied action can be undone.
        <b className="text-rose-300"> Delete is never automatic and never bulk: it needs your OK for each single product.</b>
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <span className="text-sm font-semibold">{approved.size} approved · {queued.length} waiting · {appliedList.length} applied</span>
        <button onClick={() => approveAll(queuedIds)} className="rounded-full border border-white/20 bg-white/5 px-4 py-2 text-sm font-bold">Approve all waiting</button>
        <button onClick={clearApprovals} className="rounded-full border border-white/20 bg-white/5 px-4 py-2 text-sm font-bold">Clear approvals</button>
        <button onClick={applyApproved} disabled={approved.size === 0} className="grad-btn rounded-full px-5 py-2 text-sm font-bold disabled:opacity-50">Apply approved ({approved.size})</button>
        <button onClick={undoLast} disabled={history.filter((h) => h.undoable).length === 0} className="rounded-full border border-amber-400/50 bg-amber-500/10 px-5 py-2 text-sm font-bold text-amber-300 disabled:opacity-50">↩ Undo last action</button>
      </div>

      <h2 className="mt-8 text-xl font-bold">Waiting for your approval ({queued.length})</h2>
      {queued.length === 0 && <p className="mt-3 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-emerald-200">All clear — every product is either kept or already applied. Run a new scan next quarter.</p>}
      <div className="mt-4 space-y-3">
        {queued.map((p) => {
          const r = results.get(p.id)!;
          return (
            <div key={p.id} className="glass rounded-3xl p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <input type="checkbox" checked={approved.has(p.id)} onChange={() => toggleApprove(p.id)} aria-label={`Approve ${p.name}`} className="mt-1 h-5 w-5 accent-fuchsia-500" />
                  <div>
                    <p className="font-bold">{p.name} <span className="text-xs font-normal text-violet-400">· {p.sku} · ${p.price}</span></p>
                    <p className="mt-1 text-sm text-violet-200">{DISPOSITION_META[r.disposition].plain}</p>
                    <ul className="mt-1 list-disc pl-5 text-xs text-violet-300">{r.evidence.map((e, i) => <li key={i}>{e}</li>)}</ul>
                    {r.redirectToName && <p className="mt-1 text-xs text-sky-300">Redirect target: {r.redirectToName} ({r.redirectTo})</p>}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <DispositionBadge d={r.disposition} />
                  <button onClick={() => applyOne(p.id, r.disposition)} className="rounded-full bg-emerald-600 px-4 py-1.5 text-sm font-bold">Apply now</button>
                  <button onClick={() => setDeleteTarget(p.id)} className="rounded-full border border-rose-500/50 px-4 py-1.5 text-sm font-bold text-rose-300">Delete…</button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <h2 className="mt-10 text-xl font-bold">Applied ({appliedList.length}) — with undo</h2>
      {appliedList.length === 0 && <p className="mt-3 text-sm text-violet-300">Nothing applied yet.</p>}
      <div className="mt-4 space-y-2">
        {appliedList.map((p) => (
          <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white/5 p-4">
            <p className="text-sm"><b>{p.name}</b> — Applied: <b>{applied[p.id]}</b> {applied[p.id] === "Delete" && <span className="text-rose-300">(you confirmed this one by one)</span>}</p>
            <button onClick={() => undoOne(p.id)} className="rounded-full border border-amber-400/50 px-4 py-1.5 text-sm font-bold text-amber-300">↩ Undo</button>
          </div>
        ))}
      </div>

      <h2 className="mt-10 text-xl font-bold">History — everything that happened</h2>
      {history.length === 0 && <p className="mt-3 text-sm text-violet-300">No history yet. Applied actions and undos are written here, with the time.</p>}
      <ul className="mt-4 space-y-2">
        {history.map((h) => (
          <li key={h.id} className="rounded-2xl bg-white/5 p-3 text-sm"><b>{h.action}</b> — {h.productName} <span className="text-violet-400">· {h.time} · {h.detail}</span></li>
        ))}
      </ul>

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" role="dialog" aria-modal="true">
          <div className="glass-strong w-full max-w-md rounded-2xl p-6">
            <h3 className="text-xl font-bold text-rose-300">Delete this product for good?</h3>
            <p className="mt-2 text-sm leading-relaxed text-violet-200">
              <b>{products.find((p) => p.id === deleteTarget)?.name}</b> will be deleted from the store. This cannot be undone by PruneSEO.
              Delete is never automatic — you must type <b>DELETE</b> below to confirm this one product.
            </p>
            <input value={confirmText} onChange={(e) => setConfirmText(e.target.value)} placeholder="Type DELETE to confirm" className="mt-4 w-full rounded-xl border border-rose-500/50 bg-white/5 px-3 py-2.5 outline-none" />
            <div className="mt-4 flex gap-2">
              <button onClick={() => doDelete(deleteTarget)} disabled={confirmText.trim().toLowerCase() !== "delete"} className="flex-1 rounded-full bg-rose-600 py-2.5 font-bold disabled:opacity-50">Yes, delete it</button>
              <button onClick={() => { setDeleteTarget(null); setConfirmText(""); }} className="flex-1 rounded-full border border-white/20 py-2.5 font-bold">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
