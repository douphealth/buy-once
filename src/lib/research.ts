import raw from "@/data/research.json";

export type Device = {
  id: string; slug: string; brand: string; model: string;
  category: "doorbell" | "camera" | "wearable"; market: string;
  without_plan: string; without_plan_recording: string; record_without_internet: string;
  vendor_independent: string; plan_monthly_usd: number | null; plan_annual_usd: number | null;
  device_price_assumption_usd: number | null; price_source_status: string;
  source_urls: string[]; reviewed: string; limitations: string;
  plan_id: string | null;
};
/** A maker's subscription. `checked` is the day the price was read on the maker's page; null = not read again since the record. */
export type Plan = {
  id: string; maker: string; name: string; covers: string; monthly_usd: number; annual_usd: number;
  gives: string; without: string; checked: string | null; note: string | null; source_url: string;
};

export const research = raw as unknown as { updated: string; market: string; count: number; license: string; devices: Device[]; plans: Plan[] };
export const devices = research.devices;
export const plans = research.plans;
export const planOf = (d: Device): Plan | null => plans.find((p) => p.id === d.plan_id) ?? null;
export const getDevice = (slug: string) => devices.find((d) => d.slug === slug);
/** The next n devices in the same category, wrapping round, so every device page is linked from n others. */
export const otherDevices = (d: Device, n = 5): Device[] => {
  const list = devices.filter((x) => x.category === d.category), i = list.findIndex((x) => x.slug === d.slug);
  return Array.from({ length: Math.min(n, list.length - 1) }, (_, k) => list[(i + k + 1) % list.length] as Device);
};
/** Devices from the other categories, offset by position, so small categories such as cameras are linked from many pages. */
export const otherCategoryDevices = (d: Device, n = 4): Device[] => {
  const list = devices.filter((x) => x.category !== d.category), i = devices.findIndex((x) => x.slug === d.slug);
  return Array.from({ length: Math.min(n, list.length) }, (_, k) => list[(i + k) % list.length] as Device);
};
/** "Google Nest" + "Nest Doorbell" reads as "Google Nest Doorbell", not "Google Nest Nest Doorbell". */
export const name = (d: Device) => {
  const last = d.brand.trim().split(/\s+/).pop() ?? "";
  return last && d.model.toLowerCase().startsWith(last.toLowerCase() + " ") ? `${d.brand} ${d.model.slice(last.length + 1)}` : `${d.brand} ${d.model}`;
};
export const categoryLabel = { doorbell: "Doorbell", camera: "Camera", wearable: "Smart ring" } as const;

export type Status = "yes" | "partial" | "no" | "unknown";
export function status(v: string): Status {
  const s = v.toLowerCase();
  if (s === "yes") return "yes";
  if (s === "no") return "no";
  if (s.startsWith("limited") || s.startsWith("conditional") || s.startsWith("generic")) return "partial";
  return "unknown";
}
export const statusLabel: Record<Status, string> = { yes: "Yes", partial: "With conditions", no: "No", unknown: "Not verified" };

/** Total cost of ownership over `years`. */
export function ownershipCost(o: { price: number; monthly: number; annual: number; billing: "monthly" | "annual" | "none"; years: number; trialMonths?: number; extras?: number; owned?: boolean }) {
  const months = Math.max(0, Math.round(o.years * 12) - (o.trialMonths ?? 0));
  // A yearly plan is paid for whole years, also when a trial or the horizon ends in the middle of one.
  const plan = o.billing === "none" ? 0 : o.billing === "monthly" ? o.monthly * months : o.annual * Math.ceil(months / 12);
  const hardware = o.owned ? 0 : o.price;
  return { hardware, plan, extras: o.extras ?? 0, total: hardware + plan + (o.extras ?? 0) };
}

export const usd = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
/** Prices as the maker prints them: cents only where there are any. */
export const price = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });

