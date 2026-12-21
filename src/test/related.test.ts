import { describe, expect, it } from "vitest";
import { devices, otherCategoryDevices, otherDevices } from "@/lib/research";

describe("related devices", () => {
  it("links every device from at least five other device pages, never itself", () => {
    const inbound = new Map<string, Set<string>>(devices.map((d) => [d.slug, new Set()]));
    for (const d of devices) for (const x of [...otherDevices(d), ...otherCategoryDevices(d)]) {
      expect(x.slug).not.toBe(d.slug);
      inbound.get(x.slug)!.add(d.slug);
    }
    for (const [slug, from] of inbound) expect(from.size, slug).toBeGreaterThanOrEqual(5);
  });
});
