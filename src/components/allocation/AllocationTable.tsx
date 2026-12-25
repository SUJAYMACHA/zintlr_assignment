import { Info } from "lucide-react";
import { Tooltip } from "@/components/ui/Tooltip";
import { filterMembers } from "@/lib/search";
import { useAppSelector } from "@/store";
import {
  selectAllocatedMembers,
  selectLiveSettings,
  selectSummary,
  selectUnallocated,
} from "@/store/selectors";
import { CREDIT_TYPES } from "@/types/team";
import { MemberRow } from "./MemberRow";

export function AllocationTable({ query }: { query: string }) {
  const members = useAppSelector(selectAllocatedMembers);
  const { formerUsed } = useAppSelector(selectLiveSettings);
  const { purchased, consumed, remaining } = useAppSelector(selectSummary);
  const unallocated = useAppSelector(selectUnallocated);

  const visible = filterMembers(members, query);
  const summaryRows = [
    { label: "Credits Purchased", values: purchased, color: "" },
    { label: "Credits Consumed", values: consumed, color: "text-danger" },
    { label: "Credits Remaining", values: remaining, color: "text-success" },
  ];

  return (
    // Only the member rows scroll: thead and tfoot are sticky, so the summary
    // and footer rows stay in view.
    <div className="relative max-h-[max(34rem,85vh)] overflow-auto rounded-xl border border-line">
      <table className="w-full min-w-[1080px] table-fixed border-separate border-spacing-0 text-left text-[13px] [&_td]:px-3 [&_th]:px-3">
        <thead className="sticky top-0 z-10 bg-white">
          <tr className="bg-header text-[11px] tracking-wide text-ink-soft uppercase [&>th]:border-b-2 [&>th]:border-line [&>th]:py-3 [&>th]:font-semibold">
            <th scope="col" className="w-52">
              Name
            </th>
            {CREDIT_TYPES.map(({ key, label }) => (
              <th key={key} scope="col">
                {label}
              </th>
            ))}
            <th scope="col" className="w-14">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
          {summaryRows.map(({ label, values, color }) => (
            <tr
              key={label}
              className="[&>*]:border-b [&>*]:border-line [&>*]:py-2.5"
            >
              <th scope="row" className="font-medium">
                {label}
              </th>
              {CREDIT_TYPES.map(({ key }) => (
                <td key={key} className={`font-bold ${color}`}>
                  {values[key]}
                </td>
              ))}
              <td />
            </tr>
          ))}
        </thead>

        <tbody>
          {visible.map((member) => (
            <MemberRow key={member.id} member={member} query={query} />
          ))}
          {visible.length === 0 && (
            <tr>
              <td
                colSpan={CREDIT_TYPES.length + 2}
                className="py-10 text-center text-muted"
              >
                {query.trim()
                  ? `No members match '${query.trim()}'`
                  : "No members in the allocation."}
              </td>
            </tr>
          )}
        </tbody>

        <tfoot className="sticky bottom-0 z-10 bg-white font-medium">
          <tr className="[&>*]:border-t [&>*]:border-line [&>*]:py-2.5">
            <th scope="row" className="font-medium">
              <span className="flex items-center gap-2">
                Used by Former Members
                <Tooltip
                  label="What does this mean?"
                  text="Credits already spent by people who left the team or were removed from allocation. They can't be given to anyone else."
                  className="text-muted"
                >
                  <Info size={14} aria-hidden />
                </Tooltip>
              </span>
            </th>
            {CREDIT_TYPES.map(({ key }) => (
              <td key={key} className="text-muted">
                {formerUsed[key]}
              </td>
            ))}
            <td />
          </tr>
          <tr className="[&>*]:py-2.5">
            <th scope="row" className="font-medium">
              Unallocated
            </th>
            {CREDIT_TYPES.map(({ key }) => (
              <td key={key}>
                {Math.max(0, unallocated[key])}
                {/* Two open cells can fit alone but not together. */}
                {unallocated[key] < 0 && (
                  <span className="ml-2 text-xs text-danger">
                    Over by {-unallocated[key]}
                  </span>
                )}
              </td>
            ))}
            <td />
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
