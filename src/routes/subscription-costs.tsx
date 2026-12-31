import { createFileRoute, Link } from "@tanstack/react-router";
import { devices, name, planNeed, plans, price, type Plan } from "@/lib/research";
import { PageHead } from "@/components/site";

const total = (p: Plan, years: number) => price(Math.round(p.annual_usd * years * 100) / 100);
const single = plans.filter((p) => /^one (device|camera)/.test(p.covers)).sort((a, b) => a.annual_usd - b.annual_usd);
const low = single[0]!, high = single.at(-1)!;
const checkedOn = plans.map((p) => p.checked).filter((x): x is string => x !== null).sort().at(-1);

export const Route = createFileRoute("/subscription-costs")({
  head: () => ({
    meta: [
      { title: "Ring, Nest, Blink, Wyze and Oura subscription cost — BuyOnce" },
      { name: "description", content: "US prices of the Ring, Google Home Premium, Blink, Wyze and Oura plans: per month, per year and over five years, and what still works without paying." },
      { property: "og:title", content: "What doorbell, camera and ring subscriptions cost" },
      { property: "og:description", content: "Plan prices per month, per year and over five years, with the maker's own page as source." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SubscriptionCosts,
});

function SubscriptionCosts() {
  return (
    <>
      <PageHead kicker="Plan prices · United States" title="What the subscription costs over five years.">
        A yearly plan for one doorbell or camera adds up to {total(low, 5)} ({low.name}) to {total(high, 5)} ({high.name}) in five years. Google Home Premium covers the whole home for {total(plans.find((p) => p.id === "google-home-standard")!, 5)}.
      </PageHead>
      <div className="mx-auto max-w-7xl px-5">
        <div className="relative overflow-x-auto border border-foreground" tabIndex={0} role="region" aria-label="Subscription prices">
          <table className="w-full min-w-[820px] bg-card text-left text-sm">
            <caption className="sr-only">Subscription prices per month, per year and over three and five years</caption>
            <thead className="bg-secondary"><tr>{["Plan", "Covers", "Per month", "Per year", "3 years", "5 years", "Price read"].map((h) => <th key={h} scope="col" className="p-4">{h}</th>)}</tr></thead>
            <tbody>
              {plans.map((p) => (
                <tr key={p.id} className="border-t border-border align-top">
                  <th scope="row" className="p-4 font-medium">{p.name}<span className="mt-1 block max-w-64 text-xs font-normal text-muted-foreground">{p.gives}</span></th>
                  <td className="p-4">{p.covers}</td>
                  <td className="p-4 font-mono">{price(p.monthly_usd)}</td>
                  <td className="p-4 font-mono">{price(p.annual_usd)}</td>
                  <td className="p-4 font-mono">{total(p, 3)}</td>
                  <td className="p-4 font-mono">{total(p, 5)}</td>
                  <td className="p-4"><a href={p.source_url} target="_blank" rel="noreferrer" className="text-primary underline underline-offset-4">{p.checked ?? "October 2026 record"}</a></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 max-w-3xl text-sm text-muted-foreground">Yearly billing, today's price for every year, no trial months. Blink and Oura state that tax comes on top. Ring Solo: {plans.find((p) => p.id === "ring-solo")?.note}</p>

        <h2 className="font-display mt-16 text-4xl">What you keep without paying</h2>
        <dl className="mt-6 grid gap-px border border-foreground bg-foreground md:grid-cols-2 md:[&>*:last-child:nth-child(odd)]:col-span-2">
          {plans.filter((p) => !/^See /.test(p.without)).map((p) => {
            const list = devices.filter((d) => d.plan_id === p.id);
            return (
              <div key={p.id} className="bg-card p-6">
                <dt className="font-display text-2xl">{p.maker}</dt>
                <dd className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.without}</dd>
                <dd className="mt-4 text-sm"><ul className="space-y-1">{list.map((d) => <li key={d.slug}><Link to="/devices/$slug" params={{ slug: d.slug }} className="inline-block py-1 text-primary underline underline-offset-4">{name(d)}</Link></li>)}</ul></dd>
              </div>
            );
          })}
        </dl>

        <h2 className="font-display mt-16 text-4xl">Monthly or yearly</h2>
        <p className="mt-4 max-w-3xl leading-relaxed">All {plans.length} plans cost less when paid by the year. The difference runs from {price(Math.min(...plans.map((p) => Math.round((p.monthly_usd * 12 - p.annual_usd) * 100) / 100)))} to {price(Math.max(...plans.map((p) => Math.round((p.monthly_usd * 12 - p.annual_usd) * 100) / 100)))} a year. Monthly billing makes sense if you want to try the plan or expect to cancel within about ten months.</p>
        <p className="mt-4 max-w-3xl leading-relaxed">{devices.filter((d) => planNeed(d) === "none").length} of our {devices.length} devices record, or show their core ring metrics, without any plan. <Link to="/doorbells-without-subscription" className="text-primary underline underline-offset-4">See the doorbells</Link>, or <Link to="/calculator" className="text-primary underline underline-offset-4">calculate your own device and plan</Link>.</p>
        <p className="mt-8 text-sm text-muted-foreground">Prices read on {checkedOn} unless the table says otherwise. They can change at any time; the linked page of the maker counts. <a href="/data/buyonce-plans.csv" download className="text-primary underline underline-offset-4">Download this table as CSV</a>.</p>
      </div>
    </>
  );
}
