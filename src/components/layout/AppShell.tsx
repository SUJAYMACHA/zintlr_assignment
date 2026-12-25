import {
  Bell,
  Brain,
  Database,
  GraduationCap,
  House,
  ListChecks,
  Search,
  Wallet,
} from "lucide-react";
import type { ReactNode } from "react";
import { UserMenu } from "./UserMenu";

const ICONS = [House, Search, Database, Brain, GraduationCap, ListChecks];

/** Sidebar and top bar from the design. The icons are only decoration. */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <aside
        aria-hidden
        className="hidden w-14 shrink-0 flex-col items-center gap-6 bg-sidebar py-3 text-slate-400 md:flex"
      >
        <span className="grid size-8 place-items-center rounded-lg bg-brand font-bold text-white">
          Z
        </span>
        {ICONS.map((Icon, index) => (
          <Icon key={index} size={18} />
        ))}
      </aside>
      {/* min-w-0 lets the wide table scroll instead of stretching the page */}
      <div className="min-w-0 flex-1">
        <header className="flex h-14 items-center justify-between border-b border-line bg-white px-4 sm:px-6">
          <h1 className="text-[15px] font-semibold">Profile &amp; Settings</h1>
          <div className="flex items-center gap-4">
            <Wallet size={18} aria-hidden className="hidden sm:block" />
            <Bell size={18} aria-hidden className="hidden sm:block" />
            <UserMenu />
          </div>
        </header>
        <main className="flex flex-col gap-5 p-3 sm:p-5">{children}</main>
      </div>
    </div>
  );
}