export type Fact = { key: string; label: string; verdict: Status; detail: string };
export function recordingStatus(d: Device): Status {
  // The original camera rows incorrectly used the wearable sentinel.
  if (d.category === "wearable") return "unknown";
  if (d.without_plan_recording === "not applicable") return "yes";
  return status(d.without_plan_recording);
}
export function subscriptionFree(d: Device) {
  return d.category === "wearable" ? d.brand === "RingConn" : recordingStatus(d) === "yes";
}
export function deviceFacts(d: Device): Fact[] {
  if (d.category === "wearable") return [
    { key: "metrics", label: "Metrics without membership", verdict: d.brand === "Oura" ? "partial" : "yes", detail: d.without_plan },
    d.brand === "Oura"
      ? { key: "history", label: "History & data export", verdict: "partial", detail: "Oura states that all data can be exported as CSV through Membership Hub without a membership. In the app only the three daily scores remain." }
      : { key: "history", label: "History & data export", verdict: "unknown", detail: "Historical data access and export without membership were not separately verified in this dataset." },
    { key: "account", label: "App & account independence", verdict: status(d.vendor_independent), detail: "Continued app access, account requirements and setup after vendor shutdown are not established." },
  ];
  return [
    { key: "recording", label: "Recording without a plan", verdict: recordingStatus(d), detail: d.without_plan },
    { key: "offline", label: "Recording without internet", verdict: status(d.record_without_internet), detail: offlineDetail(d) },
    { key: "retention", label: "Storage & retention", verdict: /three.hour|six hours|8 GB|128GB|512GB|512GB/i.test(d.without_plan) ? "partial" : "unknown", detail: `${d.without_plan} Exact retention depends on settings, capacity and usage; it is not separately verified here.` },
  ];
}
function offlineDetail(d: Device): string {
  const s = status(d.record_without_internet);
  if (s === "unknown") return "Not verified for this exact model. Local storage alone does not establish offline recording.";
  if (s === "no") return "This model saves video in the maker's cloud only, so nothing is recorded without internet.";
  return s === "yes" ? d.limitations : `${d.record_without_internet} ${d.limitations}`;
}
export function extrasNote(d: Device): string {
  if (d.slug === "blink-video-doorbell-2nd-gen") return "Sync Module required. For local clips a Sync Module 2 with a USB drive or a Sync Module XR with a microSD card; prices unverified.";
  if (d.slug === "unifi-g4-doorbell-pro") return "Compatible UniFi Protect console and storage required; prices unverified.";
  if (d.slug === "aqara-smart-video-doorbell-g4") return "Chime-based storage; microSD and wired power for continuous recording. Bundle contents unverified.";
  if (d.slug === "reolink-video-doorbell-poe") return "PoE power/network hardware and local storage required; prices unverified.";
  if (/microSD|SD recording/i.test(d.without_plan)) return "Local storage required; included storage and installation costs unverified.";
  return "Required extras and bundle contents not separately verified.";
}
export function planPrice(d: Device): number | null {
  // Legacy zeros represented an unresearched optional plan, not a free plan.
  return d.plan_annual_usd != null && d.plan_annual_usd > 0 ? d.plan_annual_usd : null;
}
export function planDescription(d: Device): string {
  if (d.category === "wearable") return d.brand === "Oura" ? "Membership required for detailed analysis" : "No subscription required for advertised core metrics";
  if (recordingStatus(d) === "no") return "Paid plan required for saved video";
  if (recordingStatus(d) === "partial") return "Recording with conditions; a plan adds more";
  return "No subscription required for local recording; optional services may cost extra";
}
/** Does the maker's plan decide whether recordings (or full ring metrics) are kept? */
export type PlanNeed = "none" | "conditional" | "needed";
export function planNeed(d: Device): PlanNeed {
  if (subscriptionFree(d)) return "none";
  return d.category !== "wearable" && recordingStatus(d) === "partial" ? "conditional" : "needed";
}
/** Price and origin of the plan in one line. */
export function planPriceLine(d: Device): string {
  const p = planOf(d);
  if (!p) return "Optional plan price not researched";
  return `${p.name}: ${price(p.annual_usd)}/year or ${price(p.monthly_usd)}/month · ${p.checked ? `price read ${p.checked}` : `record ${d.reviewed}`}`;
}
/** Subscription over `years`, paid yearly. Hardware is left out, so this stays known when accessory prices are not. */
export function subscriptionLine(d: Device, years = 3): string {
  const annual = planPrice(d), total = annual === null ? null : price(Math.round(annual * years * 100) / 100);
  const need = planNeed(d);
  if (need === "none") return "$0";
  if (need === "needed") return total ?? "Price unverified";
  return total === null ? "$0 with own storage" : `$0 with limits, ${total} with a plan`;
}
/** First year in which the yearly plan has cost more than the device itself; null when it never does within `max` years. */
export function planOvertakes(hardware: number, annual: number, max = 10): number | null {
  if (!(hardware > 0) || !(annual > 0)) return null;
  const year = Math.floor(hardware / annual) + 1;
  return year <= max ? year : null;
}
/** Cuts at a word, for descriptions in search results. */
export const shorten = (s: string, n = 155) => (s.length <= n ? s : `${s.slice(0, s.lastIndexOf(" ", n - 1)).replace(/[\s,;:.]+$/, "")}…`);
/** Incomplete totals stay unknown rather than substituting missing costs with zero. */
export function estimateCost(d: Device, years = 3): number | null {
  const price = d.device_price_assumption_usd;
  if (price == null) return null;
  // Camera/storage/installation requirements have no verified accessory prices.
  if (d.category !== "wearable") return null;
  if (d.brand === "RingConn") return price;
  const annual = planPrice(d);
  return annual == null ? null : price + annual * years;
}
export const freshness = { oldest: devices.map(d => d.reviewed).sort()[0], newest: devices.map(d => d.reviewed).sort().at(-1) };

export type DirectoryFilters = { q: string; cat: "all" | Device["category"]; free: boolean; offline: boolean; budget: number | undefined; sort: "name" | "cost" | "recent"; view: "grid" | "table" };
export function parseDirectoryFilters(s: Record<string, unknown>): DirectoryFilters {
  const budget = Number(s["budget"]);
  return { q: typeof s["q"] === "string" ? s["q"] : "", cat: s["cat"] === "doorbell" || s["cat"] === "camera" || s["cat"] === "wearable" ? s["cat"] : "all", free: s["free"] === true || s["free"] === "true", offline: s["offline"] === true || s["offline"] === "true", budget: s["budget"] !== undefined && Number.isFinite(budget) && budget >= 0 ? budget : undefined, sort: s["sort"] === "cost" || s["sort"] === "recent" ? s["sort"] : "name", view: s["view"] === "table" ? "table" : "grid" };
}
export function filterDevices(f: DirectoryFilters) {
  return devices.filter(d => (f.cat === "all" || d.category === f.cat) && name(d).toLowerCase().includes(f.q.toLowerCase()) && (!f.free || subscriptionFree(d)) && (!f.offline || (d.category !== "wearable" && status(d.record_without_internet) === "yes")) && (f.budget === undefined || (estimateCost(d) !== null && Number(estimateCost(d)) <= f.budget)))
    .sort((a, b) => f.sort === "recent" ? b.reviewed.localeCompare(a.reviewed) || name(a).localeCompare(name(b)) : f.sort === "cost" ? (estimateCost(a) ?? Infinity) - (estimateCost(b) ?? Infinity) || name(a).localeCompare(name(b)) : name(a).localeCompare(name(b)));
}
