import type { AllocationSettings, CreditMap, Ledger } from "@/types/team";

/** Same number for every credit type. */
export function all(value: number): CreditMap {
  return {
    lookup: value,
    personality: value,
    domainSearch: value,
    localSearch: value,
    lists: value,
    tagTypes: value,
  };
}

// Small round numbers: 100 bought, 30 + 40 allocated, 10 used by former
// members, so 20 are unallocated.
export const ledger: Ledger = {
  purchased: all(100),
  used: { justin: all(10), priya: all(25) },
};

export const settings: AllocationSettings = {
  enabled: true,
  unallocatedAccess: true,
  allocated: { justin: all(30), priya: all(40) },
  formerUsed: all(10),
};
