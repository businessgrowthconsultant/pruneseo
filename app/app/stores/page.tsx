"use client";

import { useState } from "react";
import { DemoBadge } from "../../../components/ui";
import { usePrune, type Connection } from "../../../lib/store";
import { DEMO_STORES } from "../../../lib/demo-data";
import { isSupabaseConfigured } from "../../../lib/supabase";

function Field({ label, value, onChange, placeholder, type = "text" }: { label: string; value: string; onChange: (v: string) => void; placeholder: string; type?: string }) {
  return (
    <div>
      <label className="block text-sm font-semibold">{label}</label>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 outline-none placeholder:text-violet-400 focus:border-fuchsia-400" />
    </div>
  );
}

export default function StoresPage() {
  const { store, setStore, connections, saveConnection, removeConnection, runScan, scanProgress } = usePrune();
  const [shopDomain, setShopDomain] = useState("");
  const [shopToken, setShopToken] = useState("");
  const [wooUrl, setWooUrl] = useState("");
  const [wooKey, setWooKey] = useState("");
  const [wooSecret, setWooSecret] = useState("");
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");

  const connectShopify = () => {
    setErr(""); setOk("");
    if (!/^[a-z0-9][a-z0-9-]*\.myshopify\.com$/i.test(shopDomain.trim())) { setErr("Shopify: the store domain must look like your-store.myshopify.com"); return; }
    if (shopToken.trim().length < 20) { setErr("Shopify: the access token looks too short — a real Shopify access token is much longer."); return; }
    saveConnection({ type: "shopify", label: shopDomain.trim(), status: "connected-demo", detail: "Demo mode — saved in your browser only. A real connection needs a Shopify app token from your store." });
    setOk("Shopify store saved (demo mode). In a real setup this token would be stored in Supabase, not in the browser.");
  };

  const connectWoo = () => {
    setErr(""); setOk("");
    let u: URL;
    try { u = new URL(wooUrl.trim()); } catch { setErr("WooCommerce: enter a full site URL, starting with https://"); return; }
    if (u.protocol !== "https:") { setErr("WooCommerce: the site URL must start with https://"); return; }
    if (!/^ck_[A-Za-z0-9]{10,}$/.test(wooKey.trim())) { setErr("WooCommerce: the consumer key must start with ck_ and be at least 10 characters after it."); return; }
    if (!/^cs_[A-Za-z0-9]{10,}$/.test(wooSecret.trim())) { setErr("WooCommerce: the consumer secret must start with cs_ and be at least 10 characters after it."); return; }
    saveConnection({ type: "woocommerce", label: u.hostname, status: "connected-demo", detail: "Demo mode — saved in your browser only. A real connection uses your WooCommerce REST API keys." });
    setOk("WooCommerce store saved (demo mode).");
  };

  const conn = (t: Connection["type"]) => connections.find((c) => c.type === t);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-black">Stores &amp; connections</h1>
          <p className="mt-1 max-w-2xl text-violet-300">Switch stores, connect Google Search Console, Shopify, or WooCommerce. Real connections need your own keys — nothing here connects to a real store yet.</p>
        </div>
        <DemoBadge />
      </div>

      <h2 className="mt-8 text-xl font-bold">Your stores (agency switcher)</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        {DEMO_STORES.map((s) => (
          <button key={s.id} onClick={() => setStore(s.id)} className={`rounded-3xl p-5 text-left ${store.id === s.id ? "border-2 border-fuchsia-400 bg-fuchsia-500/10" : "glass"}`}>
            <p className="text-lg font-bold">{s.name}</p>
            <p className="mt-1 text-sm text-violet-300">{s.platform} · {s.skus.toLocaleString()} SKUs</p>
            <p className="mt-1 text-sm text-violet-300">{s.indexedTotal.toLocaleString()} indexed pages · {s.clicksTotal90d.toLocaleString()} clicks (90d)</p>
            <p className="mt-3 text-sm font-bold text-fuchsia-300">{store.id === s.id ? "✓ Active store" : "Switch to this store"}</p>
          </button>
        ))}
      </div>

      <h2 className="mt-10 text-xl font-bold">Connections</h2>
      <p className="mt-1 text-sm text-violet-300">Supabase: {isSupabaseConfigured ? "connected — connections save to your account." : "not connected — demo mode saves connections in your browser only."}</p>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className="glass rounded-3xl p-6">
          <h3 className="text-lg font-bold">🔍 Google Search Console</h3>
          <p className="mt-2 text-sm leading-relaxed text-violet-200">GSC gives us clicks, impressions, and index status. A real connection uses Google OAuth — it needs GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET set in the server environment.</p>
          {conn("gsc") ? (
            <div className="mt-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm text-emerald-200">Connected (demo): {conn("gsc")!.label}<button onClick={() => removeConnection("gsc")} className="ml-2 underline">Remove</button></div>
          ) : (
            <button onClick={() => saveConnection({ type: "gsc", label: "Google account (demo)", status: "needs-credentials", detail: "Demo mode — Google OAuth is not configured." })} className="mt-4 w-full rounded-full border border-white/20 bg-white/5 py-2.5 font-bold">Connect with Google (demo)</button>
          )}
          <p className="mt-2 text-xs text-amber-300">⚠ Demo mode: Google OAuth is not configured. Set GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET to enable a real connection.</p>
        </div>

        <div className="glass rounded-3xl p-6">
          <h3 className="text-lg font-bold">🛍️ Shopify</h3>
          <p className="mt-2 text-sm text-violet-200">Connect with your store domain and an access token from a Shopify app. We never ask for your store password.</p>
          <div className="mt-4 space-y-3">
            <Field label="Store domain" value={shopDomain} onChange={setShopDomain} placeholder="your-store.myshopify.com" />
            <Field label="Access token" value={shopToken} onChange={setShopToken} placeholder="shpat_••••••••••••••••" type="password" />
          </div>
          {conn("shopify") && <p className="mt-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm text-emerald-200">Connected (demo): {conn("shopify")!.label} <button onClick={() => removeConnection("shopify")} className="ml-2 underline">Remove</button></p>}
          <button onClick={connectShopify} className="grad-btn mt-4 w-full rounded-full py-2.5 font-bold">Save Shopify connection</button>
        </div>

        <div className="glass rounded-3xl p-6">
          <h3 className="text-lg font-bold">🛒 WooCommerce</h3>
          <p className="mt-2 text-sm text-violet-200">Connect with your site URL and REST API keys (consumer key + consumer secret) from WooCommerce → Settings → Advanced → REST API.</p>
          <div className="mt-4 space-y-3">
            <Field label="Site URL" value={wooUrl} onChange={setWooUrl} placeholder="https://yourstore.com" />
            <Field label="Consumer key" value={wooKey} onChange={setWooKey} placeholder="ck_••••••••••••••••" />
            <Field label="Consumer secret" value={wooSecret} onChange={setWooSecret} placeholder="cs_••••••••••••••••" type="password" />
          </div>
          {conn("woocommerce") && <p className="mt-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm text-emerald-200">Connected (demo): {conn("woocommerce")!.label} <button onClick={() => removeConnection("woocommerce")} className="ml-2 underline">Remove</button></p>}
          <button onClick={connectWoo} className="grad-btn mt-4 w-full rounded-full py-2.5 font-bold">Save WooCommerce connection</button>
        </div>
      </div>

      {err && <p className="mt-4 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">{err}</p>}
      {ok && <p className="mt-4 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-sm text-emerald-200">{ok}</p>}

      <div className="glass mt-8 rounded-3xl p-6">
        <h3 className="text-lg font-bold">Run a fresh scan</h3>
        <p className="mt-1 text-sm text-violet-200">Re-runs the disposition engine on the current store's demo data and refreshes every number in the app.</p>
        <button onClick={runScan} disabled={scanProgress !== null} className="grad-btn mt-4 rounded-full px-6 py-3 font-bold disabled:opacity-50">{scanProgress !== null ? `Scanning… ${scanProgress}%` : "▶ Run scan"}</button>
        {scanProgress !== null && <div className="mt-4 h-2 w-full max-w-md overflow-hidden rounded-full bg-white/10"><div className="h-full bg-gradient-to-r from-violet-500 to-fuchsia-500 transition-all" style={{ width: `${scanProgress}%` }} /></div>}
      </div>
    </div>
  );
}
