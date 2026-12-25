export type CreditType =
  | "lookup"
  | "personality"
  | "domainSearch"
  | "localSearch"
  | "lists"
  | "tagTypes";

/** One value per credit type, e.g. { lookup: 10, personality: 5, ... } */
export type CreditMap<T = number> = Record<CreditType, T>;

/** Drives the table columns. To add a credit type, add it here and in the data. */
export const CREDIT_TYPES: { key: CreditType; label: string }[] = [
  { key: "lookup", label: "Lookup/IDs" },
  { key: "personality", label: "Personality" },
  { key: "domainSearch", label: "Domain Search" },
  { key: "localSearch", label: "Local Search" },
  { key: "lists", label: "Number of Lists" },
  { key: "tagTypes", label: "No. of Tag Types" },
];

export type Role = "Manager" | "Admin" | "Member";

export interface Member {
  id: string;
  name: string;
  email: string;
  role: Role;
  addedOn: string; // ISO date
}

export interface Invite {
  email: string;
  invitedOn: string; // ISO date
}

/** Numbers that editing allocations can never change. */
export interface Ledger {
  purchased: CreditMap;
  used: Record<string, CreditMap>; // by member id
}

/** Everything the page-level Save and Cancel buttons act on. */
export interface AllocationSettings {
  enabled: boolean;
  unallocatedAccess: boolean;
  allocated: Record<string, CreditMap>; // by member id
  // Lives here because "Remove from allocation" moves a member's usage into it.
  formerUsed: CreditMap;
}

/** Raw text of every LEFT input that is currently open, by member and credit. */
export type OpenCells = Record<string, Partial<CreditMap<string>>>;

/** What the (fake) API returns. */
export interface TeamResponse {
  currentUserId: string;
  members: Member[];
  ledger: Ledger;
  settings: AllocationSettings;
}
