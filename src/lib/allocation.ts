import {
  CREDIT_TYPES,
  type AllocationSettings,
  type CreditType,
  type Ledger,
  type OpenCells,
} from "@/types/team";

// Pure functions only: no React, no Redux. That keeps the maths easy to test.

/** Unallocated = Purchased - sum of member allocations - Used by Former Members */
export function getUnallocated(
  ledger: Ledger,
  settings: AllocationSettings,
  credit: CreditType,
): number {
  const allocated = Object.values(settings.allocated).reduce(
    (sum, row) => sum + row[credit],
    0,
  );
  return ledger.purchased[credit] - allocated - settings.formerUsed[credit];
}

/** Consumed = used by everyone in the table + used by former members */
export function getConsumed(
  ledger: Ledger,
  settings: AllocationSettings,
  credit: CreditType,
): number {
  const usedByMembers = Object.keys(settings.allocated).reduce(
    (sum, id) => sum + ledger.used[id][credit],
    0,
  );
  return usedByMembers + settings.formerUsed[credit];
}

/** The most this member could have LEFT: what they have now + the free pool. */
export function getMaxLeft(
  ledger: Ledger,
  settings: AllocationSettings,
  memberId: string,
  credit: CreditType,
): number {
  const left =
    settings.allocated[memberId][credit] - ledger.used[memberId][credit];
  return left + getUnallocated(ledger, settings, credit);
}

/**
 * Checks the text typed into a LEFT input. Returns an error message, or null.
 *
 * The user edits LEFT, and allocated = used + left. So "allocation can't go
 * below used" is the same rule as "left can't be negative".
 */
export function validateLeft(text: string, maxLeft: number): string | null {
  const value = text.trim();
  if (value === "") return "Enter a number";
  if (/^-\d+$/.test(value)) return "Can't go below credits used";
  if (!/^\d+$/.test(value)) return "Whole numbers only";
  if (Number(value) > maxLeft) return `Only ${maxLeft} available`;
  return null;
}

/**
 * Returns the settings as they would be if every valid open cell were saved.
 * This is what makes Unallocated update while the user is still typing.
 * Cells with an error are skipped, so they keep their last valid value.
 */
export function applyOpenCells(
  ledger: Ledger,
  settings: AllocationSettings,
  openCells: OpenCells,
): AllocationSettings {
  const result = structuredClone(settings);
  for (const [memberId, cells] of Object.entries(openCells)) {
    for (const { key } of CREDIT_TYPES) {
      const text = cells[key];
      if (text === undefined) continue; // this cell isn't open
      // Check against `settings`, not `result`, so the order of cells can't matter.
      const maxLeft = getMaxLeft(ledger, settings, memberId, key);
      if (validateLeft(text, maxLeft) === null) {
        result.allocated[memberId][key] =
          ledger.used[memberId][key] + Number(text);
      }
    }
  }
  return result;
}

/** How many credits a member can really spend, given the access toggle. */
export function getUsable(
  left: number,
  unallocated: number,
  unallocatedAccess: boolean,
): number {
  return unallocatedAccess ? left + Math.max(0, unallocated) : left;
}
