"use client";

import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/store";
import { loadTeam } from "@/store/teamSlice";
import { AllocationCard } from "./allocation/AllocationCard";
import { ManageTeamCard } from "./manage-team/ManageTeamCard";
import { PageSkeleton } from "./PageSkeleton";

/** Loads the data, then shows a skeleton, an error or the two cards. */
export function TeamPage() {
  const dispatch = useAppDispatch();
  const status = useAppSelector((state) => state.team.status);
  const error = useAppSelector((state) => state.team.error);

  useEffect(() => {
    dispatch(loadTeam());
  }, [dispatch]);

  if (status === "failed") {
    return (
      <div role="alert" className="rounded-lg bg-white p-10 text-center">
        <p className="font-semibold">{error}</p>
        <p className="mt-1 text-sm text-muted">
          Check your connection and try again.
        </p>
        <button
          type="button"
          onClick={() => dispatch(loadTeam())}
          className="mt-4 rounded-md bg-brand px-5 py-2 text-sm font-medium text-white hover:bg-brand-dark"
        >
          Retry
        </button>
      </div>
    );
  }

  if (status !== "ready") return <PageSkeleton />;

  return (
    <>
      <ManageTeamCard />
      <AllocationCard />
    </>
  );
}
