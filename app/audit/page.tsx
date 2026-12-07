"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { SiteNav, SiteFooter } from "../../components/ui";
import type { AuditResult } from "../../lib/audit";
import { getCurrentUser, isSupabaseConfigured, saveAudit } from "../../lib/supabase";

type SaveState = "idle" | "saving" | "saved" | "table-missing" | "not-signed-in" | "error";

function statusPill(status: string) {
  if (status === "pass") return "border-emerald-400/40 bg-emerald-500/10 text-emerald-300";
  if (status === "warning") return "border-amber-400/40 bg-amber-400/10 text-amber-300";
  return "border-rose-400/40 bg-rose-500/10 text-rose-300";
}

function statusLabel(status: string) {
  if (status === "pass") return "✓ Pass";
  if (status === "warning") return "⚠ Warning";
  return "✕ Fail";
}

function scoreColor(score: number) {
  if (score >= 90) return "#10b981";
  if (score >= 75) return "#84cc16";
  if (score >= 60) return "#f59e0b";
  if (score >= 40) return "#f97316";
  return "#f43f5e";
}

function fmtBytes(n: number) {
  if (n >= 1024 * 1024) return `${(n / (1024 * 1024)).toFixed(2)} MB`;
  if (n >= 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${n} B`;
}

export default function AuditPage() {
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<AuditResult | null>(null);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    // Know who is signed in (if anyone) so a real audit can be saved to their history.
    getCurrentUser().then((u) => setUserEmail(u?.email ?? null)).catch(() => setUserEmail(null));
  }, []);

  const runAudit = useCallback(async (target: string) => {
    const trimmed = target.trim();
    if (!trimmed) { setError("Paste a website link first, for example https://example.com"); return; }
    setBusy(true);
    setError("");
    setResult(null);
    setSaveState("idle");
    try {
      const res = await fetch(`/api/audit?url=${encodeURIComponent(trimmed)}`);
      const data = await res.json().catch(() => null);
      if (!res.ok || !data || data.ok !== true) {
        setError(data?.error ?? "The audit failed. Check the link and try again.");
        return;
      }
      const audit = data as AuditResult;
      setResult(audit);
      // Save to this user's own history — only when a real user is signed in.
      if (!isSupabaseConfigured) {
        setSaveState("not-signed-in");
      } else {
        const user = await getCurrentUser().catch(() => null);
        if (!user) {
          setSaveState("not-signed-in");
        } else {
          setSaveState("saving");
          const where = await saveAudit(user.id, {
            url: audit.requestedUrl,
            finalUrl: audit.url,
            score: audit.score,
            grade: audit.grade,
            title: audit.title,
            wordCount: audit.wordCount,
            checks: audit.checks,
          });
          setSaveState(where === "saved" ? "saved" : where === "table-missing" ? "table-missing" : "error");
        }
      }
    } catch {
      setError("Could not reach the audit service. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }, []);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    void runAudit(url);
  };

  // Support /audit?url=https://example.com (used by "Audit again" in the dashboard).
  useEffect(() => {
    const preset = new URLSearchParams(window.location.search).get("url");
    if (preset) {
      setUrl(preset);
      void runAudit(preset);
    }
    // Only run once on mount; runAudit is stable via useCallback.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const failed = result?.checks.filter((c) => c.status === "fail") ?? [];
  const warnings = result?.checks.filter((c) => c.status === "warning") ?? [];

  return (
    <div className="min-h-screen bg-gradient-to-b from-ink via-[#221040] to-ink">
      <SiteNav />
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
        <p className="text-center text-sm font-bold uppercase tracking-widest text-fuchsia-300">Free website audit — real, live check</p>
        <h1 className="mx-auto mt-2 max-w-3xl text-center text-3xl font-black sm:text-5xl">
          Audit any website. <span className="grad-text">Get a real score.</span>
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-center text-violet-200">
          Paste any website link. We fetch that live page and check its title, meta description,
          headings, images, links and more — then give it a score out of 100 with plain-English fixes.
          No demo data. Every number comes from the page itself.
        </p>

        <form onSubmit={submit} className="glass mx-auto mt-8 max-w-3xl rounded-3xl p-4 sm:p-5">
          <label htmlFor="audit-url" className="block text-sm font-bold">Website link</label>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <input
              id="audit-url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              type="text"
              inputMode="url"
              autoCapitalize="off"
              autoCorrect="off"
              placeholder="https://example.com"
              className="flex-1 rounded-full border border-white/15 bg-white/5 px-4 py-3 outline-none placeholder:text-violet-300 focus:border-fuchsia-400"
            />
            <button type="submit" disabled={busy} className="grad-btn rounded-full px-7 py-3 font-bold shadow-lg shadow-fuchsia-900/50 disabled:opacity-50">
              {busy ? "Auditing…" : "🔍 Audit this site"}
            </button>
          </div>
          <p className="mt-2 text-xs text-violet-300">
            Try: example.com · nurnoby.com · wikipedia.org — or paste any link you want.
          </p>
          {error && (
            <p role="alert" className="mt-3 rounded-xl border border-rose-400/40 bg-rose-500/10 p-3 text-sm text-rose-200">{error}</p>
          )}
        </form>

        {busy && (
          <div className="glass mx-auto mt-6 max-w-3xl rounded-3xl p-6 text-center" aria-live="polite">
            <p className="text-lg font-bold">Fetching the live page…</p>
            <p className="mt-1 text-sm text-violet-300">This usually takes a few seconds. Slow sites can take up to 10 seconds.</p>
            <div className="mx-auto mt-4 h-2 max-w-md overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-1/3 animate-pulse bg-gradient-to-r from-violet-500 to-fuchsia-500" />
            </div>
          </div>
        )}

        {result && (
          <div className="mt-8">
            {/* Score + facts */}
            <div className="glass rounded-3xl p-6 sm:p-8">
              <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
                <div className="relative flex h-36 w-36 shrink-0 items-center justify-center rounded-full" style={{ background: `conic-gradient(${scoreColor(result.score)} ${result.score * 3.6}deg, rgba(255,255,255,.12) 0deg)` }}>
                  <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full bg-[#1a0b2e]">
                    <span className="text-4xl font-black">{result.score}</span>
                    <span className="text-xs text-violet-300">/ 100 · Grade {result.grade}</span>
                  </div>
                </div>
                <div className="min-w-0 flex-1 text-center sm:text-left">
                  <h2 className="break-all text-xl font-black sm:text-2xl">{result.url}</h2>
                  <p className="mt-1 text-violet-200">{result.gradeLabel}</p>
                  <p className="mt-2 text-sm text-violet-300">
                    Audited just now · Fetched in {(result.fetchMs / 1000).toFixed(1)}s · HTTP {result.status} · {fmtBytes(result.htmlBytes)}
                    {result.redirected ? ` · Redirected from ${result.requestedUrl}` : ""}
                  </p>
                  {result.title && <p className="mt-2 break-words text-sm"><span className="font-bold text-violet-300">Title: </span>{result.title}</p>}
                  <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
                    <span className="rounded-full bg-white/5 px-3 py-1 text-xs font-semibold">{result.wordCount.toLocaleString()} words</span>
                    <span className="rounded-full bg-white/5 px-3 py-1 text-xs font-semibold">{result.h1Count} H1 · {result.h2Count} H2 · {result.h3Count} H3</span>
                    <span className="rounded-full bg-white/5 px-3 py-1 text-xs font-semibold">{result.imagesTotal} images · {result.imagesMissingAlt} missing alt</span>
                    <span className="rounded-full bg-white/5 px-3 py-1 text-xs font-semibold">{result.internalLinks} internal links · {result.externalLinks} external</span>
                  </div>
                  <p className="mt-3 text-xs text-violet-400">
                    {saveState === "saved" && <>✓ Saved to your audit history ({userEmail}). <Link href="/app" className="font-bold text-fuchsia-300">See my audits →</Link></>}
                    {saveState === "saving" && "Saving to your audit history…"}
                    {saveState === "not-signed-in" && <>Not saved to any history — <Link href="/login" className="font-bold text-fuchsia-300">log in</Link> to keep your audits.</>}
                    {saveState === "table-missing" && "Not saved: the audits table is not set up in Supabase yet — run supabase/schema.sql in the Supabase SQL editor."}
                    {saveState === "error" && "This audit could not be saved to your history, but the result above is still real."}
                  </p>
                </div>
              </div>
            </div>

            {/* Issues first */}
            {result.issues.length > 0 && (
              <div className="mt-6 rounded-3xl border border-amber-400/30 bg-amber-400/5 p-6">
                <h2 className="text-xl font-black">What to fix first ({result.issues.length})</h2>
                <ol className="mt-3 list-decimal space-y-2 pl-5">
                  {result.issues.map((c) => (
                    <li key={c.id} className="text-sm leading-relaxed">
                      <b>{c.label}</b> — {c.fix} <span className="text-violet-300">({c.value})</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
            {result.issues.length === 0 && (
              <div className="mt-6 rounded-3xl border border-emerald-400/30 bg-emerald-500/10 p-6">
                <h2 className="text-xl font-black">Nothing to fix 🎉</h2>
                <p className="mt-1 text-sm text-emerald-200">Every check passed on this page.</p>
              </div>
            )}

            {/* Full breakdown */}
            <div className="mt-6">
              <h2 className="text-xl font-black">Full check breakdown</h2>
              <p className="mt-1 text-sm text-violet-300">{failed.length} failed · {warnings.length} warnings · {result.checks.length - failed.length - warnings.length} passed — out of {result.checks.length} checks.</p>
              <ul className="mt-4 space-y-3">
                {result.checks.map((c) => (
                  <li key={c.id} className="glass rounded-2xl p-4 sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-bold">{c.label}</p>
                      <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${statusPill(c.status)}`}>{statusLabel(c.status)} · {c.points}/{c.maxPoints} pts</span>
                    </div>
                    <p className="mt-1 text-sm text-violet-200">{c.detail}</p>
                    <p className="mt-1 text-sm"><span className="font-semibold text-violet-300">Value: </span>{c.value}</p>
                    {c.status !== "pass" && <p className="mt-1 text-sm text-amber-200"><span className="font-semibold">Fix: </span>{c.fix}</p>}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              <button onClick={() => void runAudit(result.url)} disabled={busy} className="rounded-full border border-white/20 bg-white/5 px-5 py-2.5 text-sm font-bold disabled:opacity-50">↻ Audit again</button>
              <Link href="/demo" className="rounded-full border border-white/20 bg-white/5 px-5 py-2.5 text-sm font-bold">See the catalog demo →</Link>
              <Link href="/pricing" className="rounded-full border border-white/20 bg-white/5 px-5 py-2.5 text-sm font-bold">See pricing →</Link>
            </div>
            <p className="mt-4 text-center text-xs text-violet-400">
              Real audit — fetched live from {result.url}. This page uses no demo data. Scores only cover this one page, not the whole site.
            </p>
          </div>
        )}

        {!result && !busy && (
          <div className="mx-auto mt-8 grid max-w-3xl gap-3 sm:grid-cols-3">
            {[
              { t: "Title & description", d: "Are they there, and the right length for Google?" },
              { t: "Headings & content", d: "One H1, clear H2s, and enough real words." },
              { t: "Images & links", d: "Alt text on every image, links inside your own site." },
            ].map((c) => (
              <div key={c.t} className="glass rounded-3xl p-5">
                <h3 className="font-bold">{c.t}</h3>
                <p className="mt-1 text-sm text-violet-200">{c.d}</p>
              </div>
            ))}
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
