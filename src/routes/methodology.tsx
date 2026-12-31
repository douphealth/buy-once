import { createFileRoute } from "@tanstack/react-router";
import { PageHead } from "@/components/site";
import { research, freshness, plans } from "@/lib/research";

export const Route = createFileRoute("/methodology")({
  head: () => ({
    meta: [
      { title: "Methodology — how BuyOnce researches devices" },
      { name: "description", content: "Documentation research, not lab testing. How we source, date and label every claim — and what we deliberately don't claim." },
      { property: "og:title", content: "BuyOnce methodology" },
      { property: "og:description", content: "Source-linked, dated, and honest about what's unknown." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Method,
});

const rules = [
  ["Source scope", "Records include manufacturer support and product links. Some guidance is generic or from other regions. Individual claims are not yet mapped to supporting excerpts; links are not proof of a fresh verification."],
  ["Dated records", `Record dates range from ${freshness.oldest} to ${freshness.newest}. ${plans.filter((p) => p.checked).length} of ${plans.length} subscription prices were read again on the maker's own page on ${research.updated}; the rest carry the date of their record.`],
  ["Unknown stays unknown", "If the supplied documentation summary doesn't establish a claim, it is labelled 'Not verified'. Missing or unresearched prices are not treated as free."],
  ["Prices are assumptions", "Device prices are editable illustrative figures or dated official snapshots, never live quotes."],
  ["No physical testing", "We read documentation. We don't claim lab tests, measurements or long-term reliability data."],
  ["Partner links, labelled", "Device and comparison pages carry Amazon search links marked as shopping links. As an Amazon Associate we earn from qualifying purchases. No brand pays for a place or a verdict, and the site runs no tracking scripts."],
];

function Method() {
  return (
    <>
      <PageHead kicker="Methodology" title="Credible because it admits what it doesn't know." />
      <div className="mx-auto grid max-w-7xl gap-px border border-foreground bg-foreground px-0 md:grid-cols-2 lg:grid-cols-3">
        {rules.map(([t, b], i) => (
          <div key={t} className="bg-background p-8">
            <p className="font-mono text-sm text-primary">{String(i + 1).padStart(2, "0")}</p>
            <h2 className="font-display mt-4 text-3xl">{t}</h2>
            <p className="mt-3 text-muted-foreground">{b}</p>
          </div>
        ))}
      </div>
      <p className="mx-auto mt-8 max-w-7xl px-5 text-sm text-muted-foreground">Dataset licence: {research.license}</p>
      <section className="mx-auto mt-12 max-w-7xl border-t border-border px-5 pt-8">
        <h2 className="font-display text-3xl">Dataset field dictionary</h2>
        <dl className="mt-5 grid gap-5 text-sm md:grid-cols-2">
          <div><dt className="font-medium">without_plan / limitations</dt><dd className="mt-1 text-muted-foreground">Imported editorial summary and caveats, not verbatim manufacturer excerpts.</dd></div>
          <div><dt className="font-medium">source_urls / reviewed</dt><dd className="mt-1 text-muted-foreground">Device-level source links and supplied record date; not per-claim verification.</dd></div>
          <div><dt className="font-medium">plan_id and the plans list</dt><dd className="mt-1 text-muted-foreground">Name, cover, price, source page and the day the price was read. An empty date means the price comes from the older record.</dd></div>
          <div><dt className="font-medium">plan_monthly_usd / plan_annual_usd</dt><dd className="mt-1 text-muted-foreground">Legacy zeros can mean an unresearched optional plan. The site treats them as unverified, not a $0 quote.</dd></div>
          <div><dt className="font-medium">device_price_assumption_usd</dt><dd className="mt-1 text-muted-foreground">Dated or illustrative hardware price. Null means unknown. Required hardware costs are not complete.</dd></div>
        </dl>
        <h2 className="font-display mt-10 text-3xl">Editorial status</h2>
        <p className="mt-3 max-w-3xl text-sm text-muted-foreground">On {research.updated} we opened every maker link in the records. Three product links were dead and now point to a working page. We read the plan prices again and corrected the records for Nest, Blink, Wyze and Oura. The help pages of Wyze, Reolink and UniFi did not let us in, so those claims keep their older date. There is no named editor, no product photography and no claim-by-claim excerpt yet.</p>
      </section>
    </>
  );
}
