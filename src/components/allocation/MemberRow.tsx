import { Crown, EllipsisVertical } from "lucide-react";
import { Highlight } from "@/components/ui/Highlight";
import { Menu } from "@/components/ui/Menu";
import { useAppDispatch } from "@/store";
import { memberRemoved, memberReset } from "@/store/allocationSlice";
import { CREDIT_TYPES, type Member } from "@/types/team";
import { AllocationCell } from "./AllocationCell";

export function MemberRow({ member, query }: { member: Member; query: string }) {
  const dispatch = useAppDispatch();

  return (
    <tr className="align-top [&>*]:border-b [&>*]:border-line [&>*]:py-3">
      <th scope="row" className="font-medium">
        <span className="flex items-center gap-1.5">
          <Highlight text={member.name} query={query} />
          {member.role === "Manager" && (
            <Crown
              size={14}
              role="img"
              aria-label="Manager"
              className="shrink-0 fill-brand-light text-brand-light"
            />
          )}
        </span>
        <span className="block break-words text-brand">
          <Highlight text={member.email} query={query} />
        </span>
        {/* The design has no role column, so show the role when it's the match. */}
        {query.trim() !== "" && (
          <span className="block text-xs font-normal text-muted">
            <Highlight text={member.role} query={query} />
          </span>
        )}
      </th>
      {CREDIT_TYPES.map(({ key, label }) => (
        <td key={key}>
          <AllocationCell
            memberId={member.id}
            credit={key}
            name={`${member.name}, ${label}`}
          />
        </td>
      ))}
      <td>
        <Menu
          label={`Allocation actions for ${member.name}`}
          trigger={<EllipsisVertical size={18} />}
          items={[
            {
              label: "Reset allocation",
              onSelect: () => dispatch(memberReset(member.id)),
            },
            {
              label: "Remove from allocation",
              onSelect: () => dispatch(memberRemoved(member.id)),
              danger: true,
            },
          ]}
        />
      </td>
    </tr>
  );
}
