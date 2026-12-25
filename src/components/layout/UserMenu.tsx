"use client";

import { ChevronDown } from "lucide-react";
import { Menu } from "@/components/ui/Menu";
import { useAppDispatch, useAppSelector } from "@/store";
import { selectCurrentUser } from "@/store/selectors";
import { currentUserChanged } from "@/store/teamSlice";

/**
 * There is no login, so this menu lets you view the page as any member. It's
 * the way to check that only managers can change the unallocated toggle.
 */
export function UserMenu() {
  const dispatch = useAppDispatch();
  const members = useAppSelector((state) => state.team.members);
  const user = useAppSelector(selectCurrentUser);
  if (!user) return null; // still loading

  return (
    <Menu
      label={`Signed in as ${user.name}. Switch user`}
      triggerClassName="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-medium hover:bg-header"
      trigger={
        <>
          <span className="grid size-7 place-items-center rounded-full bg-brand-soft text-[10px] font-semibold text-brand">
            {user.name
              .split(" ")
              .map((word) => word[0])
              .join("")}
          </span>
          {user.name}
          <ChevronDown size={16} aria-hidden />
        </>
      }
      items={members.map((member) => ({
        label: `View as ${member.name} (${member.role})`,
        onSelect: () => dispatch(currentUserChanged(member.id)),
      }))}
    />
  );
}
