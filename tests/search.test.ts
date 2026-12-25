import { expect, it } from "vitest";
import { filterMembers } from "@/lib/search";
import { isValidEmail } from "@/lib/format";
import type { Member } from "@/types/team";

const members: Member[] = [
  { id: "1", name: "Justin Roy", email: "jr@a.com", role: "Member", addedOn: "" },
  { id: "2", name: "Priya Nair", email: "priya@b.com", role: "Admin", addedOn: "" },
];
const search = (query: string) => filterMembers(members, query).map((m) => m.id);

it("matches name, email or role", () => {
  expect(search("roy")).toEqual(["1"]);
  expect(search("b.com")).toEqual(["2"]);
  expect(search("admin")).toEqual(["2"]);
});

it("ignores case and outer spaces", () => {
  expect(search("  JUSTIN ")).toEqual(["1"]);
});

it("shows everyone for an empty query and no one when nothing matches", () => {
  expect(search("   ")).toEqual(["1", "2"]);
  expect(search("zzz")).toEqual([]);
});

it("checks the email format", () => {
  expect(isValidEmail("a@b.co")).toBe(true);
  for (const bad of ["", "a", "a@b", "a b@c.com", "@b.com"]) {
    expect(isValidEmail(bad)).toBe(false);
  }
});
