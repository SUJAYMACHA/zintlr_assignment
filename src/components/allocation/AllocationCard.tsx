"use client";

import { useCallback, useEffect, useState } from "react";
import { SearchInput } from "@/components/ui/SearchInput";
import { Toast } from "@/components/ui/Toast";
import { Toggle } from "@/components/ui/Toggle";
import { useAppDispatch, useAppSelector } from "@/store";
import {
  allocationToggled,
  changesDiscarded,
  changesSaved,
} from "@/store/allocationSlice";
import {
  selectIsDirty,
  selectLiveSettings,
  selectSaveBlockers,
  selectUnallocated,
} from "@/store/selectors";
import { AllocationTable } from "./AllocationTable";
import { UnallocatedBanner } from "./UnallocatedBanner";

export function AllocationCard() {
  const dispatch = useAppDispatch();
  const live = useAppSelector(selectLiveSettings);
  const unallocated = useAppSelector(selectUnallocated);
  const isDirty = useAppSelector(selectIsDirty);
  const blockers = useAppSelector(selectSaveBlockers);

  // The search only decides which rows are drawn. Edits live in Redux, not in
  // the rows, so hiding a row can't lose them.
  const [query, setQuery] = useState("");
  const [showToast, setShowToast] = useState(false);
  const closeToast = useCallback(() => setShowToast(false), []);

  // Ask before closing or reloading the tab with unsaved changes.
  useEffect(() => {
    if (!isDirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);

  function handleSave() {
    console.log("Saved allocation payload:", { ...live, unallocated });
    dispatch(changesSaved(live));
    setShowToast(true);
  }

  return (
    <section className="rounded-lg border border-line bg-white p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Toggle
            label="Team credit allocation"
            checked={live.enabled}
            onChange={() => dispatch(allocationToggled())}
          />
          <h2 className="text-[15px] font-semibold">Team Credit allocation</h2>
        </div>
        <SearchInput
          label="Search credit allocation"
          value={query}
          onChange={setQuery}
        />
      </div>

      {/* A disabled fieldset disables every button and input inside it.
          min-w-0 is needed because a fieldset won't shrink by default. */}
      <fieldset
        disabled={!live.enabled}
        className="min-w-0 transition-opacity disabled:opacity-50 disabled:grayscale"
      >
        <AllocationTable query={query} />
        <UnallocatedBanner />
      </fieldset>

      <div className="mt-3 flex flex-wrap items-center justify-end gap-3 text-sm font-medium">
        <div className="mr-auto text-[13px] font-normal" aria-live="polite">
          {blockers.length > 0 ? (
            <p className="text-danger">Fix before saving: {blockers[0]}</p>
          ) : (
            isDirty && <p className="text-muted">You have unsaved changes</p>
          )}
        </div>
        <button
          type="button"
          onClick={() => dispatch(changesDiscarded())}
          className="h-9 rounded-md bg-brand-soft px-7 hover:bg-line"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleSave}
          disabled={!isDirty || blockers.length > 0}
          className="h-9 rounded-md bg-brand px-8 text-white hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-brand"
        >
          Save
        </button>
      </div>

      {showToast && (
        <Toast message="Credit allocation saved" onClose={closeToast} />
      )}
    </section>
  );
}
