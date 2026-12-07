import type { DemoProduct } from "./demo-data";

export type Disposition = "Keep" | "Enrich" | "Merge" | "Redirect" | "Noindex-Draft" | "Delete";

export interface DispositionResult {
  disposition: Disposition;
  evidence: string[];
  redirectTo?: string;
  redirectToName?: string;
}

export const DISPOSITION_META: Record<Disposition, { label: string; color: string; badge: string; plain: string }> = {
  Keep: { label: "Keep", color: "emerald", badge: "bg-emerald-500/15 text-emerald-300 border-emerald-500/40", plain: "Keep it. This product works — it sells, or Google sends it clicks." },
  Enrich: { label: "Enrich", color: "amber", badge: "bg-amber-500/15 text-amber-300 border-amber-500/40", plain: "Make it better. It gets traffic or sales, but the page is thin. Add words, photos, and links." },
  Merge: { label: "Merge", color: "violet", badge: "bg-violet-500/15 text-violet-300 border-violet-500/40", plain: "Join it into a stronger twin product. Two near-same pages split the traffic." },
  Redirect: { label: "Redirect", color: "sky", badge: "bg-sky-500/15 text-sky-300 border-sky-500/40", plain: "Send its visitors to a live product. It is dead, but Google still lists it, so do not just delete it." },
  "Noindex-Draft": { label: "Noindex / Draft", color: "slate", badge: "bg-slate-500/15 text-slate-300 border-slate-500/40", plain: "Hide it from Google and move it to draft. Nobody finds it, nobody buys it, nothing links to it." },
  Delete: { label: "Delete", color: "rose", badge: "bg-rose-500/15 text-rose-300 border-rose-500/40", plain: "Delete it for good. Only you can choose this, one product at a time, after you confirm." },
};

function tokens(s: string): Set<string> {
  return new Set(
    s.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((w) => w.length > 2 && !["the", "and", "for", "with", "pack"].includes(w)),
  );
}

export function jaccard(a: string, b: string): number {
  const A = tokens(a);
  const B = tokens(b);
  let inter = 0;
  A.forEach((w) => { if (B.has(w)) inter++; });
  const union = A.size + B.size - inter;
  return union === 0 ? 0 : inter / union;
}

/** Pick the nearest live product (Keep/Enrich) by title similarity. Falls back to the collection page. */
export function suggestRedirect(product: DemoProduct, all: DemoProduct[], results: Map<string, DispositionResult>): { url: string; name: string } {
  let best: DemoProduct | null = null;
  let bestScore = 0;
  for (const cand of all) {
    if (cand.id === product.id) continue;
    const d = results.get(cand.id)?.disposition;
    if (d !== "Keep" && d !== "Enrich") continue;
    const score = jaccard(product.name, cand.name);
    if (score > bestScore) { bestScore = score; best = cand; }
  }
  if (best && bestScore > 0.05) return { url: best.url, name: best.name };
  return { url: "/collections/all", name: "Main collection page" };
}

function strongestInGroup(products: DemoProduct[], group: string): DemoProduct {
  const members = products.filter((p) => p.duplicateGroup === group);
  return [...members].sort((a, b) => b.clicks90d + b.orders90d * 20 - (a.clicks90d + a.orders90d * 20))[0];
}

/**
 * REAL rule engine — every disposition is computed from the numbers, never hardcoded per product.
 * Order matters: duplicates first, then live products, then dead products.
 */
export function computeDisposition(product: DemoProduct, all: DemoProduct[]): DispositionResult {
  const evidence: string[] = [];
  const dead = product.clicks90d === 0 && product.orders90d === 0;
  const live = product.clicks90d > 0 || product.orders90d > 0 || product.revenue90d > 0;
  const thin = product.descWords < 120;

  // 1. Near-duplicate group: the weaker twin merges into the strongest sibling.
  if (product.duplicateGroup) {
    const strongest = strongestInGroup(all, product.duplicateGroup);
    if (strongest.id !== product.id) {
      evidence.push(`Near-duplicate of “${strongest.name}” — same product family, weaker numbers.`);
      evidence.push(`${product.clicks90d} clicks vs ${strongest.clicks90d} for the stronger twin in the last 90 days.`);
      evidence.push(`Only ${product.descWords} words on the page — it adds nothing new.`);
      return { disposition: "Merge", evidence, redirectTo: strongest.url, redirectToName: strongest.name };
    }
  }

  // 2. Live product (sells or ranks).
  if (live) {
    if (product.indexStatus === "Indexed") {
      evidence.push(`${product.clicks90d} Google clicks and ${product.orders90d} orders in the last 90 days.`);
      evidence.push(`Google shows it at position ${product.position > 0 ? product.position.toFixed(1) : "—"} and it is indexed.`);
    } else {
      evidence.push(`${product.clicks90d} clicks and ${product.orders90d} orders — but Google does not index it.`);
    }
    if (thin || product.internalLinks < 2) {
      if (thin) evidence.push(`Only ${product.descWords} words — a thin page for a product people want.`);
      if (product.internalLinks < 2) evidence.push(`Only ${product.internalLinks} internal links point to it.`);
      return { disposition: "Enrich", evidence };
    }
    if (product.indexStatus !== "Indexed") {
      evidence.push("It sells, but Google does not index it — fix the page so Google can list it.");
      return { disposition: "Enrich", evidence };
    }
    evidence.push(`${product.internalLinks} internal links and ${product.descWords} words — a healthy page.`);
    return { disposition: "Keep", evidence };
  }

  // 3. Dead product (0 clicks, 0 orders in 90 days).
  if (dead) {
    evidence.push("0 Google clicks and 0 orders in the last 90 days.");
    if (product.indexStatus === "Indexed") {
      evidence.push("Google still lists this page, so deleting it would lose that listing.");
      if (product.backlinks > 0) evidence.push(`${product.backlinks} other sites link to it — that link value should move, not vanish.`);
      return { disposition: "Redirect", evidence };
    }
    if (product.internalLinks === 0 && product.backlinks === 0) {
      evidence.push("Google does not index it, and no page or site links to it.");
      return { disposition: "Noindex-Draft", evidence };
    }
    evidence.push(`${product.internalLinks} internal links point to it, but nobody clicks or buys.`);
    return { disposition: "Noindex-Draft", evidence };
  }

  return { disposition: "Keep", evidence: ["No clear problem found — keep it for now."] };
}

export function computeAll(products: DemoProduct[]): Map<string, DispositionResult> {
  const first = new Map<string, DispositionResult>();
  // First pass without redirect targets, then resolve Redirect targets with full results.
  for (const p of products) first.set(p.id, computeDisposition(p, products));
  for (const p of products) {
    const r = first.get(p.id)!;
    if (r.disposition === "Redirect" && !r.redirectTo) {
      const target = suggestRedirect(p, products, first);
      first.set(p.id, { ...r, redirectTo: target.url, redirectToName: target.name });
      r.evidence.push(`Best match to send visitors to: “${target.name}”.`);
    }
  }
  return first;
}

export function countByDisposition(results: Map<string, DispositionResult>): Record<Disposition, number> {
  const counts: Record<Disposition, number> = { Keep: 0, Enrich: 0, Merge: 0, Redirect: 0, "Noindex-Draft": 0, Delete: 0 };
  results.forEach((r) => { counts[r.disposition]++; });
  return counts;
}
