import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { getMaxLeft, validateLeft } from "@/lib/allocation";
import {
  CREDIT_TYPES,
  type AllocationSettings,
  type CreditMap,
  type CreditType,
  type Ledger,
  type OpenCells,
} from "@/types/team";
import { loadTeam } from "./teamSlice";

export interface AllocationState {
  ledger: Ledger;
  saved: AllocationSettings; // what the server has
  draft: AllocationSettings; // saved + edits confirmed with a cell's Save
  openCells: OpenCells; // text still being typed, not confirmed yet
}

interface CellRef {
  memberId: string;
  credit: CreditType;
}

const noCredits: CreditMap = {
  lookup: 0,
  personality: 0,
  domainSearch: 0,
  localSearch: 0,
  lists: 0,
  tagTypes: 0,
};

const emptySettings: AllocationSettings = {
  enabled: true,
  unallocatedAccess: true,
  allocated: {},
  formerUsed: noCredits,
};

const initialState: AllocationState = {
  ledger: { purchased: noCredits, used: {} },
  saved: emptySettings,
  draft: emptySettings,
  openCells: {},
};

/*
 * Why the draft can never push Unallocated below zero:
 *  - cellSaved is the only action that can hand out credits, and it validates.
 *  - memberReset and memberRemoved only give credits back.
 *  - changesDiscarded goes back to `saved`, which was valid when it was saved.
 */
const allocationSlice = createSlice({
  name: "allocation",
  initialState,
  reducers: {
    cellOpened(state, { payload }: PayloadAction<CellRef>) {
      const { memberId, credit } = payload;
      const left =
        state.draft.allocated[memberId][credit] -
        state.ledger.used[memberId][credit];
      state.openCells[memberId] ??= {};
      state.openCells[memberId][credit] = String(left);
    },
    cellTyped(state, { payload }: PayloadAction<CellRef & { text: string }>) {
      state.openCells[payload.memberId][payload.credit] = payload.text;
    },
    cellCancelled(state, { payload }: PayloadAction<CellRef>) {
      delete state.openCells[payload.memberId][payload.credit];
    },
    cellSaved(state, { payload }: PayloadAction<CellRef>) {
      const { memberId, credit } = payload;
      const text = state.openCells[memberId]?.[credit] ?? "";
      const maxLeft = getMaxLeft(state.ledger, state.draft, memberId, credit);
      // The button is disabled on errors, but the store checks again anyway.
      if (validateLeft(text, maxLeft) !== null) return;
      state.draft.allocated[memberId][credit] =
        state.ledger.used[memberId][credit] + Number(text);
      delete state.openCells[memberId][credit];
    },
    /** Hand back everything the member hasn't used: allocated becomes used. */
    memberReset(state, { payload: memberId }: PayloadAction<string>) {
      state.draft.allocated[memberId] = { ...state.ledger.used[memberId] };
      delete state.openCells[memberId];
    },
    /** Drop the row. Used credits stay spent, so they move to former members. */
    memberRemoved(state, { payload: memberId }: PayloadAction<string>) {
      for (const { key } of CREDIT_TYPES) {
        state.draft.formerUsed[key] += state.ledger.used[memberId][key];
      }
      delete state.draft.allocated[memberId];
      delete state.openCells[memberId];
    },
    allocationToggled(state) {
      state.draft.enabled = !state.draft.enabled;
      // A greyed-out table shouldn't keep half-typed cells open.
      if (!state.draft.enabled) state.openCells = {};
    },
    unallocatedAccessToggled(state) {
      state.draft.unallocatedAccess = !state.draft.unallocatedAccess;
    },
    changesDiscarded(state) {
      state.draft = state.saved;
      state.openCells = {};
    },
    changesSaved(state, { payload }: PayloadAction<AllocationSettings>) {
      state.saved = payload;
      state.draft = payload;
      state.openCells = {};
    },
  },
  extraReducers: (builder) => {
    // One request fills both slices.
    builder.addCase(loadTeam.fulfilled, (state, { payload }) => {
      state.ledger = payload.ledger;
      state.saved = payload.settings;
      state.draft = payload.settings;
    });
  },
});

export const {
  cellOpened,
  cellTyped,
  cellCancelled,
  cellSaved,
  memberReset,
  memberRemoved,
  allocationToggled,
  unallocatedAccessToggled,
  changesDiscarded,
  changesSaved,
} = allocationSlice.actions;
export default allocationSlice.reducer;
