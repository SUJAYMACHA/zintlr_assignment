import { Info } from "lucide-react";
import { Toggle } from "@/components/ui/Toggle";
import { useAppDispatch, useAppSelector } from "@/store";
import { unallocatedAccessToggled } from "@/store/allocationSlice";
import { selectCurrentUser } from "@/store/selectors";

export function UnallocatedBanner() {
  const dispatch = useAppDispatch();
  const access = useAppSelector(
    (state) => state.allocation.draft.unallocatedAccess,
  );
  const isManager = useAppSelector(selectCurrentUser)?.role === "Manager";

  return (
    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg bg-brand-soft px-3 py-2.5 text-[13px] font-medium text-ink-soft">
      <Info size={18} aria-hidden className="fill-brand-light text-white" />
      <p>
        {access
          ? "Unallocated credits can be used by anyone in the team after they exhaust their allocated credits."
          : "Unallocated credits can't be used by anyone. Each member is limited to their own allocated credits."}
      </p>
      <Toggle
        label="Let the team use unallocated credits"
        checked={access}
        onChange={() => dispatch(unallocatedAccessToggled())}
        disabled={!isManager}
      />
      {!isManager && (
        <span className="text-xs font-normal">
          Only a manager can change this
        </span>
      )}
    </div>
  );
}
