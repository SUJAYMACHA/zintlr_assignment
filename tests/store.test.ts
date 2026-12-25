import { beforeEach, expect, it } from "vitest";
import { makeStore, type AppStore } from "@/store";
import {
  allocationToggled,
  cellCancelled,
  cellOpened,
  cellSaved,
  cellTyped,
  changesDiscarded,
  changesSaved,
  memberRemoved,
  memberReset,
} from "@/store/allocationSlice";
import {
  selectIsDirty,
  selectLiveSettings,
  selectSaveBlockers,
  selectSummary,
  selectUnallocated,
} from "@/store/selectors";
import { loadTeam } from "@/store/teamSlice";
import { ledger, settings } from "./helpers";

const justin = { memberId: "justin", credit: "lookup" } as const;
const priya = { memberId: "priya", credit: "lookup" } as const;

let store: AppStore;
const lookup = () => selectUnallocated(store.getState()).lookup;
const draft = () => store.getState().allocation.draft;

function type(cell: typeof justin | typeof priya, text: string) {
  store.dispatch(cellOpened(cell));
  store.dispatch(cellTyped({ ...cell, text }));
}

beforeEach(() => {
  store = makeStore();
  const members = ["justin", "priya"].map((id) => ({
    id,
    name: id,
    email: `${id}@a.com`,
    role: "Member" as const,
    addedOn: "",
  }));
  store.dispatch(
    loadTeam.fulfilled(
      { currentUserId: "justin", members, ledger, settings },
      "test",
    ),
  );
});

it("updates Unallocated while typing, and puts it back on cancel", () => {
  type(justin, "25"); // 5 more than the 20 left
  expect(lookup()).toBe(15);
  store.dispatch(cellCancelled(justin));
  expect(lookup()).toBe(20);
  expect(selectIsDirty(store.getState())).toBe(false);
});

it("refuses to save an invalid cell, even if the UI lets it through", () => {
  type(justin, "41");
  store.dispatch(cellSaved(justin));
  expect(draft().allocated.justin.lookup).toBe(30);
  expect(selectSaveBlockers(store.getState())).toHaveLength(1);
});

it("blocks saving when two open cells fit alone but not together", () => {
  type(justin, "35"); // +15
  type(priya, "30"); // +15, but only 20 are free
  expect(lookup()).toBe(-10);
  expect(selectSaveBlockers(store.getState())).toEqual([
    "Lookup/IDs is over by 10",
  ]);
  store.dispatch(cellSaved(justin));
  store.dispatch(cellSaved(priya)); // now invalid, so ignored
  expect(draft().allocated.priya.lookup).toBe(40);
});

it("can't overspend by borrowing from a cut that is then cancelled", () => {
  type(priya, "0"); // would free 15
  type(justin, "50"); // needs that 15
  store.dispatch(cellSaved(justin)); // refused: Priya's cut isn't saved yet
  store.dispatch(cellCancelled(priya));
  expect(draft().allocated.justin.lookup).toBe(30);
});

it("reset gives back everything the member hasn't used", () => {
  store.dispatch(memberReset("justin"));
  expect(draft().allocated.justin.lookup).toBe(10);
  expect(lookup()).toBe(40);
});

it("remove keeps used credits spent, so Consumed doesn't change", () => {
  const before = selectSummary(store.getState()).consumed.lookup;
  store.dispatch(memberRemoved("justin"));
  expect(draft().formerUsed.lookup).toBe(20);
  expect(selectSummary(store.getState()).consumed.lookup).toBe(before);
  expect(lookup()).toBe(40);
});

it("page Cancel undoes everything and page Save keeps it", () => {
  type(justin, "25");
  store.dispatch(cellSaved(justin));
  store.dispatch(allocationToggled());
  store.dispatch(changesDiscarded());
  expect(draft()).toEqual(settings);

  type(justin, "25"); // still open: page Save includes valid open cells
  store.dispatch(changesSaved(selectLiveSettings(store.getState())));
  expect(draft().allocated.justin.lookup).toBe(35);
  expect(selectIsDirty(store.getState())).toBe(false);
});
