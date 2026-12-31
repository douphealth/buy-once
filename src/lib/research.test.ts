import { describe, it, expect } from "vitest";
import { ownershipCost, status, devices, deviceFacts, estimateCost, filterDevices, parseDirectoryFilters, planNeed, planOf, planOvertakes, planPrice, planPriceLine, plans, price, recordingStatus, research, shorten, subscriptionLine } from "./research";
import published from "../../public/data/buyonce-research.json";

describe("ownership cost", () => {
  it("adds monthly plan over the horizon to the device price", () => {
    expect(ownershipCost({ price: 99, monthly: 4.99, annual: 49.99, billing: "monthly", years: 1 }).total).toBeCloseTo(158.88);
  });
  it("skips hardware when already owned and subtracts trial months", () => {
    expect(ownershipCost({ price: 99, monthly: 10, annual: 100, billing: "monthly", years: 1, trialMonths: 2, owned: true }).total).toBe(100);
  });
  it("counts a yearly plan in whole years, as it is billed", () => {
    const o = { price: 99, monthly: 4.99, annual: 49.99, billing: "annual" as const, years: 5 };
    expect(ownershipCost(o).total).toBeCloseTo(348.95);
    expect(ownershipCost({ ...o, trialMonths: 1 }).plan).toBeCloseTo(249.95);
    expect(ownershipCost({ ...o, trialMonths: 12 }).plan).toBeCloseTo(199.96);
    expect(ownershipCost({ ...o, years: 1, trialMonths: 24 }).plan).toBe(0);
  });
  it("finds the first year in which the plan has cost more than the device", () => {
    expect(planOvertakes(99, 49.99)).toBe(2);
    expect(planOvertakes(100, 50)).toBe(3);
    expect(planOvertakes(349, 69.99)).toBe(5);
    expect(planOvertakes(0, 50)).toBeNull();
    expect(planOvertakes(5000, 10)).toBeNull();
  });
});
describe("plan records", () => {
  it("gives each device the price of the plan it points to", () => {
    for (const d of devices.filter((x) => x.plan_id !== null)) {
      const p = planOf(d);
      expect(p, d.slug).not.toBeNull();
      expect([d.plan_monthly_usd, d.plan_annual_usd], d.slug).toEqual([p!.monthly_usd, p!.annual_usd]);
    }
  });
  it("names a source page for every plan and never claims a check without a date", () => {
    for (const p of plans) {
      expect(p.source_url).toMatch(/^https:\/\//);
      expect(p.checked === null || /^\d{4}-\d{2}-\d{2}$/.test(p.checked)).toBe(true);
      if (p.checked === null) expect(p.note).toBeTruthy();
    }
    expect(planPriceLine(devices.find((d) => d.slug === "ring-battery-doorbell")!)).toContain("record 2026-10-31");
  });
  it("offers the same records for download as the pages show", () => {
    expect(published).toEqual(JSON.parse(JSON.stringify(research)));
  });
  it("says what the subscription costs without hiding conditions", () => {
    const line = (slug: string) => subscriptionLine(devices.find((d) => d.slug === slug)!);
    expect(line("ring-battery-doorbell")).toBe("$149.97");
    expect(line("reolink-video-doorbell-wifi")).toBe("$0");
    expect(line("nest-doorbell-battery")).toBe("$0 with limits, $300 with a plan");
    expect(line("unifi-g4-doorbell-pro")).toBe("$0 with own storage");
    expect(devices.filter((d) => d.category === "doorbell" && planNeed(d) === "needed").map((d) => d.brand)).toEqual(["Ring", "Ring", "Wyze"]);
  });
  it("prints prices with cents only where there are any and cuts text at a word", () => {
    expect([price(49.99), price(100), price(249.9)]).toEqual(["$49.99", "$100", "$249.90"]);
    expect(shorten("one two three", 9)).toBe("one two…");
  });
});
describe("audit integrity rules", () => {
  const find = (slug: string) => { const d = devices.find(d => d.slug === slug); if (!d) throw new Error(`Missing fixture: ${slug}`); return d; };
  it("uses metrics, history/export and account attributes for rings, not video recording", () => {
    expect(deviceFacts(find("oura-ring-4")).map(f => f.key)).toEqual(["metrics", "history", "account"]);
  });
  it("keeps unresolved history/export explicitly unknown", () => {
    expect(deviceFacts(find("ringconn-gen-2")).find(f => f.key === "history")?.verdict).toBe("unknown");
  });
  it("does not interpret the camera's legacy not-applicable marker as a wearable attribute", () => {
    expect(recordingStatus(find("reolink-rlc-810a"))).toBe("yes");
  });
  it("does not substitute missing device prices with zero in ownership totals", () => {
    expect(estimateCost(find("reolink-rlc-810a"))).toBeNull();
  });
  it("keeps unresearched optional-plan legacy zeros unverified", () => {
    expect(planPrice(find("reolink-video-doorbell-wifi"))).toBeNull();
  });
  it("does not omit required storage hardware from an apparently complete total", () => {
    expect(estimateCost(find("blink-video-doorbell-2nd-gen"))).toBeNull();
  });
  it("includes three annual memberships for an Oura estimate", () => {
    expect(estimateCost(find("oura-ring-4"), 3)).toBeCloseTo(558.97);
  });
  it("uses no mandatory membership for RingConn core-metrics estimates", () => {
    expect(estimateCost(find("ringconn-gen-2"), 3)).toBe(299);
  });
  it("excludes unpriced totals rather than treating them as free budget matches", () => {
    expect(filterDevices(parseDirectoryFilters({ budget: 300 })).map(d => d.slug)).toEqual(["ringconn-gen-2", "ringconn-gen-2-air"]);
  });
  it("requires verified no-plan recording or full core ring metrics for the subscription filter", () => {
    const list = filterDevices(parseDirectoryFilters({ cat: "wearable", free: "true" }));
    expect(list.map(d => d.brand)).toEqual(["RingConn", "RingConn"]);
  });
  it("excludes wearables and unresolved models from offline recording matches", () => {
    expect(filterDevices(parseDirectoryFilters({ offline: "true" })).map(d => d.slug).sort()).toEqual(["reolink-video-doorbell-poe", "reolink-video-doorbell-wifi", "wyze-video-doorbell-v2"]);
  });
});
describe("status", () => {
  it("never treats unestablished claims as documented", () => {
    expect(status("not established")).toBe("unknown");
    expect(status("conditional")).toBe("partial");
  });
  it("ships all 21 researched devices", () => expect(devices.length).toBe(21));
});
