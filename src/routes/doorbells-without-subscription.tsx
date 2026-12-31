import { createFileRoute, Link } from "@tanstack/react-router";
import { devices, extrasNote, name, planNeed, planPriceLine, status, freshness, type Device } from "@/lib/research";
import { PageHead, StatusPill } from "@/components/site";

const doorbells = devices.filter((d) => d.category === "doorbell");
const free = doorbells.filter((d) => planNeed(d) === "none");
const limited = doorbells.filter((d) => planNeed(d) === "conditional");
const paid = doorbells.filter((d) => planNeed(d) === "needed");
const offline = free.filter((d) => status(d.record_without_internet) === "yes");
const list = (ds: Device[]) => new Intl.ListFormat("en", { type: "conjunction" }).format(ds.map(name));

export const Route = createFileRoute("/doorbells-without-subscription")({
  head: () => ({
    meta: [
      { title: "Video doorbells without a subscription — BuyOnce" },
      { name: "description", content: `${free.length} of ${doorbells.length} video doorbells save recordings without a plan. See which ones, where the video is stored, which record without internet and what else you need.` },
      { property: "og:title", content: "Video doorbells that record without a subscription" },
      { property: "og:description", content: "Which doorbells save video without a plan, which only with conditions, and which save nothing." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <>
      <PageHead kicker={`Doorbells · ${doorbells.length} records · United States`} title="Doorbells that record without a subscription.">
        {free.length} of the {doorbells.length} video doorbells in our records save video without a plan. {limited.length} do so with limits or extra hardware, {paid.length} save nothing until you pay.
      </PageHead>
      <div className="mx-auto max-w-7xl px-5">
        <Group title="Save video without a plan" note="The maker's documentation describes local recording. Check whether the storage card is included." items={free} />
        <p className="mt-6 max-w-3xl border-l-2 border-primary pl-4 leading-relaxed">Recording during an internet outage is documented for {list(offline)}. For the others it is not verified. A memory card alone does not prove it.</p>
        <Group title="With limits or extra hardware" note="Free recording exists, but it is short or needs a base station." items={limited} />
        <Group title="Nothing saved without a plan" note="You can answer the door live. Events are not kept." items={paid} showPlan />

        <h2 className="font-display mt-16 text-4xl">Check before you buy</h2>
        <ol className="mt-6 grid gap-6 md:grid-cols-3">
          {[
            ["Is storage in the box?", "Ask for the card, drive or base station. Our records name what each model needs, but bundles change."],
            ["Battery or wired?", "Several makers limit continuous recording to wired power. On battery, expect short event clips."],
            ["Will it work without the maker?", "For no model in our records is it established that the app and a new setup keep working after the maker ends the service. We list that as not verified."],
          ].map(([q, a], i) => <li key={q} className="border-t border-foreground pt-4"><p className="font-mono text-sm text-primary">{i + 1}</p><h3 className="mt-2 text-lg font-medium">{q}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{a}</p></li>)}
        </ol>
        <p className="mt-10 text-sm text-muted-foreground">From manufacturer documentation, records dated {freshness.oldest} to {freshness.newest}. No device was physically tested. <Link to="/quiz" className="text-primary underline underline-offset-4">Narrow it down in four questions</Link> or see <Link to="/subscription-costs" className="text-primary underline underline-offset-4">what the plans cost</Link>.</p>
      </div>
    </>
  );
}

function Group({ title, note, items, showPlan = false }: { title: string; note: string; items: Device[]; showPlan?: boolean }) {
  return (
    <section className="mt-12 first:mt-0">
      <h2 className="font-display text-4xl">{title}</h2>
      <p className="mt-2 text-sm text-muted-foreground">{note}</p>
      <ul className="mt-5 divide-y divide-border border border-foreground bg-card">
        {items.map((d) => (
          <li key={d.slug} className="grid gap-x-8 gap-y-3 p-5 md:grid-cols-[minmax(0,1.1fr)_minmax(0,2fr)_minmax(0,1.3fr)]">
            <h3 className="font-display text-2xl leading-tight"><Link to="/devices/$slug" params={{ slug: d.slug }} className="text-primary hover:underline">{name(d)}</Link></h3>
            <p className="text-sm leading-relaxed">{d.without_plan}</p>
            <div className="text-sm">
              {showPlan ? <p>{planPriceLine(d)}</p> : <><StatusPill s={status(d.record_without_internet)} label="Without internet" /><p className="mt-2 text-xs text-muted-foreground">{extrasNote(d)}</p></>}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
