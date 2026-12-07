import type { Metadata } from "next";
import "./globals.css";
import { PruneProvider } from "../lib/store";

export const metadata: Metadata = {
  title: "PruneSEO — Find Dead Products, Keep What Ranks | Shopify + WooCommerce",
  description: "PruneSEO joins Google Search Console, sales, and internal links to tell you exactly what to do with every product: Keep, Enrich, Merge, Redirect, Noindex/Draft, or Delete. Human approves everything. Nothing auto-deletes.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <PruneProvider>{children}</PruneProvider>
      </body>
    </html>
  );
}
