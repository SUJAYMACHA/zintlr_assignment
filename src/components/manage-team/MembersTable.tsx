import { EllipsisVertical } from "lucide-react";
import { Highlight } from "@/components/ui/Highlight";
import { Menu } from "@/components/ui/Menu";
import { formatDate } from "@/lib/format";
import { filterMembers } from "@/lib/search";
import type { Member } from "@/types/team";

interface MembersTableProps {
  members: Member[];
  query: string;
}

export function MembersTable({ members, query }: MembersTableProps) {
  const visible = filterMembers(members, query);

  return (
    // relative keeps the hidden "Actions" label inside the scroll area.
    <div className="relative overflow-x-auto rounded-lg border border-line">
      <table className="w-full min-w-[720px] text-left text-[13px]">
        <thead className="bg-header text-[11px] tracking-wide text-ink-soft uppercase">
          <tr>
            <th className="px-3 py-3 font-semibold">Name</th>
            <th className="px-3 py-3 font-semibold">Email</th>
            <th className="px-3 py-3 font-semibold">Role</th>
            <th className="px-3 py-3 font-semibold">Added On</th>
            <th className="w-14">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {visible.map((member) => (
            <tr key={member.id} className="border-t border-line font-medium">
              <td className="px-3 py-2.5">
                <Highlight text={member.name} query={query} />
              </td>
              <td className="px-3 py-2.5 text-brand">
                <Highlight text={member.email} query={query} />
              </td>
              <td className="px-3 py-2.5">
                <Highlight text={member.role} query={query} />
                {member.role === "Manager" && (
                  <span className="ml-5 rounded bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700">
                    Manager
                  </span>
                )}
              </td>
              <td className="px-3 py-2.5">{formatDate(member.addedOn)}</td>
              <td className="px-3 py-1.5">
                <Menu
                  label={`Actions for ${member.name}`}
                  trigger={<EllipsisVertical size={16} />}
                  items={[
                    {
                      label: "Copy email",
                      onSelect: () =>
                        navigator.clipboard.writeText(member.email),
                    },
                  ]}
                />
              </td>
            </tr>
          ))}
          {visible.length === 0 && (
            <tr className="border-t border-line">
              <td colSpan={5} className="p-8 text-center text-muted">
                No members match &apos;{query.trim()}&apos;
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
