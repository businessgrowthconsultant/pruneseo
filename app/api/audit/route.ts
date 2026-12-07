import { NextResponse, type NextRequest } from "next/server";
import * as cheerio from "cheerio";
import type { AuditCheck, AuditResult } from "../../../lib/audit";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const MAX_BYTES = 2 * 1024 * 1024; // 2 MB of HTML, as promised
const TIMEOUT_MS = 10_000;
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36 PruneSEO-Audit/1.0";

function err(message: string, code: string, status: number) {
  return NextResponse.json({ ok: false, error: message, code }, { status });
}

function isBlockedHost(hostname: string): boolean {
  const h = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (h === "localhost" || h.endsWith(".localhost") || h === "::1" || h === "0.0.0.0") return true;
  // IPv4 private / loopback / link-local ranges.
  const m = h.match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)$/);
  if (m) {
    const a = Number(m[1]);
    const b = Number(m[2]);
    if (a === 10) return true;
    if (a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 0) return true;
  }
  return false;
}

function parseTarget(raw: string | null): URL | string {
  if (!raw || !raw.trim()) return "Please paste a website link, for example https://example.com";
  let text = raw.trim();
  if (text.length > 2048) return "That link is too long. Please paste a shorter URL.";
  if (!/^https?:\/\//i.test(text)) {
    // Accept a bare domain typed without a scheme — assume https.
    if (/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(text)) text = "https://" + text;
    else return "That does not look like a website link. It must start with http:// or https://";
  }
  let url: URL;
  try {
    url = new URL(text);
  } catch {
    return "That link is not a valid URL. Check it and try again.";
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    return "Only http:// and https:// links can be audited.";
  }
  if (!url.hostname) return "That link has no website address in it.";
  if (isBlockedHost(url.hostname)) {
    return "That address is a private or local address, so it cannot be audited from here.";
  }
  return url;
}

async function fetchHtml(url: URL): Promise<{ html: string; finalUrl: string; status: number; contentType: string; ms: number }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  const started = Date.now();
  try {
    const res = await fetch(url.toString(), {
      signal: controller.signal,
      headers: {
        "User-Agent": UA,
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
      },
      redirect: "follow",
    });
    const ms = Date.now() - started;
    const contentType = res.headers.get("content-type") ?? "";
    if (!res.ok) {
      throw new Error(`HTTP_${res.status}`);
    }
    if (contentType && !/text\/html|application\/xhtml\+xml/i.test(contentType)) {
      throw new Error(`NON_HTML:${contentType}`);
    }
    if (!res.body) throw new Error("EMPTY_BODY");
    // Stream with a hard size cap so a huge page cannot fill memory.
    const reader = res.body.getReader();
    const decoder = new TextDecoder("utf-8");
    const chunks: string[] = [];
    let total = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_BYTES) {
        try { await reader.cancel(); } catch { /* ignore */ }
        throw new Error("TOO_LARGE");
      }
      chunks.push(decoder.decode(value, { stream: true }));
    }
    chunks.push(decoder.decode());
    const html = chunks.join("");
    if (!html.trim()) throw new Error("EMPTY_BODY");
    return { html, finalUrl: res.url || url.toString(), status: res.status, contentType: contentType || "text/html", ms };
  } finally {
    clearTimeout(timer);
  }
}

function gradeFor(score: number): { grade: string; label: string } {
  if (score >= 90) return { grade: "A", label: "Excellent — only small fixes left" };
  if (score >= 75) return { grade: "B", label: "Good — fix the warnings to reach an A" };
  if (score >= 60) return { grade: "C", label: "Needs work — several important fixes" };
  if (score >= 40) return { grade: "D", label: "Poor — Google will struggle with this page" };
  return { grade: "F", label: "Critical — fix the failed checks first" };
}

