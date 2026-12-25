"use client";

import { Check, Pencil } from "lucide-react";
import { useEffect, useRef, type KeyboardEvent } from "react";
import { Tooltip } from "@/components/ui/Tooltip";
import { getUsable } from "@/lib/allocation";
import { useAppDispatch, useAppSelector } from "@/store";
import {
  cellCancelled,
  cellOpened,
  cellSaved,
  cellTyped,
} from "@/store/allocationSlice";
import { selectCellError, selectUnallocated } from "@/store/selectors";
import type { CreditType } from "@/types/team";

interface AllocationCellProps {
  memberId: string;
  credit: CreditType;
  name: string; // "Justin Roy, Personality", for screen readers
}

export function AllocationCell({ memberId, credit, name }: AllocationCellProps) {
  const dispatch = useAppDispatch();
  const allocated = useAppSelector(
    (state) => state.allocation.draft.allocated[memberId][credit],
  );
  const used = useAppSelector(
    (state) => state.allocation.ledger.used[memberId][credit],
  );
  // undefined means the cell is closed; any string means it's in edit mode.
  const text = useAppSelector(
    (state) => state.allocation.openCells[memberId]?.[credit],
  );
  const error = useAppSelector((state) =>
    selectCellError(state, memberId, credit),
  );
  const unallocated = useAppSelector(
    (state) => selectUnallocated(state)[credit],
  );
  const access = useAppSelector(
    (state) => state.allocation.draft.unallocatedAccess,
  );

  const isOpen = text !== undefined;
  const cell = { memberId, credit };
  const inputRef = useRef<HTMLInputElement>(null);
  const pencilRef = useRef<HTMLButtonElement>(null);

  // Move focus only after a click or key press in this cell. With autoFocus, an
  // open cell that reappears when the search is cleared would steal focus from
  // the search box.
  const shouldMoveFocus = useRef(false);
  useEffect(() => {
    if (!shouldMoveFocus.current) return;
    shouldMoveFocus.current = false;
    if (isOpen) inputRef.current?.select();
    else pencilRef.current?.focus();
  }, [isOpen]);

  function open() {
    shouldMoveFocus.current = true;
    dispatch(cellOpened(cell));
  }
  function cancel() {
    shouldMoveFocus.current = true;
    dispatch(cellCancelled(cell));
  }
  function save() {
    if (error) return;
    shouldMoveFocus.current = true;
    dispatch(cellSaved(cell));
  }
  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === "Enter") {
      // Saving moves focus to the pencil button. Without this, the same key
      // press would then "click" the pencil and reopen the cell.
      event.preventDefault();
      save();
    }
    if (event.key === "Escape") cancel();
  }

  if (isOpen) {
    const errorId = `error-${memberId}-${credit}`;
    return (
      <div className="w-32">
        <div
          className={`flex h-10 items-center justify-between rounded-md border px-2 ${error ? "border-danger" : "border-brand-light"}`}
        >
          <div className="text-muted">
            <span className="block text-[9px] leading-tight">USED</span>
            <span className="leading-tight">{used}</span>
          </div>
          <span aria-hidden>+</span>
          <label className="w-14">
            <span className="block text-[9px] leading-tight">LEFT</span>
            {/* type="text", because type="number" accepts "1e5" and reports
                bad input as an empty string, which we couldn't explain. */}
            <input
              ref={inputRef}
              type="text"
              inputMode="numeric"
              aria-label={`Credits left for ${name}`}
              aria-invalid={error !== null}
              aria-describedby={errorId}
              value={text}
              onChange={(event) =>
                dispatch(cellTyped({ ...cell, text: event.target.value }))
              }
              onKeyDown={handleKeyDown}
              className="block w-full border-b border-line leading-tight outline-none focus:border-brand"
            />
          </label>
        </div>
        <div className="mt-1 flex justify-between text-xs">
          <button type="button" onClick={cancel} className="text-muted">
            Cancel
          </button>
          <button
            type="button"
            onClick={save}
            disabled={error !== null}
            className="flex items-center gap-1 font-medium text-brand disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Check size={14} aria-hidden /> Save
          </button>
        </div>
        <p id={errorId} role="alert" className="text-xs text-danger">
          {error}
        </p>
      </div>
    );
  }

  const left = allocated - used;
  const usable = getUsable(left, unallocated, access);
  return (
    <div className="w-28 text-xs text-ink-soft">
      <div className="flex h-9 w-24 items-stretch rounded-md border border-line text-[13px] text-ink">
        <span className="flex flex-1 items-center px-3">{allocated}</span>
        <button
          ref={pencilRef}
          type="button"
          aria-label={`Edit ${name}`}
          onClick={open}
          className="grid w-9 place-items-center rounded-r-md border-l border-line text-muted hover:bg-header"
        >
          <Pencil size={14} aria-hidden />
        </button>
      </div>
      <p className="mt-1">
        Credits Used: <b>{used}</b>
      </p>
      <Tooltip
        className="underline decoration-dotted underline-offset-2"
        text={
          access
            ? `Can use ${usable}: ${left} left + ${usable - left} unallocated`
            : `Can use ${usable}: only their own credits`
        }
      >
        Credits Left: <b>{left}</b>
      </Tooltip>
    </div>
  );
}
