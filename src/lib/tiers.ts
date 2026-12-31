export const TIER_IDS = [
  "mobile-fix",
  "speed-seo",
  "booking-capture",
  "rebuild-lite",
] as const;

export type TierId = (typeof TIER_IDS)[number];

export type Tier = {
  id: TierId;
  name: string;
  price: number;
  turnaround: string;
  summary: string;
  scope: string[];
  callout?: string;
};

export const tiers: Tier[] = [
  {
    id: "mobile-fix",
    name: "Mobile fix",
    price: 249,
    turnaround: "2 days",
    summary: "The site is hard to use on a phone. I repair the layout, tap targets, and call button.",
    scope: [
      "Viewport and overflow repaired on the pages you send",
      "Tap-to-call and menu usable at 375px width",
      "Text, buttons, and forms readable without pinch-zoom",
      "Written note of what changed",
    ],
  },
  {
    id: "speed-seo",
    name: "Speed and SEO",
    price: 549,
    turnaround: "3–4 days",
    summary: "Pages are slow, or search titles and headings are missing. I fix the technical basics and remeasure.",
    scope: [
      "Image weight, caching, and render-blocking files on key pages",
      "Title, meta description, and H1 on the pages we list",
      "Sitemap, robots, and canonical tags checked",
      "Before and after speed numbers on the same URLs",
    ],
  },
  {
    id: "booking-capture",
    name: "Booking capture",
    price: 895,
    turnaround: "5–7 days",
    callout: "Best for Service Businesses",
    summary: "People cannot book or send a job request from the site. I put a working form or booking path on the pages that need it.",
    scope: [
      "Contact or appointment request form that actually submits",
      "Phone and form reachable from the main service pages",
      "Spam honeypot and a clear success or error state",
      "You own the form inbox and any booking account",
    ],
  },
  {
    id: "rebuild-lite",
    name: "Rebuild lite",
    price: 1295,
    turnaround: "2 weeks",
    summary: "The current site is past repair. I rebuild a small service site and keep the URLs that already rank.",
    scope: [
      "Home, services, contact, and the pages we agree in the quote",
      "Mobile layout, speed basics, and local titles",
      "301 redirects for URLs that move",
      "Domain, content, and accounts stay in your name",
    ],
  },
];

export function isTierId(value: string | null | undefined): value is TierId {
  return !!value && (TIER_IDS as readonly string[]).includes(value);
}

export function formatPrice(amount: number): string {
  return `$${amount.toLocaleString("en-US")}`;
}
