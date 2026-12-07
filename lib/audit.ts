// Shared types for the real website audit.
// The API route produces AuditResult; the /audit page renders it.
// Every number in AuditResult comes from the live fetched page — never demo data.

export type CheckStatus = "pass" | "warning" | "fail";

export interface AuditCheck {
  id: string;
  label: string;
  status: CheckStatus;
  points: number;
  maxPoints: number;
  value: string;
  detail: string;
  fix: string;
}

export interface AuditResult {
  ok: true;
  requestedUrl: string;
  url: string;
  redirected: boolean;
  status: number;
  contentType: string;
  htmlBytes: number;
  fetchMs: number;
  title: string | null;
  titleLength: number;
  metaDescription: string | null;
  metaDescriptionLength: number;
  h1Count: number;
  h1Text: string | null;
  h2Count: number;
  h3Count: number;
  wordCount: number;
  imagesTotal: number;
  imagesMissingAlt: number;
  internalLinks: number;
  externalLinks: number;
  totalLinks: number;
  canonical: string | null;
  hasViewport: boolean;
  hasCharset: boolean;
  hasFavicon: boolean;
  robots: string | null;
  ogTitle: string | null;
  ogDescription: string | null;
  ogImage: string | null;
  score: number;
  grade: string;
  gradeLabel: string;
  checks: AuditCheck[];
  issues: AuditCheck[];
}

export interface AuditError {
  ok: false;
  error: string;
  code: string;
}
