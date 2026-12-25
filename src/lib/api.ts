import team from "@/data/team.json";
import type { TeamResponse } from "@/types/team";

const DELAY_MS = 800;
let hasFailed = false;

/**
 * Fake API: resolves with the mock JSON after a delay.
 * Open the page with ?error=1 to see the error state. Only the first request
 * fails, so the Retry button can be tried too.
 */
export function fetchTeam(): Promise<TeamResponse> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const shouldFail =
        !hasFailed && new URLSearchParams(window.location.search).has("error");
      if (shouldFail) {
        hasFailed = true;
        reject(new Error("We couldn't load your team."));
      } else {
        resolve(team as TeamResponse);
      }
    }, DELAY_MS);
  });
}
