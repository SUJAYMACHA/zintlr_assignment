import { createSelector } from "@reduxjs/toolkit";
import {
  applyOpenCells,
  getConsumed,
  getMaxLeft,
  getUnallocated,
  validateLeft,
} from "@/lib/allocation";
import { CREDIT_TYPES, type CreditMap, type CreditType } from "@/types/team";
import type { RootState } from ".";
import type { AllocationState } from "./allocationSlice";

const selectLedger = (state: RootState) => state.allocation.ledger;
const selectSaved = (state: RootState) => state.allocation.saved;
const selectDraft = (state: RootState) => state.allocation.draft;
const selectOpenCells = (state: RootState) => state.allocation.openCells;
const selectMembers = (state: RootState) => state.team.members;

/** Runs a calculation once for each credit type. */
function perCredit(calculate: (credit: CreditType) => number): CreditMap {
  return Object.fromEntries(
    CREDIT_TYPES.map(({ key }) => [key, calculate(key)]),
  ) as CreditMap;
}

/** Draft + valid open cells. This is what the page shows and what Save sends. */
export const selectLiveSettings = createSelector(
  [selectLedger, selectDraft, selectOpenCells],
  applyOpenCells,
);

/** Can be negative when two open cells fit alone but not together. */
export const selectUnallocated = createSelector(
  [selectLedger, selectLiveSettings],
  (ledger, live) => perCredit((c) => getUnallocated(ledger, live, c)),
);

export const selectSummary = createSelector(
  [selectLedger, selectLiveSettings],
  (ledger, live) => {
    const consumed = perCredit((c) => getConsumed(ledger, live, c));
    return {
      purchased: ledger.purchased,
      consumed,
      remaining: perCredit((c) => ledger.purchased[c] - consumed[c]),
    };
  },
);

/** Members in the credit table (everyone not removed from allocation). */
export const selectAllocatedMembers = createSelector(
  [selectMembers, selectDraft],
  (members, draft) => members.filter((m) => m.id in draft.allocated),
);

/** Error for one open cell, or null if it's valid or not open. */
function getCellError(
  { ledger, draft, openCells }: AllocationState,
  memberId: string,
  credit: CreditType,
): string | null {
  const text = openCells[memberId]?.[credit];
  if (text === undefined) return null;
  return validateLeft(text, getMaxLeft(ledger, draft, memberId, credit));
}

export const selectCellError = (
  state: RootState,
  memberId: string,
  credit: CreditType,
) => getCellError(state.allocation, memberId, credit);

// Comparing JSON is safe here: both objects come from the same source, and
// edits only change values or delete keys, so the key order always matches.
export const selectIsDirty = createSelector(
  [selectLiveSettings, selectSaved],
  (live, saved) => JSON.stringify(live) !== JSON.stringify(saved),
);

/**
 * Reasons the page can't be saved yet. Names the member and column, because
 * the cell with the problem might be hidden by the search.
 */
export const selectSaveBlockers = createSelector(
  [
    (state: RootState) => state.allocation,
    selectAllocatedMembers,
    selectUnallocated,
  ],
  (allocation, members, unallocated) => {
    const blockers: string[] = [];
    for (const { key, label } of CREDIT_TYPES) {
      for (const member of members) {
        const error = getCellError(allocation, member.id, key);
        if (error) blockers.push(`${member.name}, ${label}: ${error}`);
      }
      if (unallocated[key] < 0) {
        blockers.push(`${label} is over by ${-unallocated[key]}`);
      }
    }
    return blockers;
  },
);

export const selectCurrentUser = createSelector(
  [selectMembers, (state: RootState) => state.team.currentUserId],
  (members, id) => members.find((m) => m.id === id),
);
