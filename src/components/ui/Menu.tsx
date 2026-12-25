"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { placeNear } from "@/lib/placeNear";

interface MenuProps {
  label: string; // read by screen readers
  trigger: ReactNode;
  triggerClassName?: string;
  items: { label: string; onSelect: () => void; danger?: boolean }[];
}

/**
 * Button with a dropdown, built on the browser's popover feature. The browser
 * handles closing it on an outside click or Esc.
 */
export function Menu({ label, trigger, triggerClassName, items }: MenuProps) {
  const id = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  function place() {
    if (triggerRef.current && popoverRef.current) {
      placeNear(triggerRef.current, popoverRef.current);
    }
  }

  // Keep the open menu next to its button while the page or table scrolls.
  useEffect(() => {
    if (!isOpen) return;
    // capture: true, because scroll events from the table don't bubble up.
    window.addEventListener("scroll", place, { capture: true });
    return () => window.removeEventListener("scroll", place, { capture: true });
  }, [isOpen]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label={label}
        popoverTarget={id}
        className={
          triggerClassName ??
          "rounded p-1.5 text-muted hover:bg-header disabled:hover:bg-transparent"
        }
      >
        {trigger}
      </button>
      <div
        ref={popoverRef}
        id={id}
        popover="auto"
        onBeforeToggle={(event) => {
          const opening = event.newState === "open";
          if (opening) place();
          setIsOpen(opening);
        }}
        className="fixed inset-auto m-0 min-w-44 rounded-lg border border-line bg-white p-1 text-left text-[13px] text-ink shadow-lg"
      >
        {items.map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => {
              item.onSelect();
              popoverRef.current?.hidePopover();
            }}
            className={`block w-full rounded px-3 py-2 text-left hover:bg-header ${item.danger ? "text-danger" : ""}`}
          >
            {item.label}
          </button>
        ))}
      </div>
    </>
  );
}
