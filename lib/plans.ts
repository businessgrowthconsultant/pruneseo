export interface Plan {
  id: string;
  name: string;
  monthly: number;
  annualMonthly: number;
  stores: string;
  blurb: string;
  features: string[];
  cta: string;
  popular?: boolean;
}

export const PLANS: Plan[] = [
  {
    id: "single",
    name: "Single Store",
    monthly: 49,
    annualMonthly: 39,
    stores: "1 store",
    blurb: "For one store that needs a clean catalog.",
    features: ["1 Shopify or WooCommerce store", "Up to 2,000 products per scan", "All 6 dispositions + undo", "Before / after tracker", "Email support"],
    cta: "Start free trial",
  },
  {
    id: "growth",
    name: "Growth — 3 Stores",
    monthly: 99,
    annualMonthly: 79,
    stores: "3 stores",
    blurb: "For small agencies and owners with a few stores.",
    features: ["3 stores included", "Up to 5,000 products per scan", "Everything in Single Store", "CSV export + client reports", "Priority support"],
    cta: "Start free trial",
    popular: true,
  },
  {
    id: "agency",
    name: "Agency — 10 Stores",
    monthly: 199,
    annualMonthly: 159,
    stores: "10 stores",
    blurb: "For agencies that manage many client stores.",
    features: ["10 stores included", "Unlimited products per scan", "Everything in Growth", "White-label reports with your logo", "Extra stores: $15 each", "Slack support"],
    cta: "Start free trial",
  },
];

export const TRIAL_DAYS = 14;
export const ANNUAL_DISCOUNT = "20% off with yearly billing";
