import type { Member } from "@/types/team";

/** True if any field contains the query. Ignores case and outer spaces. */
export function matchesQuery(fields: string[], query: string): boolean {
  const needle = query.trim().toLowerCase();
  // An empty needle matches everything, because "abc".includes("") is true.
  return fields.some((field) => field.toLowerCase().includes(needle));
}

export function filterMembers(members: Member[], query: string): Member[] {
  return members.filter((m) => matchesQuery([m.name, m.email, m.role], query));
}