function auditHtml(args: {
  requestedUrl: string;
  finalUrl: string;
  status: number;
  contentType: string;
  htmlBytes: number;
  fetchMs: number;
  html: string;
}): AuditResult {
  const $ = cheerio.load(args.html);
  const finalHost = (() => { try { return new URL(args.finalUrl).hostname.toLowerCase(); } catch { return ""; } })();

  const titleRaw = $("title").first().text().replace(/\s+/g, " ").trim();
  const title = titleRaw || null;
  const titleLength = titleRaw.length;

  const metaDescriptionRaw = ($('meta[name="description"]').attr("content") ?? "").replace(/\s+/g, " ").trim();
  const metaDescription = metaDescriptionRaw || null;
  const metaDescriptionLength = metaDescriptionRaw.length;

  const h1s = $("h1");
  const h1Count = h1s.length;
  const h1Text = h1Count > 0 ? (h1s.first().text().replace(/\s+/g, " ").trim() || null) : null;
  const h2Count = $("h2").length;
  const h3Count = $("h3").length;

  // Visible words: body text without scripts, styles and hidden template code.
  $("script, style, noscript, template, svg").remove();
  const bodyText = $("body").text().replace(/\s+/g, " ").trim();
  const wordCount = bodyText ? bodyText.split(" ").filter(Boolean).length : 0;

  let imagesTotal = 0;
  let imagesMissingAlt = 0;
  $("img").each((_, el) => {
    imagesTotal += 1;
    const alt = $(el).attr("alt");
    if (alt === undefined || alt.trim() === "") imagesMissingAlt += 1;
  });

  let internalLinks = 0;
  let externalLinks = 0;
  let totalLinks = 0;
  $("a[href]").each((_, el) => {
    const href = ($(el).attr("href") ?? "").trim();
    if (!href || href.startsWith("#") || href.startsWith("javascript:") || href.startsWith("mailto:") || href.startsWith("tel:")) return;
    totalLinks += 1;
    if (/^https?:\/\//i.test(href)) {
      try {
        const host = new URL(href).hostname.toLowerCase();
        if (host === finalHost || host === "www." + finalHost || finalHost === "www." + host) internalLinks += 1;
        else externalLinks += 1;
      } catch {
        internalLinks += 1; // Unparseable absolute link — count it, do not crash.
      }
    } else {
      internalLinks += 1; // Relative link = same site.
    }
  });

  const canonical = ($('link[rel="canonical"]').attr("href") ?? "").trim() || null;
  const hasViewport = Boolean($('meta[name="viewport"]').attr("content"));
  const charset =
    ($("meta[charset]").attr("charset") ?? "").trim() ||
    ($('meta[http-equiv="content-type" i]').attr("content") ?? "").trim();
  const hasCharset = Boolean(charset);
  const hasFavicon = $('link[rel~="icon" i]').length > 0;
  const robots = ($('meta[name="robots" i]').attr("content") ?? "").trim() || null;
  const ogTitle = ($('meta[property="og:title"]').attr("content") ?? "").trim() || null;
  const ogDescription = ($('meta[property="og:description"]').attr("content") ?? "").trim() || null;
  const ogImage = ($('meta[property="og:image"]').attr("content") ?? "").trim() || null;

  const checks: AuditCheck[] = [];

  // 1. Title — 12
  checks.push(
    !title
      ? { id: "title", label: "Page title", status: "fail", points: 0, maxPoints: 12, value: "Missing", detail: "This page has no <title> at all. Google and browsers show the URL instead.", fix: "Add a <title> of 30–60 characters that says what this page is about." }
      : titleLength >= 30 && titleLength <= 60
        ? { id: "title", label: "Page title", status: "pass", points: 12, maxPoints: 12, value: `${titleLength} characters`, detail: `“${title.slice(0, 80)}${title.length > 80 ? "…" : ""}”`, fix: "Nothing to fix — keep it." }
        : { id: "title", label: "Page title", status: "warning", points: 6, maxPoints: 12, value: `${titleLength} characters`, detail: `“${title.slice(0, 80)}${title.length > 80 ? "…" : ""}” — titles work best at 30–60 characters.`, fix: titleLength < 30 ? "Make the title longer and more descriptive (30–60 characters)." : "Shorten the title to 30–60 characters so Google does not cut it off." },
  );

  // 2. Meta description — 12
  checks.push(
    !metaDescription
      ? { id: "meta-description", label: "Meta description", status: "fail", points: 0, maxPoints: 12, value: "Missing", detail: "No meta description. Google writes its own snippet, which usually gets fewer clicks.", fix: "Add a meta description of 120–160 characters that tells people why to click." }
      : metaDescriptionLength >= 120 && metaDescriptionLength <= 160
        ? { id: "meta-description", label: "Meta description", status: "pass", points: 12, maxPoints: 12, value: `${metaDescriptionLength} characters`, detail: `“${metaDescription.slice(0, 100)}${metaDescription.length > 100 ? "…" : ""}”`, fix: "Nothing to fix — keep it." }
        : { id: "meta-description", label: "Meta description", status: "warning", points: 6, maxPoints: 12, value: `${metaDescriptionLength} characters`, detail: "Descriptions work best at 120–160 characters.", fix: metaDescriptionLength < 120 ? "Make the description longer (120–160 characters) and add the main benefit." : "Shorten the description to 120–160 characters so Google does not cut it off." },
  );

  // 3. H1 — 10
  checks.push(
    h1Count === 1
      ? { id: "h1", label: "Main heading (H1)", status: "pass", points: 10, maxPoints: 10, value: "1 H1", detail: h1Text ? `“${h1Text.slice(0, 80)}${h1Text.length > 80 ? "…" : ""}”` : "Exactly one H1 on the page.", fix: "Nothing to fix — keep it." }
      : h1Count === 0
        ? { id: "h1", label: "Main heading (H1)", status: "fail", points: 0, maxPoints: 10, value: "0 H1", detail: "No H1. Google and readers cannot tell what this page is mainly about.", fix: "Add exactly one H1 that matches the page topic." }
        : { id: "h1", label: "Main heading (H1)", status: "warning", points: 5, maxPoints: 10, value: `${h1Count} H1s`, detail: "More than one H1 confuses Google about the main topic.", fix: "Keep one H1. Change the others to H2." },
  );

  // 4. Heading structure — 8
  checks.push(
    h2Count >= 1
      ? { id: "headings", label: "Heading structure", status: "pass", points: 8, maxPoints: 8, value: `${h2Count} H2 · ${h3Count} H3`, detail: "The page is broken into sections with H2 headings.", fix: "Nothing to fix — keep it." }
      : h3Count > 0
        ? { id: "headings", label: "Heading structure", status: "warning", points: 4, maxPoints: 8, value: `0 H2 · ${h3Count} H3`, detail: "There are H3s but no H2s, so the outline skips a level.", fix: "Add H2 headings for the main sections, then H3s under them." }
        : { id: "headings", label: "Heading structure", status: "fail", points: 0, maxPoints: 8, value: "0 H2 · 0 H3", detail: "No sub-headings at all. Long text without sections is hard to read and scan.", fix: "Break the page into sections with H2 headings." },
  );

  // 5. Word count — 10
  checks.push(
    wordCount >= 300
      ? { id: "words", label: "Content amount", status: "pass", points: 10, maxPoints: 10, value: `${wordCount.toLocaleString()} words`, detail: "Enough visible text for Google to understand the page.", fix: "Nothing to fix — keep it." }
      : wordCount >= 100
        ? { id: "words", label: "Content amount", status: "warning", points: 5, maxPoints: 10, value: `${wordCount.toLocaleString()} words`, detail: "Thin content. Short pages rarely rank for anything competitive.", fix: "Add useful content until the page has at least 300 words." }
        : { id: "words", label: "Content amount", status: "fail", points: 0, maxPoints: 10, value: `${wordCount.toLocaleString()} words`, detail: "Almost no visible text on this page.", fix: "Add real content — at least 300 words that answer what the visitor came for." },
  );

  // 6. Images + alt text — 10
  if (imagesTotal === 0) {
    checks.push({ id: "images", label: "Images and alt text", status: "pass", points: 10, maxPoints: 10, value: "0 images", detail: "No images on this page, so there is no missing alt text to fix.", fix: "Nothing to fix. If you add images later, give each one alt text." });
  } else if (imagesMissingAlt === 0) {
    checks.push({ id: "images", label: "Images and alt text", status: "pass", points: 10, maxPoints: 10, value: `${imagesTotal} images · 0 missing alt`, detail: "Every image has alt text.", fix: "Nothing to fix — keep it." });
  } else {
    const pct = Math.round((imagesMissingAlt / imagesTotal) * 100);
    checks.push(
      pct <= 20
        ? { id: "images", label: "Images and alt text", status: "warning", points: 5, maxPoints: 10, value: `${imagesTotal} images · ${imagesMissingAlt} missing alt (${pct}%)`, detail: "Some images have no alt text, so screen readers and Google cannot describe them.", fix: "Add short, honest alt text to every image that is missing it." }
        : { id: "images", label: "Images and alt text", status: "fail", points: 0, maxPoints: 10, value: `${imagesTotal} images · ${imagesMissingAlt} missing alt (${pct}%)`, detail: "Most images have no alt text.", fix: "Add short, honest alt text to every image." },
    );
  }

  // 7. Internal links — 6
  checks.push(
    internalLinks >= 1
      ? { id: "internal-links", label: "Internal links", status: "pass", points: 6, maxPoints: 6, value: `${internalLinks} internal · ${externalLinks} external`, detail: "The page links to other pages on the same site, which helps Google find them.", fix: "Nothing to fix — keep it." }
      : { id: "internal-links", label: "Internal links", status: "fail", points: 0, maxPoints: 6, value: `0 internal · ${externalLinks} external`, detail: "No links to other pages on this site. This page is an island.", fix: "Add links to related pages on your own site." },
  );

  // 8. Canonical — 8
  checks.push(
    canonical
      ? { id: "canonical", label: "Canonical link", status: "pass", points: 8, maxPoints: 8, value: "Present", detail: `Points to ${canonical.slice(0, 80)}${canonical.length > 80 ? "…" : ""}`, fix: "Nothing to fix — keep it." }
      : { id: "canonical", label: "Canonical link", status: "warning", points: 4, maxPoints: 8, value: "Missing", detail: "No canonical tag. If the same content exists at two URLs, Google has to guess which one counts.", fix: "Add <link rel=\"canonical\"> with this page's own URL." },
  );

  // 9. Viewport — 6
  checks.push(
    hasViewport
      ? { id: "viewport", label: "Mobile viewport", status: "pass", points: 6, maxPoints: 6, value: "Present", detail: "The page tells phones how wide it should be.", fix: "Nothing to fix — keep it." }
      : { id: "viewport", label: "Mobile viewport", status: "fail", points: 0, maxPoints: 6, value: "Missing", detail: "No viewport tag. On phones this page will look tiny or broken.", fix: "Add <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">." },
  );

  // 10. Open Graph — 8
  const ogCount = [ogTitle, ogDescription, ogImage].filter(Boolean).length;
  checks.push(
    ogCount === 3
      ? { id: "open-graph", label: "Social sharing (Open Graph)", status: "pass", points: 8, maxPoints: 8, value: "Title + description + image", detail: "Links shared on Facebook, WhatsApp and LinkedIn will show a proper preview.", fix: "Nothing to fix — keep it." }
      : ogCount === 2
        ? { id: "open-graph", label: "Social sharing (Open Graph)", status: "warning", points: 5, maxPoints: 8, value: `${ogCount} of 3 set`, detail: `Missing: ${[!ogTitle && "og:title", !ogDescription && "og:description", !ogImage && "og:image"].filter(Boolean).join(", ")}.`, fix: "Add the missing Open Graph tag(s) so shared links show a full preview." }
        : ogCount === 1
          ? { id: "open-graph", label: "Social sharing (Open Graph)", status: "warning", points: 3, maxPoints: 8, value: `${ogCount} of 3 set`, detail: `Only ${ogTitle ? "og:title" : ogDescription ? "og:description" : "og:image"} is set.`, fix: "Add og:title, og:description and og:image so shared links show a full preview." }
          : { id: "open-graph", label: "Social sharing (Open Graph)", status: "fail", points: 0, maxPoints: 8, value: "0 of 3 set", detail: "No Open Graph tags. Shared links will show a plain link with no preview.", fix: "Add og:title, og:description and og:image." },
  );

  // 11. Charset — 4
  checks.push(
    hasCharset
      ? { id: "charset", label: "Character set", status: "pass", points: 4, maxPoints: 4, value: "Present", detail: "The page declares its character set, so text displays correctly.", fix: "Nothing to fix — keep it." }
      : { id: "charset", label: "Character set", status: "warning", points: 2, maxPoints: 4, value: "Missing", detail: "No charset declared. Special characters can display wrong.", fix: "Add <meta charset=\"utf-8\"> at the top of <head>." },
  );

  // 12. Favicon — 3
  checks.push(
    hasFavicon
      ? { id: "favicon", label: "Favicon", status: "pass", points: 3, maxPoints: 3, value: "Present", detail: "The page links a favicon for the browser tab.", fix: "Nothing to fix — keep it." }
      : { id: "favicon", label: "Favicon", status: "warning", points: 1, maxPoints: 3, value: "Missing", detail: "No favicon link found. The browser tab shows a generic icon.", fix: "Add a favicon and link it with <link rel=\"icon\">." },
  );

  // 13. Robots meta — 3
  checks.push(
    robots
      ? { id: "robots", label: "Robots meta", status: "pass", points: 3, maxPoints: 3, value: robots.slice(0, 60), detail: "The page tells search engines how to handle it.", fix: "Nothing to fix — keep it." }
      : { id: "robots", label: "Robots meta", status: "warning", points: 2, maxPoints: 3, value: "Missing", detail: "No robots meta tag. Google uses its defaults, which is usually fine.", fix: "Optional: add <meta name=\"robots\" content=\"index, follow\"> if you want this page indexed." },
  );

  const score = checks.reduce((s, c) => s + c.points, 0);
  const { grade, label } = gradeFor(score);
  const issues = checks.filter((c) => c.status !== "pass");

  return {
    ok: true,
    requestedUrl: args.requestedUrl,
    url: args.finalUrl,
    redirected: args.requestedUrl !== args.finalUrl,
    status: args.status,
    contentType: args.contentType,
    htmlBytes: args.htmlBytes,
    fetchMs: args.fetchMs,
    title,
    titleLength,
    metaDescription,
    metaDescriptionLength,
    h1Count,
    h1Text,
    h2Count,
    h3Count,
    wordCount,
    imagesTotal,
    imagesMissingAlt,
    internalLinks,
    externalLinks,
    totalLinks,
    canonical,
    hasViewport,
    hasCharset,
    hasFavicon,
    robots,
    ogTitle,
    ogDescription,
    ogImage,
    score,
    grade,
    gradeLabel: label,
    checks,
    issues,
  };
}

async function handle(raw: string | null): Promise<NextResponse> {
  const target = parseTarget(raw);
  if (typeof target === "string") return err(target, "invalid_url", 400);

  let fetched;
  try {
    fetched = await fetchHtml(target);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Fetch failed";
    if (msg.startsWith("HTTP_")) {
      const code = msg.slice(5);
      return err(`The site returned HTTP ${code}, so there was no page to audit. Check the link and try again.`, "http_error", 502);
    }
    if (msg.startsWith("NON_HTML:")) {
      const ct = msg.slice("NON_HTML:".length);
      return err(`That link is not a web page (it is ${ct}). Paste a link to an HTML page.`, "not_html", 415);
    }
    if (msg === "TOO_LARGE") return err("That page is larger than 2 MB, so it was not audited.", "too_large", 413);
    if (msg === "EMPTY_BODY" || msg === "EMPTY") return err("That page came back empty, so there was nothing to audit.", "empty_page", 502);
    if (e instanceof DOMException && e.name === "AbortError") {
      return err("The site took longer than 10 seconds to answer, so the audit timed out. Try again later.", "timeout", 504);
    }
    if (e instanceof Error && e.name === "AbortError") {
      return err("The site took longer than 10 seconds to answer, so the audit timed out. Try again later.", "timeout", 504);
    }
    return err("That site could not be reached. Check the link, and check the site is online, then try again.", "unreachable", 502);
  }

  const result = auditHtml({
    requestedUrl: target.toString(),
    finalUrl: fetched.finalUrl,
    status: fetched.status,
    contentType: fetched.contentType,
    htmlBytes: new TextEncoder().encode(fetched.html).length,
    fetchMs: fetched.ms,
    html: fetched.html,
  });
  return NextResponse.json(result);
}

export async function GET(req: NextRequest) {
  return handle(req.nextUrl.searchParams.get("url"));
}

export async function POST(req: NextRequest) {
  let body: unknown = null;
  try {
    body = await req.json();
  } catch {
    return err("Send a JSON body like { \"url\": \"https://example.com\" }.", "invalid_body", 400);
  }
  const url = (body as { url?: unknown } | null)?.url;
  return handle(typeof url === "string" ? url : null);
}
