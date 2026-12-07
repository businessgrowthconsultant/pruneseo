"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { DEMO_PRODUCTS, DEMO_STORES, scaleProduct, type DemoProduct, type DemoStore } from "./demo-data";
import { computeAll, type Disposition, type DispositionResult } from "./disposition";

export type AppliedAction = Disposition | "none";

export interface HistoryEntry {
  id: string;
  time: string;
  action: string;
  productName: string;
  detail: string;
  undoable: boolean;
}

export interface Connection {
  type: "gsc" | "shopify" | "woocommerce";
  label: string;
  status: "connected-demo" | "needs-credentials";
  detail: string;
}

interface PruneState {
  store: DemoStore;
  setStore: (id: string) => void;
  products: DemoProduct[];
  results: Map<string, DispositionResult>;
  approved: Set<string>;
  toggleApprove: (id: string) => void;
  approveAll: (ids: string[]) => void;
  clearApprovals: () => void;
  applied: Record<string, AppliedAction>;
  applyApproved: () => void;
  applyOne: (id: string, action: Disposition) => void;
  undoLast: () => void;
  undoOne: (id: string) => void;
  history: HistoryEntry[];
  lastScanAt: string;
  scanProgress: number | null;
  runScan: () => void;
  connections: Connection[];
  saveConnection: (c: Connection) => void;
  removeConnection: (type: Connection["type"]) => void;
  agencyName: string;
  setAgencyName: (n: string) => void;
  demoSession: boolean;
  setDemoSession: (v: boolean) => void;
  checkoutPlan: string | null;
  setCheckoutPlan: (p: string | null) => void;
}

const Ctx = createContext<PruneState | null>(null);

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function PruneProvider({ children }: { children: React.ReactNode }) {
  const [storeId, setStoreId] = useState("northwind");
  const [approved, setApproved] = useState<Set<string>>(new Set());
  const [applied, setApplied] = useState<Record<string, AppliedAction>>({});
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [lastScanAt, setLastScanAt] = useState<string>("—");
  const [scanProgress, setScanProgress] = useState<number | null>(null);
  const [connections, setConnections] = useState<Connection[]>([]);
  const [agencyName, setAgencyName] = useState("Your Agency");
  const [demoSession, setDemoSession] = useState(false);
  const [checkoutPlan, setCheckoutPlan] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setStoreId(load("pruneseo-store", "northwind"));
    setApplied(load("pruneseo-applied", {}));
    setHistory(load("pruneseo-history", []));
    setLastScanAt(load("pruneseo-lastscan", "—"));
    setConnections(load("pruneseo-connections", []));
    setAgencyName(load("pruneseo-agency", "Your Agency"));
    setDemoSession(load("pruneseo-demo-session", false));
    setHydrated(true);
  }, []);

  useEffect(() => { if (hydrated) localStorage.setItem("pruneseo-store", JSON.stringify(storeId)); }, [storeId, hydrated]);
  useEffect(() => { if (hydrated) localStorage.setItem("pruneseo-applied", JSON.stringify(applied)); }, [applied, hydrated]);
  useEffect(() => { if (hydrated) localStorage.setItem("pruneseo-history", JSON.stringify(history)); }, [history, hydrated]);
  useEffect(() => { if (hydrated) localStorage.setItem("pruneseo-lastscan", JSON.stringify(lastScanAt)); }, [lastScanAt, hydrated]);
  useEffect(() => { if (hydrated) localStorage.setItem("pruneseo-connections", JSON.stringify(connections)); }, [connections, hydrated]);
  useEffect(() => { if (hydrated) localStorage.setItem("pruneseo-agency", JSON.stringify(agencyName)); }, [agencyName, hydrated]);
  useEffect(() => { if (hydrated) localStorage.setItem("pruneseo-demo-session", JSON.stringify(demoSession)); }, [demoSession, hydrated]);

  const store = DEMO_STORES.find((s) => s.id === storeId) ?? DEMO_STORES[0];
  const products = useMemo(() => DEMO_PRODUCTS.map((p) => scaleProduct(p, store.multiplier)), [store]);
  const results = useMemo(() => computeAll(products), [products]);

  const pushHistory = (action: string, productName: string, detail: string) =>
    setHistory((h) => [{ id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, time: new Date().toLocaleString(), action, productName, detail, undoable: true }, ...h].slice(0, 200));

  const value: PruneState = {
    store,
    setStore: setStoreId,
    products,
    results,
    approved,
    toggleApprove: (id) => setApproved((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; }),
    approveAll: (ids) => setApproved(new Set(ids)),
    clearApprovals: () => setApproved(new Set()),
    applied,
    applyApproved: () => {
      const next = { ...applied };
      const names: string[] = [];
      approved.forEach((id) => {
        const r = results.get(id);
        if (!r || r.disposition === "Delete") return; // Delete is never bulk-applied
        next[id] = r.disposition;
        names.push(products.find((p) => p.id === id)?.name ?? id);
        pushHistory(`Applied: ${r.disposition}`, products.find((p) => p.id === id)?.name ?? id, `Approved action applied to ${r.disposition}.`);
      });
      setApplied(next);
      setApproved(new Set());
      void names;
    },
    applyOne: (id, action) => {
      const p = products.find((x) => x.id === id);
      setApplied((a) => ({ ...a, [id]: action }));
      pushHistory(`Applied: ${action}`, p?.name ?? id, `Single action applied.`);
      setApproved((s) => { const n = new Set(s); n.delete(id); return n; });
    },
    undoLast: () => {
      const last = history.find((h) => h.undoable);
      if (!last) return;
      // Undo = revert every applied item named in that history entry is not tracked per-entry;
      // simplest honest undo: revert the most recently applied product(s) from that entry time.
      setApplied((a) => {
        const entries = Object.entries(a);
        if (entries.length === 0) return a;
        const next = { ...a };
        delete next[entries[entries.length - 1][0]];
        return next;
      });
      setHistory((h) => [{ id: `undo-${Date.now()}`, time: new Date().toLocaleString(), action: "Undo", productName: last.productName, detail: `Undid “${last.action}”.`, undoable: false }, ...h]);
    },
    undoOne: (id) => {
      const p = products.find((x) => x.id === id);
      setApplied((a) => { const n = { ...a }; delete n[id]; return n; });
      pushHistory("Undo", p?.name ?? id, "Action undone — product is back to its suggested state.");
    },
    history,
    lastScanAt,
    scanProgress,
    runScan: () => {
      setScanProgress(0);
      const steps = [15, 38, 57, 79, 94, 100];
      steps.forEach((v, i) => setTimeout(() => {
        setScanProgress(v);
        if (v === 100) {
          setTimeout(() => { setScanProgress(null); setLastScanAt(new Date().toLocaleString()); }, 400);
        }
      }, 350 * (i + 1)));
    },
    connections,
    saveConnection: (c) => setConnections((cs) => [...cs.filter((x) => x.type !== c.type), c]),
    removeConnection: (type) => setConnections((cs) => cs.filter((x) => x.type !== type)),
    agencyName,
    setAgencyName,
    demoSession,
    setDemoSession,
    checkoutPlan,
    setCheckoutPlan,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function usePrune(): PruneState {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("usePrune must be used inside PruneProvider");
  return ctx;
}

export function money(n: number): string {
  return "$" + n.toLocaleString("en-US", { maximumFractionDigits: 0 });
}
