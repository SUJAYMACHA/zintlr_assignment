"use client";

import { Plus } from "lucide-react";
import { useRef, useState } from "react";
import { SearchInput } from "@/components/ui/SearchInput";
import { useAppSelector } from "@/store";
import { InviteDialog } from "./InviteDialog";
import { MembersTable } from "./MembersTable";
import { PendingInvites } from "./PendingInvites";

type Tab = "members" | "pending" | "other";

export function ManageTeamCard() {
  const members = useAppSelector((state) => state.team.members);
  const pendingInvites = useAppSelector((state) => state.team.pendingInvites);
  const [tab, setTab] = useState<Tab>("members");
  const [query, setQuery] = useState("");
  const dialogRef = useRef<HTMLDialogElement>(null);

  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: "members", label: "Team Members", count: members.length },
    { key: "pending", label: "Pending Invites", count: pendingInvites.length },
    { key: "other", label: "Other Invites", count: 0 },
  ];

  return (
    <section className="rounded-lg border border-line bg-white p-4 sm:p-5">
      <h2 className="text-[15px] font-semibold uppercase">Manage Team</h2>

      <div className="my-4 flex flex-wrap items-center gap-3">
        <div className="mr-auto flex flex-wrap gap-2">
          {tabs.map(({ key, label, count }) => (
            <button
              key={key}
              type="button"
              aria-pressed={tab === key}
              onClick={() => setTab(key)}
              className={`flex h-9 items-center gap-2 rounded-md px-3.5 text-[13px] font-medium ${
                tab === key ? "bg-brand text-white" : "bg-gray-100 text-muted"
              }`}
            >
              {label}
              <span
                className={`rounded-full px-2 text-xs font-semibold ${
                  tab === key ? "bg-white/25" : "bg-line text-ink-soft"
                }`}
              >
                {count}
              </span>
            </button>
          ))}
        </div>
        <SearchInput
          label="Search team members"
          value={query}
          onChange={setQuery}
        />
        <button
          type="button"
          onClick={() => dialogRef.current?.showModal()}
          className="flex h-9 items-center gap-2 rounded-lg border border-line px-3 text-[13px] font-medium hover:bg-header"
        >
          <Plus size={16} aria-hidden /> Invite Members
        </button>
      </div>

      {tab === "members" && <MembersTable members={members} query={query} />}
      {tab === "pending" && (
        <PendingInvites invites={pendingInvites} query={query} />
      )}
      {tab === "other" && (
        <p className="rounded-lg border border-line p-8 text-center text-sm text-muted">
          No other invites.
        </p>
      )}

      <InviteDialog dialogRef={dialogRef} onInvited={() => setTab("pending")} />
    </section>
  );
}
