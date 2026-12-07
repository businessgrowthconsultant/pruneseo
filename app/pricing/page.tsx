"use client";

import { useState } from "react";
import { SiteNav, SiteFooter, CheckoutModal } from "../../components/ui";
import { PLANS } from "../../lib/plans";
import { usePrune } from "../../lib/store";

export default function PricingPage() {
  const [annual, setAnnual] = useState(false);
  const { setCheckoutPlan } = usePrune();
  return (
    <div className="min-h-screen bg-gradient-to-b from-ink via-[#221040] to-ink">
      <SiteNav />
      <CheckoutModal />
      <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <h1 className="text-center text-4xl font-black sm:text-5xl">Pricing, in plain words</h1>
        <p className="mx-auto mt-4 max-w-2xl text-center text-lg text-violet-200">
          Every plan starts free for 14 days. No card needed. After the trial, you pay per month — or pay for a whole year and save 20%.
        </p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <span className={!annual ? "font-bold" : "text-violet-300"}>Pay monthly</span>
          <button onClick={() => setAnnual(!annual)} className="relative h-8 w-14 rounded-full bg-fuchsia-600" aria-label="Toggle yearly billing">
            <span className={`absolute top-1 h-6 w-6 rounded-full bg-white transition-all ${annual ? "left-7" : "left-1"}`} />
          </button>
          <span className={annual ? "font-bold" : "text-violet-300"}>Pay yearly <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-xs font-bold text-emerald-300">save 20%</span></span>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {PLANS.map((p) => {
            const price = annual ? p.annualMonthly : p.monthly;
            return (
              <div key={p.id} className={`rounded-3xl p-6 ${p.popular ? "border-2 border-fuchsia-400 bg-fuchsia-500/10" : "glass"}`}>
                {p.popular && <span className="rounded-full bg-fuchsia-500 px-3 py-1 text-xs font-bold">MOST POPULAR</span>}
                <h2 className="mt-3 text-xl font-bold">{p.name}</h2>
                <p className="mt-1 text-4xl font-black">${price}<span className="text-base font-normal text-violet-300"> / month</span></p>
                <p className="text-sm text-violet-300">{annual ? `Billed yearly — $${price * 12} per year. You save $${(p.monthly - p.annualMonthly) * 12} a year.` : `Billed monthly. Yearly price: $${p.annualMonthly}/mo.`} · {p.stores}</p>
                <p className="mt-2 text-violet-200">{p.blurb}</p>
                <ul className="mt-4 space-y-1.5 text-sm">{p.features.map((f) => <li key={f}>✓ {f}</li>)}</ul>
                <button onClick={() => setCheckoutPlan(p.id)} className="grad-btn mt-6 w-full rounded-full py-2.5 font-bold">{p.cta}</button>
              </div>
            );
          })}
        </div>

        <div className="mx-auto mt-12 max-w-5xl overflow-x-auto rounded-3xl">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="bg-white/10">
                <th className="p-4">Feature</th>
                <th className="p-4">Single Store — $49</th>
                <th className="p-4">Growth — $99</th>
                <th className="p-4">Agency — $199</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {[
                ["Stores included", "1", "3", "10"],
                ["Products per scan", "2,000", "5,000", "Unlimited"],
                ["All 6 dispositions + undo", "✓", "✓", "✓"],
                ["Before / after tracker", "✓", "✓", "✓"],
                ["CSV export + client reports", "—", "✓", "✓"],
                ["White-label reports (your logo)", "—", "—", "✓"],
                ["Extra stores", "—", "—", "$15 each"],
                ["Support", "Email", "Priority", "Slack"],
              ].map((r) => (
                <tr key={r[0]} className="bg-white/[.03]">
                  {r.map((c, i) => <td key={i} className={`p-4 ${i === 0 ? "font-semibold" : ""}`}>{c}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="glass mx-auto mt-10 max-w-3xl rounded-3xl p-6">
          <h2 className="text-xl font-bold">How the free trial works</h2>
          <p className="mt-2 leading-relaxed text-violet-200">
            You get 14 days free, with every feature of your plan. No card is needed to start. When the 14 days end, you choose a plan — or you stop. We never charge you without telling you first. Billing is not live yet: today, starting a trial saves your email and we will email you when billing opens.
          </p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
