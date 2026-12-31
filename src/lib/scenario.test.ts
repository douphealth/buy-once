import { describe, expect, it } from "vitest";
import { parseScenario, scenarioSearch } from "./scenario";

describe("calculator link", () => {
  it("brings back what was put in", () => {
    const s = scenarioSearch({ d: "oura-ring-4", p: 349, b: "annual", c: 69.99, y: 5, t: 1, x: 12.5, o: true });
    const url = new URLSearchParams(Object.entries(s).map(([k, v]) => [k, String(v)]));
    expect(parseScenario(Object.fromEntries(url))).toEqual(s);
  });
  it("leaves defaults out of the address", () => {
    expect(scenarioSearch({ d: "a", p: null, b: "none", c: null, y: 3, t: 0, x: 0, o: false })).toEqual({ d: "a", b: "none", y: 3 });
  });
  it("drops values that make no sense instead of calculating with them", () => {
    expect(parseScenario({ d: 5, p: "-3", b: "weekly", c: "9", y: "99", t: "abc", x: "1e9", o: "yes" })).toEqual({});
    expect(parseScenario({ p: "", y: "2.6" })).toEqual({ y: 3 });
  });
});
