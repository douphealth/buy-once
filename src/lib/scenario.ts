/** A calculator scenario in the page address, so a result can be sent to someone else. Unreadable values are dropped. */
export type Billing = "monthly" | "annual" | "none";
export type ScenarioSearch = {
  /** device slug */ d?: string | undefined; /** device price */ p?: number | undefined; /** billing */ b?: Billing | undefined;
  /** plan price for that billing */ c?: number | undefined; /** years */ y?: number | undefined; /** trial months */ t?: number | undefined;
  /** extras */ x?: number | undefined; /** already owned */ o?: boolean | undefined;
};

const number = (v: unknown, max: number, min = 0) => {
  if (v === undefined || v === null || v === "" || typeof v === "boolean") return undefined;
  const n = Number(v);
  return Number.isFinite(n) && n >= min && n <= max ? n : undefined;
};

export function parseScenario(s: Record<string, unknown>): ScenarioSearch {
  const b = s["b"] === "monthly" || s["b"] === "annual" || s["b"] === "none" ? s["b"] : undefined;
  const y = number(s["y"], 10, 1);
  const out: ScenarioSearch = {
    d: typeof s["d"] === "string" ? s["d"] : undefined,
    p: number(s["p"], 5000),
    b,
    c: b === "annual" ? number(s["c"], 2000) : b === "monthly" ? number(s["c"], 200) : undefined,
    y: y === undefined ? undefined : Math.round(y),
    t: number(s["t"], 60),
    x: number(s["x"], 5000),
    o: s["o"] === true || s["o"] === "true" ? true : undefined,
  };
  return Object.fromEntries(Object.entries(out).filter(([, v]) => v !== undefined)) as ScenarioSearch;
}

export function scenarioSearch(v: { d: string; p: number | null; b: Billing; c: number | null; y: number; t: number | null; x: number | null; o: boolean }): ScenarioSearch {
  return parseScenario({ ...v, t: v.t || undefined, x: v.x || undefined, o: v.o || undefined });
}
