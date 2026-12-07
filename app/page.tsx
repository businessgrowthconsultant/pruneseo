"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { SiteNav, SiteFooter, DemoBadge, DispositionBadge, WaitlistForm, CheckoutModal } from "../components/ui";
import { usePrune } from "../lib/store";
import { countByDisposition, DISPOSITION_META, type Disposition } from "../lib/disposition";
import { PLANS } from "../lib/plans";

const ORDER: Disposition[] = ["Keep", "Enrich", "Merge", "Redirect", "Noindex-Draft", "Delete"];

export default function Landing() {
  const router = useRouter();
  // Fallback for verification links that still land on / with a token hash
  // (e.g. emails sent before the callback URL was added): hand the hash to
  // /auth/callback instead of leaving the user on the homepage.
  useEffect(() => {
    if (typeof window !== "undefined" && window.location.hash.includes("access_token")) {
      router.replace(`/auth/callback${window.location.hash}`);
    }
  }, [router]);
  const { products, results, setCheckoutPlan } = usePrune();
  const counts = useMemo(() => countByDisposition(results), [results]);
  const totalClicks = products.reduce((s, p) => s + p.clicks90d, 0);
  const dead = products.filter((p) => p.clicks90d === 0 && p.orders90d === 0).length;
  const [faqOpen, setFaqOpen] = useState<number | null>(0);

  const faqs = [
    { q: "Can I audit any website, not just my store?", a: "Yes. The free website audit on this site is real: paste any link and it fetches that live page and scores its title, meta description, headings, images, links and more out of 100. It is not demo data — every number comes from the page itself. The catalog demo below it still uses sample store data." },
    { q: "What does PruneSEO do, in one sentence?", a: "It finds the dead products in your store and tells you what to do with each one — keep it, improve it, merge it, redirect it, hide it, or delete it. You approve every action. Nothing happens without you." },
    { q: "What is a “dead product”?", a: "A dead product is a product page that gets no Google clicks and no orders in 90 days. It still sits in Google, and Google still spends time crawling it. That wastes Google's time and hurts your good pages." },
    { q: "How is this different from dead-stock tools?", a: "Dead-stock tools only look at sales. They say: “This product did not sell, put it on sale.” PruneSEO also looks at Google traffic and Google index status. A product can sell slowly but still rank on Google and bring clicks. PruneSEO protects that product. A product can also sell zero and rank zero — that one should go. Sales alone cannot tell you that." },
    { q: "Will it delete my products by itself?", a: "No. Never. You approve every action, one by one or in bulk. Delete needs your OK for each single product, every time. And every action has an Undo button." },
    { q: "What happens to the traffic when a dead page goes away?", a: "We do not just delete it. If Google still lists the page, we redirect it — we send its visitors to the closest live product. That way you keep the traffic instead of losing it to a broken page." },
    { q: "Do I need to know SEO to use it?", a: "No. Each product comes with a short, plain reason in normal English. Example: “0 clicks and 0 orders in 90 days. Google still lists this page, so redirect it.” You do not need to read charts to understand it." },
    { q: "Which stores can use it?", a: "Shopify and WooCommerce stores. It works best for stores with 500 to 10,000 products, and for agencies that manage many stores at once." },
    { q: "How does the 14-day free trial work?", a: "You get 14 days free, with all features. No card is needed to start. After 14 days, you pick a plan or you stop — we never charge you in secret." },
    { q: "What do I need to connect a real store?", a: "Your own Google Search Console access, plus a Shopify access token or WooCommerce API keys. We never ask for your store password. The demo on this site uses sample data, so you can try everything without connecting anything." },
    { q: "Can I show the results to my clients?", a: "Yes. The Agency plan makes white-label reports — reports with your agency name and logo, not ours. You can print them or send them as a CSV file." },
  ];

  return (
    <div className="min-h-screen bg-paper">
      <SiteNav />
      <CheckoutModal />

      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -top-32 left-1/2 h-96 w-[42rem] -translate-x-1/2 rounded-full bg-pine/10 blur-3xl" />
        {/* Sunny blob + dots, Maya style */}
        <div className="pointer-events-none absolute right-[4%] top-28 hidden h-64 w-64 rounded-[46%_54%_55%_45%/48%_44%_56%_52%] bg-clay/80 md:block" />
        <div className="pointer-events-none absolute left-[6%] top-64 hidden gap-2 md:flex">
          <span className="h-2 w-2 rounded-full bg-pine" /><span className="h-2 w-2 rounded-full bg-clay" /><span className="h-2 w-2 rounded-full bg-pine" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-16 text-center sm:px-6 sm:pt-24">
          <DemoBadge />
          <h1 className="mx-auto mt-6 max-w-4xl animate-fade-up text-4xl font-black leading-tight sm:text-6xl">
            Your store has dead products.{" "}
            <span className="script script-sun block text-5xl sm:text-7xl">Find them. Fix them. Grow again.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-3xl animate-fade-up text-lg leading-relaxed text-moss sm:text-xl">
            PruneSEO looks at your whole catalog and finds the products nobody buys and nobody finds on Google.
            Then it tells you, in plain words, what to do with each one. You approve. We apply it. You can undo it.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/audit" className="grad-btn rounded-full px-8 py-3.5 text-base font-bold shadow-xl shadow-pine/25">🔍 Free website audit — any site</Link>
            <Link href="/demo" className="rounded-full border border-sand bg-white px-8 py-3.5 text-base font-bold hover:bg-pine/5">▶ Try the live demo — free</Link>
            <Link href="/pricing" className="rounded-full border border-sand bg-white px-8 py-3.5 text-base font-bold hover:bg-pine/5">See pricing — from $49/mo</Link>
          </div>
          <p className="mt-4 text-sm text-moss">14-day free trial · No card needed · Works with Shopify + WooCommerce · The free audit is real — paste any link and it checks that live page.</p>

          {/* Live demo preview */}
          <div className="glass mx-auto mt-12 max-w-5xl rounded-3xl p-4 text-left shadow-2xl sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-bold">📊 Live preview — Northwind Outdoors (demo store)</p>
              <DemoBadge />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { l: "Products scanned", v: String(products.length) },
                { l: "Google clicks (90 days)", v: totalClicks.toLocaleString() },
                { l: "Dead products", v: `${dead} of ${products.length}` },
                { l: "Actions to approve", v: String(products.length - counts.Keep) },
              ].map((s) => (
                <div key={s.l} className="rounded-2xl bg-white p-4">
                  <p className="text-2xl font-black">{s.v}</p>
                  <p className="mt-1 text-xs text-moss">{s.l}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {ORDER.map((d) => (
                <span key={d} className="flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-sm">
                  <DispositionBadge d={d} /><span className="font-bold">{counts[d]}</span><span className="text-moss">products</span>
                </span>
              ))}
            </div>
            <p className="mt-4 text-sm text-moss">This is a small sample. A real store has 500 to 10,000 products — the same scan runs on all of them.</p>
            <Link href="/demo" className="mt-4 inline-block font-bold text-clay-deep hover:text-clay-deep">Open the full interactive demo →</Link>
          </div>
        </div>
      </section>

      {/* WHAT IT DOES */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <p className="text-center text-sm font-bold uppercase tracking-widest text-clay-deep">What it does</p>
        <h2 className="mx-auto mt-2 max-w-3xl text-center text-3xl font-black sm:text-4xl">Three kinds of data. One clear answer per product.</h2>
        <p className="mx-auto mt-4 max-w-3xl text-center text-moss">Most tools look at only one thing. PruneSEO joins three things together. That is why its answer is right.</p>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {[
            { t: "🔍 Google Search Console", d: "Clicks, impressions, and index status. Does Google show this page? Do people click it? Or is it invisible?" },
            { t: "🛒 Sales and orders", d: "Orders and money in the last 90 days. Does anyone buy it? A slow seller can still be a good page." },
            { t: "🔗 Internal links", d: "How many pages on your own site link to it? A page with no links is a page nobody can find." },
          ].map((c) => (
            <div key={c.t} className="glass rounded-3xl p-6">
              <h3 className="text-lg font-bold">{c.t}</h3>
              <p className="mt-2 leading-relaxed text-moss">{c.d}</p>
            </div>
          ))}
        </div>
        <p className="mx-auto mt-6 max-w-3xl text-center font-semibold text-emerald-700">Then, for every product, you get one of six clear actions — with a short reason you can read in seconds.</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ORDER.map((d) => (
            <div key={d} className="glass rounded-3xl p-5">
              <DispositionBadge d={d} />
              <p className="mt-3 leading-relaxed text-ink">{DISPOSITION_META[d].plain}</p>
            </div>
          ))}
        </div>
      </section>

      {/* WHO IT IS FOR */}
      <section className="border-y border-sand bg-cream">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <p className="text-center text-sm font-bold uppercase tracking-widest text-clay-deep">Who it is for</p>
          <h2 className="mx-auto mt-2 max-w-3xl text-center text-3xl font-black sm:text-4xl">Built for agencies and big catalogs. Not for tiny shops.</h2>
          <p className="mx-auto mt-4 max-w-3xl text-center text-moss">Be honest with yourself: if you have 50 products, you can check them by hand. PruneSEO is for people who cannot.</p>
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            <div className="glass rounded-3xl p-6">
              <h3 className="text-xl font-bold">🏢 Ecommerce SEO agencies</h3>
              <p className="mt-2 leading-relaxed text-moss">You manage 5, 10, or 20 client stores. Every client has the same problem: hundreds of dead pages. PruneSEO scans all your stores from one screen, and makes a clean, white-label report for each client — with your name on it, not ours.</p>
              <p className="mt-3 font-semibold text-emerald-700">You benefit most if: you do catalog clean-up for clients every quarter and you want to prove the result with before/after numbers.</p>
            </div>
            <div className="glass rounded-3xl p-6">
              <h3 className="text-xl font-bold">🛍️ USA &amp; UK stores with 500–10,000 products</h3>
              <p className="mt-2 leading-relaxed text-moss">Big stores grow dead pages fast: old sizes, old colors, old seasons, products you stopped selling. Google keeps crawling them. Your good products get less of Google's time. PruneSEO finds the dead ones and tells you what to do — without touching the products that rank and sell.</p>
              <p className="mt-3 font-semibold text-emerald-700">You benefit most if: your store has 500+ products and your Google clicks have stopped growing, even though you add new products.</p>
            </div>
          </div>
          <p className="mt-6 text-center text-sm text-moss">Not a good fit? A store with under 100 products, or a store that only sells on Instagram. You can still try the free demo — it costs nothing.</p>
        </div>
      </section>

      {/* BENEFITS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <p className="text-center text-sm font-bold uppercase tracking-widest text-clay-deep">Benefits</p>
        <h2 className="mx-auto mt-2 max-w-3xl text-center text-3xl font-black sm:text-4xl">What you get when the dead weight is gone</h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { t: "⏰ Save days of work", d: "No more manual work in Google Sheets and the store admin. A clean-up that takes days by hand takes minutes here — per client, per quarter." },
            { t: "🛡️ Protect what ranks", d: "A slow seller that ranks on Google is not dead. PruneSEO sees its clicks and keeps it. You never kill a product that brings free traffic." },
            { t: "🧹 Cut crawl waste and index bloat", d: "“Crawl waste” means Google spends time on dead pages instead of your good pages. “Index bloat” means Google lists pages that should not be listed. PruneSEO cuts both, so Google focuses on the pages that matter." },
            { t: "↩️ Recover traffic with redirects", d: "When a dead page still has a Google listing, we send its visitors to the closest live product. You keep the traffic. You do not lose it to a “page not found” error." },
            { t: "👤 You approve everything", d: "Nothing is auto-deleted. You see every suggestion, you approve it, and you can undo it. Delete needs your OK for each single product." },
            { t: "📈 Prove the result", d: "The tracker shows indexed pages and Google clicks before and after the clean-up, week by week. You can show your boss — or your client — that it worked." },
            { t: "🏷️ White-label reports for agencies", d: "Reports carry your agency name and logo. Your client sees your work, not our brand." },
          ].map((c) => (
            <div key={c.t} className="glass rounded-3xl p-6">
              <h3 className="text-lg font-bold">{c.t}</h3>
              <p className="mt-2 leading-relaxed text-moss">{c.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="border-y border-sand bg-cream">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <p className="text-center text-sm font-bold uppercase tracking-widest text-clay-deep">How it works</p>
          <h2 className="mx-auto mt-2 max-w-3xl text-center text-3xl font-black sm:text-4xl">Four simple steps. No SEO degree needed.</h2>
          <div className="mt-10 grid gap-4 md:grid-cols-4">
            {[
              { n: "1", t: "Connect your store", d: "Connect Google Search Console, Shopify, or WooCommerce. It takes a few minutes. We never ask for your store password." },
              { n: "2", t: "Run the scan", d: "PruneSEO reads clicks, index status, sales, and links for every product — even 10,000 of them — and gives each product one clear action." },
              { n: "3", t: "Approve what you like", d: "Read the short reason for each product. Approve one, approve all, or skip any. Delete always needs your OK, one product at a time." },
              { n: "4", t: "Apply, track, undo", d: "Click Apply. PruneSEO does the work through the store's own system. Watch clicks and indexed pages improve — and undo any action if you change your mind." },
            ].map((s) => (
              <div key={s.n} className="glass relative rounded-3xl p-6">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-pine text-lg font-black text-white text-white">{s.n}</span>
                <h3 className="mt-4 text-lg font-bold">{s.t}</h3>
                <p className="mt-2 leading-relaxed text-moss">{s.d}</p>
              </div>
            ))}
          </div>
          <p className="mt-8 text-center text-moss">That is the whole job. Scan → approve → apply → track. Repeat every quarter.</p>
        </div>
      </section>

      {/* COMPARISON */}
      <section id="compare" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <p className="text-center text-sm font-bold uppercase tracking-widest text-clay-deep">Why PruneSEO is different</p>
        <h2 className="mx-auto mt-2 max-w-3xl text-center text-3xl font-black sm:text-4xl">Dead-stock tools only look at sales. That is not enough.</h2>
        <p className="mx-auto mt-4 max-w-3xl text-center text-moss">Tools like Dead Stock Radar, PruneKit, Driftclear, and GhostStock help you clear old stock. They look at sales and stock, and they suggest a discount. That is fine for stock. It is not SEO.</p>
        <div className="mx-auto mt-10 max-w-4xl overflow-x-auto rounded-3xl">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead>
              <tr className="bg-pine/10">
                <th className="p-4 font-bold">What it checks</th>
                <th className="p-4 font-bold">Dead-stock / discount tools</th>
                <th className="p-4 font-bold text-clay-deep">PruneSEO ✓</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand">
              {[
                ["Sales and orders", "Yes", "Yes"],
                ["Google clicks and impressions", "No", "Yes"],
                ["Google index status", "No", "Yes"],
                ["Internal links", "No", "Yes"],
                ["Protects products that rank", "No — a slow seller looks dead", "Yes — clicks save it"],
                ["Redirects to save traffic", "No", "Yes"],
                ["Applies changes with undo", "No — discount only", "Yes"],
                ["Before / after tracking", "No", "Yes"],
                ["White-label agency reports", "No", "Yes (Agency plan)"],
              ].map((r) => (
                <tr key={r[0]} className="bg-pine/[0.03]">
                  <td className="p-4 font-semibold">{r[0]}</td>
                  <td className="p-4 text-moss">{r[1]}</td>
                  <td className="p-4 font-semibold text-emerald-700">{r[2]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mx-auto mt-6 max-w-3xl text-center text-moss">Short version: they help you sell old stock. PruneSEO helps Google find — and trust — your good products again.</p>
      </section>

      {/* PRICING PREVIEW */}
      <section className="border-y border-sand bg-cream">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <p className="text-center text-sm font-bold uppercase tracking-widest text-clay-deep">Pricing</p>
          <h2 className="mx-auto mt-2 max-w-3xl text-center text-3xl font-black sm:text-4xl">Simple prices. <span className="script script-blue text-4xl sm:text-5xl">No hidden fees.</span> Cancel any time.</h2>
          <p className="mx-auto mt-4 max-w-2xl text-center text-moss">Every plan starts with a 14-day free trial. No card needed. Pay yearly and save 20% — that means about 2.5 months free.</p>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {PLANS.map((p) => (
              <div key={p.id} className={`rounded-3xl p-6 ${p.popular ? "border-2 border-pine bg-white shadow-xl" : "glass"}`}>
                {p.popular && <span className="rounded-full bg-clay px-3 py-1 text-xs font-bold text-ink">MOST POPULAR</span>}
                <h3 className="mt-3 text-xl font-bold">{p.name}</h3>
                <p className="mt-1 text-3xl font-black">${p.monthly}<span className="text-base font-normal text-moss"> / month</span></p>
                <p className="text-sm text-moss">or ${p.annualMonthly}/mo if you pay yearly (20% off) · {p.stores}</p>
                <p className="mt-2 text-sm text-moss">{p.blurb}</p>
                <ul className="mt-4 space-y-1.5 text-sm text-ink">{p.features.map((f) => <li key={f}>✓ {f}</li>)}</ul>
                <button onClick={() => setCheckoutPlan(p.id)} className={`${p.popular ? "btn-sun" : "grad-btn"} mt-6 w-full rounded-full py-2.5 font-bold`}>{p.cta}</button>
              </div>
            ))}
          </div>
          <p className="mt-6 text-center"><Link href="/pricing" className="font-bold text-clay-deep hover:text-clay-deep">See the full plan comparison →</Link></p>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <p className="text-center text-sm font-bold uppercase tracking-widest text-clay-deep">FAQ — Questions, answered simply</p>
        <h2 className="mt-2 text-center text-3xl font-black sm:text-4xl">Common questions</h2>
        <div className="mt-8 space-y-3">
          {faqs.map((f, i) => (
            <div key={f.q} className="glass overflow-hidden rounded-2xl">
              <button onClick={() => setFaqOpen(faqOpen === i ? null : i)} className="flex w-full items-center justify-between gap-4 p-5 text-left font-bold">
                {f.q}<span>{faqOpen === i ? "−" : "+"}</span>
              </button>
              {faqOpen === i && <p className="px-5 pb-5 leading-relaxed text-moss">{f.a}</p>}
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
        <div className="rounded-3xl bg-pine p-8 text-center shadow-2xl sm:p-12">
          <h2 className="text-3xl font-black text-white sm:text-4xl">Find your <span className="script script-sun text-4xl sm:text-5xl">dead products</span> today.</h2>
          <p className="mx-auto mt-3 max-w-2xl text-lg text-white/85">Try the demo now — no sign-up, no card. Or start your 14-day free trial and scan your real store.</p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/demo" className="rounded-full bg-white px-8 py-3.5 font-bold text-pine-deep shadow-lg">Try the live demo</Link>
            <Link href="/signup" className="btn-sun rounded-full px-8 py-3.5 font-bold shadow-lg">Start free trial</Link>
          </div>
          <div className="mx-auto mt-8 max-w-md"><WaitlistForm source="landing-cta" dark /></div>
          <p className="mt-3 text-sm text-white/85">Join the waitlist for launch news. We email rarely, and never share your email.</p>
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}
