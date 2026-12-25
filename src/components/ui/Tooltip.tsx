"use client";

import { useId, useRef, type ReactNode } from "react";
import { placeNear } from "@/lib/placeNear";

interface TooltipProps {
  text: string;
  label?: string; // needed when the trigger is only an icon
  className?: string;
  children: ReactNode;
}

/** Shows on hover and on keyboard focus. */
export function Tooltip({ text, label, className, children }: TooltipProps) {
  const id = useId();
  const popoverRef = useRef<HTMLSpanElement>(null);

  const show = (event: { currentTarget: HTMLElement }) => {
    if (!popoverRef.current) return;
    placeNear(event.currentTarget, popoverRef.current);
    popoverRef.current.togglePopover(true);
  };
  const hide = () => popoverRef.current?.togglePopover(false);

  return (
    <>
      <button
        type="button"
        aria-label={label}
        aria-describedby={id}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
        className={className}
      >
        {children}
      </button>
      <span
        ref={popoverRef}
        id={id}
        role="tooltip"
        popover="manual"
        className="pointer-events-none fixed inset-auto m-0 max-w-64 rounded-md bg-ink px-3 py-2 text-left text-xs leading-relaxed font-normal text-white"
      >
        {text}
      </span>
    </>
  );
}
