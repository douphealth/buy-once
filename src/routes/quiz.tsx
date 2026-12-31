import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { devices, name, status, type Device, subscriptionFree, planPrice, planPriceLine } from "@/lib/research";
import { PageHead, StatusPill } from "@/components/site";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/quiz")({
  // The answers live in the address: the back button works and a result can be sent to someone.
  validateSearch: (s: Record<string, unknown>): { a?: string | undefined } => {
    const a = String(s["a"] ?? "").replace(/\D/g, "").slice(0, 4);
    return a ? { a } : {};
  },
  head: () => ({
    meta: [
      { title: "Video doorbell finder: four questions — BuyOnce" },
      { name: "description", content: "Four questions, transparent hard filters, no hidden ranking. Find doorbells that match how you want to own them." },
      { property: "og:title", content: "Doorbell finder — BuyOnce" },
      { property: "og:description", content: "Four honest questions to find a doorbell you won't have to rent." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Quiz,
});

type Q = { q: string; short: string; opts: { l: string; f: (d: Device) => boolean }[] };
const qs: Q[] = [
  { q: "Must it save video without a subscription?", short: "Video without a plan", opts: [{ l: "Yes, non-negotiable", f: (d) => status(d.without_plan_recording) === "yes" }, { l: "Partial is fine", f: (d) => status(d.without_plan_recording) !== "no" }, { l: "I'll pay for a plan", f: () => true }] },
  { q: "Should it record when the internet is down?", short: "Recording offline", opts: [{ l: "Yes", f: (d) => status(d.record_without_internet) === "yes" }, { l: "Don't mind", f: () => true }] },
  { q: "Yearly plan budget?", short: "Plan budget", opts: [{ l: "$0", f: subscriptionFree }, { l: "Up to $50", f: (d) => subscriptionFree(d) || (planPrice(d) !== null && Number(planPrice(d)) <= 50) }, { l: "Any", f: () => true }] },
  { q: "Device budget?", short: "Device budget", opts: [{ l: "Under $100", f: (d) => d.device_price_assumption_usd !== null && d.device_price_assumption_usd < 100 }, { l: "Under $200", f: (d) => d.device_price_assumption_usd !== null && d.device_price_assumption_usd < 200 }, { l: "Any", f: () => true }] },
];
const pool = devices.filter((d) => d.category === "doorbell");
const matches = (ans: number[], skip = -1) => pool.filter((d) => ans.every((a, i) => i === skip || qs[i]?.opts[a]?.f(d) === true));

function Quiz() {
  const { a } = Route.useSearch();
  const nav = Route.useNavigate();
  // An answer that does not exist ends the list there, so a damaged link still opens a valid question.
  const given = [...(a ?? "")].map(Number);
  const bad = given.findIndex((x, i) => !qs[i]?.opts[x]);
  const ans = bad === -1 ? given : given.slice(0, bad);
  const setAns = (next: number[]) => void nav({ search: next.length ? { a: next.join("") } : {}, resetScroll: false });
  const step = ans.length;
  const result = matches(ans);
  const current = qs[step];
  const heading = useRef<HTMLHeadingElement>(null), first = useRef(true);
  // Keyboard and screen reader users land on the new question instead of losing their place.
  useEffect(() => { if (first.current) { first.current = false; return; } heading.current?.focus({ preventScroll: true }); }, [step]);
  const relax = result.length ? [] : qs.map((q, i) => ({ q, i, n: matches(ans, i).length })).filter((x) => x.n > 0);
  return (
    <>
      <PageHead kicker="Doorbell finder · doorbells only" title="Four questions. Zero hidden scoring.">Every filter is a hard rule you can see. If nothing matches, we say so.</PageHead>
      <div className="mx-auto max-w-3xl px-5">
        <div className="flex gap-1" aria-hidden="true">{qs.map((_, i) => <div key={i} className={cn("h-1.5 flex-1 transition-colors", i < step ? "bg-primary" : "bg-muted")} />)}</div>
        {current ? (
          <div key={step} className="animate-rise mt-8">
            <p className="eyebrow text-muted-foreground">Question {step + 1} / {qs.length} · {result.length} still match</p>
            <h2 ref={heading} tabIndex={-1} className="font-display mt-3 text-4xl outline-none sm:text-5xl">{current.q}</h2>
            <div className="mt-8 grid gap-3">
              {current.opts.map((o, i) => {
                const n = matches([...ans, i]).length;
                return <button key={o.l} onClick={() => setAns([...ans, i])} className="flex items-center justify-between gap-4 border border-foreground bg-card p-5 text-left text-lg transition-all hover:translate-x-1 hover:bg-primary hover:text-primary-foreground"><span>{o.l} →</span><span className="shrink-0 font-mono text-xs opacity-80">{n} {n === 1 ? "match" : "matches"}</span></button>;
              })}
            </div>
            {step > 0 && <button onClick={() => setAns(ans.slice(0, -1))} className="eyebrow mt-4 min-h-11 text-muted-foreground">← Back</button>}
          </div>
        ) : (
          <div className="animate-rise mt-8">
            <h2 ref={heading} tabIndex={-1} className="font-display text-4xl outline-none sm:text-5xl">{result.length ? `${result.length} match${result.length > 1 ? "es" : ""}` : "Nothing passes every filter."}</h2>
            <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">{ans.map((x, i) => <li key={i}>{qs[i]!.short}: <strong className="font-medium text-foreground">{qs[i]!.opts[x]!.l}</strong></li>)}</ul>
            {!result.length && (relax.length ? <div className="mt-6"><p>Drop one requirement and these remain:</p><div className="mt-3 grid gap-3">{relax.map(({ q, i, n }) => <button key={i} onClick={() => setAns(ans.map((x, j) => (j === i ? q.opts.length - 1 : x)))} className="flex min-h-11 items-center justify-between gap-4 border border-foreground bg-card p-4 text-left hover:bg-primary hover:text-primary-foreground"><span>{q.short}: {q.opts.at(-1)!.l}</span><span className="shrink-0 font-mono text-xs">{n} {n === 1 ? "match" : "matches"}</span></button>)}</div></div> : <p className="mt-4 text-muted-foreground">More than one requirement stands in the way. Start over with the one that matters most.</p>)}
            <div className="mt-6 grid gap-4">
              {result.map((d) => (
                <Link key={d.slug} to="/devices/$slug" params={{ slug: d.slug }} className="block border border-foreground bg-card p-5 hover:shadow-hard">
                  <span className="flex flex-wrap items-center justify-between gap-3"><span className="font-display text-2xl">{name(d)}</span><StatusPill s={status(d.without_plan_recording)} label="Recording without plan" /></span>
                  <span className="mt-2 block text-sm">{d.without_plan}</span>
                  <span className="mt-2 block text-xs text-muted-foreground">{planPriceLine(d)}</span>
                </Link>
              ))}
            </div>
            {result.length > 1 && <p className="mt-4 text-sm text-muted-foreground">Listed in the order of our records, not by rank.</p>}
            <div className="mt-8 flex flex-wrap gap-4">
              <button onClick={() => setAns([])} className="shadow-hard min-h-11 bg-primary px-5 py-3 text-primary-foreground">Start over</button>
              <button onClick={() => setAns(ans.slice(0, -1))} className="eyebrow min-h-11 px-2 text-muted-foreground">← Change last answer</button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
