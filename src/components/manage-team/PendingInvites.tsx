import { formatDate } from "@/lib/format";
import { matchesQuery } from "@/lib/search";
import type { Invite } from "@/types/team";

interface PendingInvitesProps {
  invites: Invite[];
  query: string;
}

export function PendingInvites({ invites, query }: PendingInvitesProps) {
  const visible = invites.filter((i) => matchesQuery([i.email], query));

  if (visible.length === 0) {
    return (
      <p className="rounded-lg border border-line p-8 text-center text-sm text-muted">
        {invites.length === 0
          ? "No pending invites. Use Invite Members to add someone."
          : `No invites match '${query.trim()}'`}
      </p>
    );
  }

  return (
    <ul className="divide-y divide-line rounded-lg border border-line text-[13px]">
      {visible.map((invite) => (
        <li key={invite.email} className="flex justify-between gap-4 px-3 py-3">
          <span className="font-medium break-all text-brand">
            {invite.email}
          </span>
          <span className="shrink-0 text-muted">
            Invited {formatDate(invite.invitedOn)}
          </span>
        </li>
      ))}
    </ul>
  );
}
