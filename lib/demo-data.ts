export type IndexStatus = "Indexed" | "Not indexed" | "Crawled — not indexed";

export interface DemoProduct {
  id: string;
  name: string;
  sku: string;
  price: number;
  url: string;
  clicks90d: number;
  impressions90d: number;
  position: number; // avg Google position, 0 = never ranked
  indexStatus: IndexStatus;
  orders90d: number;
  revenue90d: number;
  internalLinks: number;
  backlinks: number;
  descWords: number;
  duplicateGroup: string | null; // null = unique
}

export const DEMO_STORE_LABEL = "Demo store — sample data, not a real client";

// 24 realistic products, deliberately varied so every disposition appears.
export const DEMO_PRODUCTS: DemoProduct[] = [
  { id: "p01", name: "Trailhead Insulated Water Bottle 1L", sku: "NW-BOT-001", price: 24.99, url: "/products/trailhead-insulated-bottle-1l", clicks90d: 412, impressions90d: 18400, position: 6.2, indexStatus: "Indexed", orders90d: 38, revenue90d: 949.62, internalLinks: 14, backlinks: 6, descWords: 210, duplicateGroup: null },
  { id: "p02", name: "Summit 2-Person Backpacking Tent", sku: "NW-TNT-002", price: 189.0, url: "/products/summit-2-person-tent", clicks90d: 298, impressions90d: 12100, position: 8.4, indexStatus: "Indexed", orders90d: 21, revenue90d: 3969.0, internalLinks: 11, backlinks: 9, descWords: 320, duplicateGroup: null },
  { id: "p03", name: "Ridgeline Merino Wool Base Layer", sku: "NW-APP-003", price: 59.99, url: "/products/ridgeline-merino-base-layer", clicks90d: 187, impressions90d: 9300, position: 9.1, indexStatus: "Indexed", orders90d: 15, revenue90d: 899.85, internalLinks: 9, backlinks: 3, descWords: 185, duplicateGroup: null },
  { id: "p04", name: "Trailhead Insulated Water Bottle 750ml", sku: "NW-BOT-004", price: 21.99, url: "/products/trailhead-insulated-bottle-750ml", clicks90d: 96, impressions90d: 5200, position: 11.3, indexStatus: "Indexed", orders90d: 9, revenue90d: 197.91, internalLinks: 6, backlinks: 1, descWords: 64, duplicateGroup: "bottle" },
  { id: "p05", name: "Trailhead Insulated Water Bottle 500ml", sku: "NW-BOT-005", price: 19.99, url: "/products/trailhead-insulated-bottle-500ml", clicks90d: 41, impressions90d: 2800, position: 14.7, indexStatus: "Indexed", orders90d: 4, revenue90d: 79.96, internalLinks: 3, backlinks: 0, descWords: 58, duplicateGroup: "bottle" },
  { id: "p06", name: "Campfire Enamel Mug — Forest Green", sku: "NW-MUG-006", price: 14.5, url: "/products/campfire-enamel-mug-green", clicks90d: 132, impressions90d: 6100, position: 7.8, indexStatus: "Indexed", orders90d: 26, revenue90d: 377.0, internalLinks: 8, backlinks: 2, descWords: 96, duplicateGroup: null },
  { id: "p07", name: "Campfire Enamel Mug — Rust Red", sku: "NW-MUG-007", price: 14.5, url: "/products/campfire-enamel-mug-red", clicks90d: 18, impressions90d: 900, position: 22.5, indexStatus: "Indexed", orders90d: 2, revenue90d: 29.0, internalLinks: 2, backlinks: 0, descWords: 52, duplicateGroup: "mug" },
  { id: "p08", name: "Alpine Down Sleeping Bag −5°C", sku: "NW-SLP-008", price: 249.0, url: "/products/alpine-down-sleeping-bag", clicks90d: 221, impressions90d: 10400, position: 5.9, indexStatus: "Indexed", orders90d: 12, revenue90d: 2988.0, internalLinks: 12, backlinks: 7, descWords: 280, duplicateGroup: null },
  { id: "p09", name: "Compass Pro Hiking Boots — Mens", sku: "NW-FTW-009", price: 129.99, url: "/products/compass-pro-hiking-boots-mens", clicks90d: 154, impressions90d: 7800, position: 10.2, indexStatus: "Indexed", orders90d: 11, revenue90d: 1429.89, internalLinks: 7, backlinks: 4, descWords: 240, duplicateGroup: null },
  { id: "p10", name: "Compass Pro Hiking Boots — Womens", sku: "NW-FTW-010", price: 129.99, url: "/products/compass-pro-hiking-boots-womens", clicks90d: 88, impressions90d: 4100, position: 13.6, indexStatus: "Indexed", orders90d: 7, revenue90d: 909.93, internalLinks: 5, backlinks: 1, descWords: 71, duplicateGroup: "boots" },
  { id: "p11", name: "Solar Lantern — USB Rechargeable", sku: "NW-LAN-011", price: 34.99, url: "/products/solar-lantern-usb", clicks90d: 76, impressions90d: 3900, position: 12.1, indexStatus: "Indexed", orders90d: 6, revenue90d: 209.94, internalLinks: 4, backlinks: 0, descWords: 88, duplicateGroup: null },
  { id: "p12", name: "Trail Mix Sampler Pack (2019 Holiday)", sku: "NW-FOD-012", price: 9.99, url: "/products/trail-mix-sampler-2019", clicks90d: 0, impressions90d: 12, position: 0, indexStatus: "Indexed", orders90d: 0, revenue90d: 0, internalLinks: 1, backlinks: 3, descWords: 45, duplicateGroup: null },
  { id: "p13", name: "Winter Gloves — Clearance 2021", sku: "NW-ACC-013", price: 12.0, url: "/products/winter-gloves-clearance-2021", clicks90d: 0, impressions90d: 8, position: 0, indexStatus: "Indexed", orders90d: 0, revenue90d: 0, internalLinks: 0, backlinks: 5, descWords: 38, duplicateGroup: null },
  { id: "p14", name: "Kids Rain Poncho — Dinosaur Print", sku: "NW-KID-014", price: 17.99, url: "/products/kids-rain-poncho-dino", clicks90d: 0, impressions90d: 0, position: 0, indexStatus: "Not indexed", orders90d: 0, revenue90d: 0, internalLinks: 0, backlinks: 0, descWords: 41, duplicateGroup: null },
  { id: "p15", name: "Tent Repair Patch Kit (Old Packaging)", sku: "NW-ACC-015", price: 6.99, url: "/products/tent-repair-patch-kit-old", clicks90d: 0, impressions90d: 0, position: 0, indexStatus: "Not indexed", orders90d: 0, revenue90d: 0, internalLinks: 0, backlinks: 0, descWords: 33, duplicateGroup: null },
  { id: "p16", name: "Hammock Straps — 2 Pack", sku: "NW-CMP-016", price: 16.99, url: "/products/hammock-straps-2-pack", clicks90d: 64, impressions90d: 2700, position: 15.8, indexStatus: "Indexed", orders90d: 3, revenue90d: 50.97, internalLinks: 3, backlinks: 0, descWords: 47, duplicateGroup: null },
  { id: "p17", name: "Portable Camp Stove — Single Burner", sku: "NW-CMP-017", price: 44.99, url: "/products/portable-camp-stove", clicks90d: 143, impressions90d: 6900, position: 9.7, indexStatus: "Indexed", orders90d: 10, revenue90d: 449.9, internalLinks: 6, backlinks: 2, descWords: 160, duplicateGroup: null },
  { id: "p18", name: "LED Headlamp 300 Lumen", sku: "NW-LAN-018", price: 22.99, url: "/products/led-headlamp-300", clicks90d: 0, impressions90d: 340, position: 0, indexStatus: "Crawled — not indexed", orders90d: 0, revenue90d: 0, internalLinks: 0, backlinks: 0, descWords: 55, duplicateGroup: null },
  { id: "p19", name: "Folding Camp Chair — Blue", sku: "NW-CMP-019", price: 39.99, url: "/products/folding-camp-chair-blue", clicks90d: 27, impressions90d: 1500, position: 19.4, indexStatus: "Indexed", orders90d: 1, revenue90d: 39.99, internalLinks: 2, backlinks: 0, descWords: 59, duplicateGroup: "chair" },
  { id: "p20", name: "Folding Camp Chair — Green", sku: "NW-CMP-020", price: 39.99, url: "/products/folding-camp-chair-green", clicks90d: 9, impressions90d: 620, position: 26.1, indexStatus: "Indexed", orders90d: 0, revenue90d: 0, internalLinks: 1, backlinks: 0, descWords: 54, duplicateGroup: "chair" },
  { id: "p21", name: "Waterproof Dry Bag 20L", sku: "NW-ACC-021", price: 27.99, url: "/products/waterproof-dry-bag-20l", clicks90d: 201, impressions90d: 8700, position: 7.3, indexStatus: "Indexed", orders90d: 17, revenue90d: 475.83, internalLinks: 10, backlinks: 5, descWords: 195, duplicateGroup: null },
  { id: "p22", name: "Trekking Poles — Carbon, Pair", sku: "NW-ACC-022", price: 89.99, url: "/products/trekking-poles-carbon", clicks90d: 0, impressions90d: 0, position: 0, indexStatus: "Not indexed", orders90d: 0, revenue90d: 0, internalLinks: 2, backlinks: 0, descWords: 120, duplicateGroup: null },
  { id: "p23", name: "Bear Canister — Food Storage", sku: "NW-CMP-023", price: 74.99, url: "/products/bear-canister", clicks90d: 52, impressions90d: 2400, position: 16.9, indexStatus: "Indexed", orders90d: 2, revenue90d: 149.98, internalLinks: 3, backlinks: 0, descWords: 68, duplicateGroup: null },
  { id: "p24", name: "Old Logo Sticker Pack (2018)", sku: "NW-ACC-024", price: 3.99, url: "/products/old-logo-sticker-pack", clicks90d: 0, impressions90d: 4, position: 0, indexStatus: "Indexed", orders90d: 0, revenue90d: 0, internalLinks: 0, backlinks: 1, descWords: 22, duplicateGroup: null },
];

export interface DemoStore {
  id: string;
  name: string;
  platform: "Shopify" | "WooCommerce";
  skus: number;
  multiplier: number; // deterministic scale applied to the 24-product demo set
  indexedTotal: number;
  clicksTotal90d: number;
}

export const DEMO_STORES: DemoStore[] = [
  { id: "northwind", name: "Northwind Outdoors", platform: "Shopify", skus: 1240, multiplier: 1, indexedTotal: 812, clicksTotal90d: 48210 },
  { id: "maple", name: "Maple & Co", platform: "WooCommerce", skus: 860, multiplier: 0.7, indexedTotal: 544, clicksTotal90d: 31840 },
  { id: "fern", name: "Fern Home Goods", platform: "Shopify", skus: 3100, multiplier: 1.6, indexedTotal: 1930, clicksTotal90d: 96400 },
];

export function scaleProduct(p: DemoProduct, m: number): DemoProduct {
  if (m === 1) return p;
  return {
    ...p,
    clicks90d: Math.round(p.clicks90d * m),
    impressions90d: Math.round(p.impressions90d * m),
    orders90d: Math.round(p.orders90d * m),
    revenue90d: Math.round(p.revenue90d * m * 100) / 100,
  };
}
