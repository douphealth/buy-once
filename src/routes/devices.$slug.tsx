import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { getDevice, name, categoryLabel, usd, price, planOf, subscriptionLine, shorten, otherCategoryDevices, otherDevices, deviceFacts, extrasNote, planDescription, planPrice, estimateCost } from "@/lib/research";
import { StatusPill } from "@/components/site";
import { Evidence } from "@/components/evidence";
import { Button } from "@/components/ui/button";
import { DeviceInsights } from "@/components/DeviceInsights";
import { AmazonPicks } from "@/components/AmazonPicks";
import { devicePicks } from "@/lib/picks";

export const Route = createFileRoute("/devices/$slug")({
  loader: ({ params }) => { const d = getDevice(params.slug); if (!d) throw notFound(); return d; },
  head: ({ loaderData: d }) => d ? ({
    meta: [
      { title: `${name(d)} without a subscription${name(d).length > 30 ? "" : " — BuyOnce"}` },
      { name: "description", content: shorten(d.without_plan) },
      { property: "og:title", content: `${name(d)}: what works without a plan` },
      { property: "og:description", content: shorten(d.without_plan) },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }) : { meta: [{ title: "Unavailable — BuyOnce" }, { name: "robots", content: "noindex" }] },
  component: DevicePage,
});

function DevicePage() {
  const d = Route.useLoaderData();
  const peers = otherDevices(d), plan = planOf(d);
  return (
    <article className="mx-auto max-w-5xl px-5 pt-12">
      <Link to="/devices" search={{ q: "", cat: "all", free: false, offline: false, budget: undefined, sort: "name", view: "grid" }} className="eyebrow text-muted-foreground hover:text-primary">← Directory</Link>
      <p className="eyebrow mt-8 text-primary">{categoryLabel[d.category]} · {d.market} · record dated {d.reviewed}</p>
      <h1 className="font-display animate-rise mt-3 text-6xl leading-[0.95] md:text-8xl">{name(d)}</h1>
      <blockquote className="animate-rise mt-8 border-l-4 border-primary pl-5 text-xl">{d.without_plan}</blockquote>

      <p className="mt-4 text-sm text-muted-foreground">A summary of the maker's documentation, not a test. Check the linked sources before you buy.</p>
      <div className="mt-10 grid gap-px border border-foreground bg-foreground sm:grid-cols-3">
        {deviceFacts(d).map((fact) => (
          <div key={fact.key} className="bg-card p-5">
            <p className="eyebrow text-muted-foreground">{fact.label}</p>
            <div className="mt-3"><StatusPill s={fact.verdict} /></div>
            <p className="mt-2 text-sm text-muted-foreground">{fact.detail}</p>
            <Evidence device={d} fact={fact} />
          </div>
        ))}
      </div>

      <div className="mt-10 grid gap-8 md:grid-cols-2">
        <div>
          <h2 className="font-display text-3xl">Money</h2>
          <dl className="mt-4 divide-y divide-border font-mono text-sm">
            <Row k="Device (dated / illustrative)" v={d.device_price_assumption_usd != null ? price(d.device_price_assumption_usd) : "Price unverified"} />
            {plan && <Row k="Plan" v={`${plan.name}, ${plan.covers}`} />}
            <Row k="Plan per month" v={d.plan_monthly_usd ? price(d.plan_monthly_usd) : "Not researched"} />
            <Row k="Plan per year" v={planPrice(d) !== null ? price(Number(planPrice(d))) : "Not researched"} />
            <Row k="Subscription over 3 years" v={subscriptionLine(d)} />
            <Row k="3-year estimated total" v={estimateCost(d) === null ? "Incomplete" : usd(Number(estimateCost(d)))} />
            <Row k="Device price status" v={d.price_source_status} />
          </dl>
          {plan && <p className="mt-3 text-xs text-muted-foreground">{plan.checked ? `Plan price read on ${plan.checked} on ` : "Plan price from the record; current price on "}<a href={plan.source_url} target="_blank" rel="noreferrer" className="text-primary underline underline-offset-4">{new URL(plan.source_url).hostname}</a>. {plan.note}</p>}
          <p className="mt-4 text-sm">{planDescription(d)}</p>
          <p className="mt-3 text-sm text-muted-foreground">Required extras: {extrasNote(d)}</p>
          <p className="mt-3 text-xs text-muted-foreground">US prices, not live quotes. Three-year estimates include annual membership where applicable, exclude trial, taxes and shipping, and remain incomplete when required costs are unresolved.</p>
          <Button asChild className="mt-5"><Link to="/calculator" search={{ d: d.slug }}>Calculate with your own prices →</Link></Button>
        </div>
        <div>
          <h2 className="font-display text-3xl">Limitations</h2>
          <p className="mt-4 text-muted-foreground">{d.limitations}</p>
          <h2 className="font-display mt-8 text-3xl">Sources</h2>
          <ol className="mt-3 space-y-2 text-sm">
            {d.source_urls.map((u, i) => <li key={u}><a href={u} target="_blank" rel="noreferrer" className="break-all text-primary underline-offset-4 hover:underline">[{i + 1}] {new URL(u).hostname}{new URL(u).pathname.slice(0, 50)}</a></li>)}
          </ol>
        </div>
      </div>

      <AmazonPicks title={`Where to buy the ${name(d)}`} intro="Prices change often, so we link to current listings rather than quoting a price." picks={devicePicks(d)} />
      <DeviceInsights d={d} />

      {peers.length > 0 && (
        <section className="mt-16 border-t border-foreground pt-8">
          <p className="eyebrow">Compare with</p>
          <div className="mt-4 flex flex-wrap gap-3">
            {peers.slice(0, 3).map((p) => <Link key={p.slug} to="/compare" search={{ a: d.slug, b: p.slug }} className="border border-foreground px-4 py-2 hover:bg-foreground hover:text-background">vs {name(p)}</Link>)}
          </div>
          <p className="eyebrow mt-8">More {categoryLabel[d.category].toLowerCase()} reviews</p>
          <ul className="mt-4 space-y-2">{peers.map((p) => <li key={p.slug}><Link to="/devices/$slug" params={{ slug: p.slug }} className="text-primary underline-offset-4 hover:underline">{name(p)}: what works without a subscription</Link></li>)}</ul>
          <p className="eyebrow mt-8">Other devices we checked</p>
          <ul className="mt-4 space-y-2">{otherCategoryDevices(d).map((p) => <li key={p.slug}><Link to="/devices/$slug" params={{ slug: p.slug }} className="text-primary underline-offset-4 hover:underline">{name(p)}</Link></li>)}</ul>
        </section>
      )}
    </article>
  );
}
const Row = ({ k, v }: { k: string; v: string }) => <div className="flex justify-between gap-4 py-2"><dt className="text-muted-foreground">{k}</dt><dd className="text-right">{v}</dd></div>;
