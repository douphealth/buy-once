import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { devices, getDevice, name, ownershipCost, price, planOf, planPrice, planNeed, planPriceLine, planOvertakes, extrasNote, type Device } from "@/lib/research";
import { parseScenario, scenarioSearch, type Billing, type ScenarioSearch } from "@/lib/scenario";
import { PageHead } from "@/components/site";
import { NumberField } from "@/components/NumberField";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/calculator")({
  validateSearch: (s: Record<string, unknown>): ScenarioSearch => parseScenario(s),
  head: () => ({
    meta: [
      { title: "Doorbell, camera and smart ring cost calculator — BuyOnce" },
      { name: "description", content: "Work out what a smart doorbell, camera or ring costs over 1 to 10 years, with subscription, trial months and accessories, in total and per year of use." },
      { property: "og:title", content: "Ownership cost lab — BuyOnce" },
      { property: "og:description", content: "The sticker price is the down payment. See the real total." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Calc,
});

const cents = (n: number) => Math.round(n * 100) / 100;
/** Hardware the device cannot do without and whose price is not in the records. */
const missingExtras = (d: Device) => /required/i.test(extrasNote(d)) && !/^Required extras/i.test(extrasNote(d));

function Calc() {
  const s = Route.useSearch();
  const dev = getDevice(s.d ?? "") ?? devices[0];
  if (!dev) throw new Error("No device records available");
  // A new device starts from its own record; everything typed for the last one is dropped with it.
  return <Lab key={dev.slug} dev={dev} start={s.d === dev.slug ? s : {}} unknownDevice={s.d !== undefined && s.d !== dev.slug} />;
}

function Lab({ dev, start, unknownDevice }: { dev: Device; start: ScenarioSearch; unknownDevice: boolean }) {
  const nav = Route.useNavigate();
  const plan = planOf(dev);
  const recordPlan = { annual: planPrice(dev), monthly: dev.plan_monthly_usd && dev.plan_monthly_usd > 0 ? dev.plan_monthly_usd : null };
  const [billing, setBilling] = useState<Billing>(start.b ?? (planNeed(dev) === "none" || planPrice(dev) === null ? "none" : "annual"));
  const [hardware, setHardware] = useState<number | null>(start.p ?? dev.device_price_assumption_usd);
  const [annual, setAnnual] = useState<number | null>(start.b === "annual" && start.c !== undefined ? start.c : recordPlan.annual);
  const [monthly, setMonthly] = useState<number | null>(start.b === "monthly" && start.c !== undefined ? start.c : recordPlan.monthly);
  const [years, setYears] = useState(start.y ?? 5);
  const [trial, setTrial] = useState<number | null>(start.t ?? 0);
  const [extras, setExtras] = useState<number | null>(start.x ?? 0);
  const [owned, setOwned] = useState(start.o ?? false);
  const [copied, setCopied] = useState<"" | "summary" | "link" | "failed">("");

  const planValue = billing === "annual" ? annual : billing === "monthly" ? monthly : 0;
  const missing = [!owned && hardware === null && "the device price", billing !== "none" && planValue === null && "the plan price"].filter((x): x is string => !!x);
  const base = { price: hardware ?? 0, monthly: monthly ?? 0, annual: annual ?? 0, billing, trialMonths: trial ?? 0, extras: extras ?? 0, owned };
  const r = ownershipCost({ ...base, years });
  const timeline = Array.from({ length: 10 }, (_, i) => ownershipCost({ ...base, years: i + 1 }).total);
  const max = Math.max(...timeline, 1);
  const complete = missing.length === 0;
  const yearlyPlan = billing === "annual" ? (annual ?? 0) : billing === "monthly" ? (monthly ?? 0) * 12 : 0;
  const overtakes = complete && !owned ? planOvertakes(hardware ?? 0, yearlyPlan) : null;
  const yearlySaving = monthly !== null && annual !== null ? cents(monthly * 12 - annual) : 0;
  const extrasOpen = missingExtras(dev) && !extras;
  const scenario = scenarioSearch({ d: dev.slug, p: hardware, b: billing, c: billing === "none" ? null : planValue, y: years, t: trial, x: extras, o: owned });
  const summary = `${name(dev)} over ${years} ${years === 1 ? "year" : "years"}: ${price(cents(r.total))} (device ${price(cents(r.hardware))}, plan ${price(cents(r.plan))}, extras ${price(cents(r.extras))}), ${price(cents(r.total / years))} per year. Own figures, BuyOnce cost lab.`;
  const copy = async (what: "summary" | "link") => {
    try {
      let text = summary;
      if (what === "link") {
        await nav({ search: scenario, replace: true, resetScroll: false });
        text = window.location.href;
      }
      await navigator.clipboard.writeText(text);
      setCopied(what);
    } catch { setCopied("failed"); }
    setTimeout(() => setCopied(""), 2500);
  };

  return (
    <>
      <PageHead kicker="Cost lab" title="The sticker price is just the down payment." />
      <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] gap-8 px-5 lg:grid-cols-[380px_minmax(0,1fr)]">
        <div className="space-y-5 border border-foreground bg-card p-6">
          {unknownDevice && <p role="status" className="border-l-2 border-primary pl-3 text-sm">The device in this link is not in our records. Choose one below.</p>}
          <div><label htmlFor="lab-device" className="eyebrow mb-2 block text-muted-foreground">Device</label><select id="lab-device" value={dev.slug} onChange={(e) => void nav({ search: { d: e.target.value }, replace: true, resetScroll: false })} className="min-h-11 w-full border border-input bg-background p-2">{devices.map((d) => <option key={d.slug} value={d.slug}>{name(d)}</option>)}</select></div>
          <div>
            <NumberField label="Device price (USD)" value={hardware} onChange={setHardware} max={5000} placeholder="Price in your cart" />
            <input aria-label="Device price slider" type="range" min={0} max={600} step={5} value={Math.min(hardware ?? 0, 600)} onChange={(e) => setHardware(+e.target.value)} className="mt-3 w-full accent-primary" />
            <p className="mt-1 text-xs text-muted-foreground">{dev.device_price_assumption_usd === null ? "No price in our record. Enter the one you see in the shop." : `Starting value ${price(dev.device_price_assumption_usd)}: ${dev.price_source_status}.`}</p>
          </div>
          <div role="group" aria-label="Plan billing">
            <p className="eyebrow mb-2 text-muted-foreground">Plan billing</p>
            <div className="grid grid-cols-3 border border-foreground">{(["monthly", "annual", "none"] as const).map((b) => <Button variant="ghost" key={b} aria-pressed={billing === b} onClick={() => setBilling(b)} className={cn("eyebrow h-11 rounded-none py-2", billing === b && "bg-foreground text-background")}>{b === "none" ? "no plan" : b}</Button>)}</div>
          </div>
          {billing === "annual" && <NumberField key="annual" label="Plan price per year (USD)" value={annual} onChange={setAnnual} max={2000} placeholder="Price of your plan" />}
          {billing === "monthly" && <NumberField key="monthly" label="Plan price per month (USD)" value={monthly} onChange={setMonthly} max={200} placeholder="Price of your plan" />}
          <p className="text-xs text-muted-foreground">{plan ? <>{planPriceLine(dev)}. {plan.note} <a href={plan.source_url} target="_blank" rel="noreferrer" className="text-primary underline underline-offset-4">Maker's price page</a></> : billing === "none" ? "Our record names no plan that you need for the core functions." : "We have not researched a plan price for this device. Enter the plan you intend to buy."}</p>
          <div><label htmlFor="lab-years" className="eyebrow mb-2 block text-muted-foreground">Years of use · {years}</label><input id="lab-years" type="range" min={1} max={10} value={years} onChange={(e) => setYears(+e.target.value)} className="w-full accent-primary" /></div>
          <details className="border-t border-border pt-4" open={extrasOpen || !!trial || !!extras || owned}>
            <summary className="eyebrow cursor-pointer py-2">Trial, accessories, already owned</summary>
            <div className="mt-4 space-y-4">
              <NumberField label="Free trial months" value={trial} onChange={setTrial} max={60} />
              <NumberField label="Accessories & fees (USD)" value={extras} onChange={setExtras} max={5000} hint={extrasNote(dev)} />
              <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" checked={owned} onChange={(e) => setOwned(e.target.checked)} className="size-4 accent-primary" />I already own it</label>
            </div>
          </details>
        </div>

        <div className="shadow-hard-lg border border-foreground bg-ink p-6 text-ink-foreground sm:p-8">
          <div aria-live="polite">
            <p className="eyebrow opacity-80">{name(dev)} · {years}-year total</p>
            <p className="font-display mt-2 break-words text-5xl leading-none md:text-7xl">{complete ? price(cents(r.total)) : "One figure missing"}</p>
            {complete
              ? <p className="mt-4 text-lg"><strong className="font-medium text-citron">{price(cents(r.total / years))} per year</strong> of use, {price(cents(r.total / years / 12))} per month.</p>
              : <p className="mt-4 text-sm">Enter {missing.join(" and ")} to see a total. We do not count an unknown price as zero.</p>}
          </div>
          {complete && <>
            {extrasOpen && <p className="mt-4 border-l-2 border-citron pl-3 text-sm">Not in this total yet: {extrasNote(dev)} Add the price under accessories.</p>}
            <div className="mt-6 flex h-4 overflow-hidden" aria-hidden="true">
              <div className="bg-citron transition-all duration-500" style={{ width: `${(r.hardware / (r.total || 1)) * 100}%` }} />
              <div className="bg-primary transition-all duration-500" style={{ width: `${(r.plan / (r.total || 1)) * 100}%` }} />
              <div className="bg-warn transition-all duration-500" style={{ width: `${(r.extras / (r.total || 1)) * 100}%` }} />
            </div>
            <ul className="eyebrow mt-3 flex flex-wrap gap-x-5 gap-y-2">
              {([["bg-citron", "Device", r.hardware], ["bg-primary", "Plan", r.plan], ["bg-warn", "Extras", r.extras]] as const).map(([tone, label, value]) => <li key={label} className="flex items-center gap-2"><span aria-hidden="true" className={cn("size-3 border border-ink-foreground/40", tone)} />{label} {price(cents(value))}</li>)}
            </ul>
            <ul className="mt-5 space-y-2 text-sm">
              {overtakes !== null && <li>From year {overtakes} on, the plan has cost more than the device.</li>}
              {billing !== "none" && yearlySaving > 0 && <li>{billing === "monthly" ? "Paying by the year would save" : "Paying by the year saves"} {price(yearlySaving)} a year against monthly billing.</li>}
              {billing === "none" && planNeed(dev) === "needed" && <li>Without a plan: {dev.without_plan}</li>}
            </ul>
            <p className="eyebrow mt-10 opacity-80">Total paid after each year</p>
            <div className="mt-3 flex h-40 items-end gap-2" aria-hidden="true">
              {timeline.map((t, i) => (
                <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                  <div className={cn("w-full transition-all duration-500", i < years ? "bg-citron" : "bg-ink-foreground/20")} style={{ height: `${(t / max) * 85}%` }} title={price(cents(t))} />
                  <span className="font-mono text-xs opacity-80">{i + 1}</span>
                </div>
              ))}
            </div>
            <details className="mt-4 text-sm">
              <summary className="cursor-pointer py-2">Show as a table</summary>
              <table className="mt-2 w-full text-left font-mono text-xs">
                <thead><tr className="border-b border-ink-foreground/30"><th scope="col" className="py-2">Years kept</th><th scope="col" className="py-2 text-right">Total</th><th scope="col" className="py-2 text-right">Per year</th></tr></thead>
                <tbody>{timeline.map((t, i) => <tr key={i} className="border-b border-ink-foreground/15"><th scope="row" className="py-1.5 font-normal">{i + 1}</th><td className="py-1.5 text-right">{price(cents(t))}</td><td className="py-1.5 text-right">{price(cents(t / (i + 1)))}</td></tr>)}</tbody>
              </table>
            </details>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button variant="outline" onClick={() => void copy("link")} className="h-11 text-foreground">{copied === "link" ? "Link copied ✓" : "Copy link to this result"}</Button>
              <Button variant="outline" onClick={() => void copy("summary")} className="h-11 text-foreground">{copied === "summary" ? "Copied ✓" : "Copy summary"}</Button>
            </div>
            <p role="status" className="mt-2 min-h-5 text-xs">{copied === "failed" ? "The browser did not allow copying. The address bar holds the link." : ""}</p>
            <p className="mt-2 text-xs opacity-80">A calculation from the figures you entered, not a quote. A yearly plan is counted in whole years. Tax, shipping, electricity and a later price rise are not included.</p>
          </>}
        </div>
      </div>
      <p className="mx-auto mt-8 max-w-7xl px-5 text-sm text-muted-foreground">See <Link to="/subscription-costs" className="text-primary underline underline-offset-4">what each subscription costs over five years</Link> or <Link to="/doorbells-without-subscription" className="text-primary underline underline-offset-4">which doorbells record without one</Link>.</p>
    </>
  );
}
