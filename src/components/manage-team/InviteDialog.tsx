"use client";

import { useState, type FormEvent, type RefObject } from "react";
import { isValidEmail } from "@/lib/format";
import { useAppDispatch, useAppSelector } from "@/store";
import { inviteAdded } from "@/store/teamSlice";

interface InviteDialogProps {
  dialogRef: RefObject<HTMLDialogElement | null>;
  onInvited: () => void;
}

/** A native <dialog>: the browser handles Esc and keeps focus inside. */
export function InviteDialog({ dialogRef, onInvited }: InviteDialogProps) {
  const dispatch = useAppDispatch();
  const members = useAppSelector((state) => state.team.members);
  const invites = useAppSelector((state) => state.team.pendingInvites);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const value = email.trim().toLowerCase();
    if (!isValidEmail(value)) {
      return setError("Enter a valid email, like name@company.com");
    }
    if ([...members, ...invites].some((p) => p.email.toLowerCase() === value)) {
      return setError("This person is already on the team or invited");
    }
    dispatch(inviteAdded({ email: value, invitedOn: new Date().toISOString() }));
    dialogRef.current?.close();
    onInvited();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="invite-title"
      onClose={() => {
        setEmail("");
        setError("");
      }}
      className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-xl p-6 text-ink shadow-xl backdrop:bg-ink/50"
    >
      {/* noValidate: we show our own message instead of the browser's */}
      <form onSubmit={handleSubmit} noValidate>
        <h2 id="invite-title" className="font-semibold">
          Invite a team member
        </h2>
        <label className="mt-4 block text-[13px] font-medium">
          Email
          <input
            type="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setError("");
            }}
            aria-invalid={error !== ""}
            aria-describedby="invite-error"
            className="mt-1 block h-10 w-full rounded-lg border border-line px-3 text-sm font-normal"
          />
        </label>
        <p id="invite-error" className="mt-1 min-h-5 text-xs text-danger">
          {error}
        </p>
        <div className="mt-3 flex justify-end gap-2 text-sm font-medium">
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="rounded-md bg-brand-soft px-5 py-2"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-md bg-brand px-5 py-2 text-white hover:bg-brand-dark"
          >
            Send invite
          </button>
        </div>
      </form>
    </dialog>
  );
}
