import { describe, expect, it } from "vitest";
import team from "@/data/team.json";
import {
  applyOpenCells,
  getConsumed,
  getMaxLeft,
  getUnallocated,
  getUsable,
  validateLeft,
} from "@/lib/allocation";
import { CREDIT_TYPES, type TeamResponse } from "@/types/team";
import { ledger, settings } from "./helpers";

describe("allocation maths", () => {
  it("unallocated = purchased - allocations - former members", () => {
    expect(getUnallocated(ledger, settings, "lookup")).toBe(20);
  });

  it("consumed includes former members", () => {
    expect(getConsumed(ledger, settings, "lookup")).toBe(45);
  });

  it("a member can have what they already have left plus the free pool", () => {
    expect(getMaxLeft(ledger, settings, "justin", "lookup")).toBe(40);
  });

  it("the access toggle decides whether the pool counts as usable", () => {
    expect(getUsable(20, 15, true)).toBe(35);
    expect(getUsable(20, 15, false)).toBe(20);
  });
});

describe("validateLeft", () => {
  it.each(["0", "40", " 12 "])("accepts %j", (text) => {
    expect(validateLeft(text, 40)).toBeNull();
  });

  it.each([
    ["", "Enter a number"],
    ["-1", "Can't go below credits used"],
    ["1.5", "Whole numbers only"],
    ["1e2", "Whole numbers only"],
    ["abc", "Whole numbers only"],
    ["41", "Only 40 available"],
  ])("rejects %j", (text, message) => {
    expect(validateLeft(text, 40)).toBe(message);
  });
});

describe("applyOpenCells", () => {
  it("counts a valid open cell without changing the original", () => {
    const live = applyOpenCells(ledger, settings, { justin: { lookup: "5" } });
    expect(live.allocated.justin.lookup).toBe(15); // 10 used + 5 left
    expect(getUnallocated(ledger, live, "lookup")).toBe(35);
    expect(settings.allocated.justin.lookup).toBe(30);
  });

  it("ignores a cell with an error", () => {
    const live = applyOpenCells(ledger, settings, {
      justin: { lookup: "999" },
    });
    expect(live).toEqual(settings);
  });
});

describe("mock data", () => {
  const data = team as TeamResponse;

  it.each(CREDIT_TYPES)("$label adds up", ({ key }) => {
    for (const { id } of data.members) {
      const allocated = data.settings.allocated[id][key];
      expect(data.ledger.used[id][key]).toBeLessThanOrEqual(allocated);
    }
    expect(
      getUnallocated(data.ledger, data.settings, key),
    ).toBeGreaterThanOrEqual(0);
  });
});
