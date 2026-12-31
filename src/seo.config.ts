// Site-wide SEO settings used by src/lib/seo-edge.ts, /sitemap.xml and /llms.txt.
export type SeoPage = { path: string; title: string; section?: string; desc?: string; lastmod?: string };
import { devices, name, research, shorten } from "@/lib/research";

export const SEO = {
  origin: "https://buyonce.site",
  pagesDevHost: "buy-once.pages.dev",
  name: "BuyOnce",
  description: "Source-linked research on smart doorbells, security cameras and smart rings: what still works without a subscription, total cost of ownership and evidence gaps.",
  lang: "en",
  logo: "/favicon.png" as string | undefined,
  sameAs: [] as string[],
  sectionNames: {} as Record<string, string>,
  keepTrailingSlash: false,
  // Google AdSense publisher ID ("ca-pub-…"). Empty = no ad code and no /ads.txt.
  adsenseClient: "",
};

export const LLMS_NOTES: string[] = [
  "Raw research data: https://buyonce.site/data/buyonce-research.csv",
  "Subscription prices with source and date read: https://buyonce.site/data/buyonce-plans.csv",
  "Each device page answers its questions with Yes, With conditions, No or Not verified, based on the maker's documentation. No device was physically tested. Prices are US dollars."
];

export function seoPages(): SeoPage[] {
  return [
    { path: "/", title: "BuyOnce — Smart devices. Real ownership.", section: "Start here" },
    { path: "/devices", title: "All researched devices", section: "Start here", lastmod: research.updated },
    { path: "/doorbells-without-subscription", title: "Video doorbells without a subscription", section: "Start here", desc: "Which doorbells save video without a plan, which only with conditions, and which save nothing.", lastmod: research.updated },
    { path: "/subscription-costs", title: "What doorbell, camera and ring subscriptions cost", section: "Start here", desc: "Ring, Google Home Premium, Blink, Wyze and Oura prices per month, per year and over five years.", lastmod: research.updated },
    { path: "/compare", title: "Compare devices", section: "Tools" },
    { path: "/calculator", title: "Subscription cost calculator", section: "Tools" },
    { path: "/quiz", title: "Which device fits you? Quiz", section: "Tools" },
    { path: "/methodology", title: "Methodology", section: "About the data", lastmod: research.updated },
    { path: "/privacy", title: "Privacy policy", section: "About the data" },
    ...devices.map((d) => ({ path: `/devices/${d.slug}`, title: `${name(d)} — what works without a subscription`, section: "Devices", desc: shorten(d.without_plan), lastmod: research.updated })),
  ];
}
