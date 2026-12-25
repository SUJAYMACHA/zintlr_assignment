# Manage Team: Credit Allocation

A page where a team manager shares purchased credits among team members. Built with Next.js (App Router), TypeScript, Redux Toolkit and Tailwind CSS.

**Live demo:** https://zintlrassignment.vercel.app/

![The Manage Team page](docs/screenshot.png)

## Setup

Use Node 22.18 or newer. I tested on 22.17, which also works but prints two harmless engine warnings during install.

```bash
npm install
npm run dev        # http://localhost:3000
```

| Command | What it does |
| --- | --- |
| `npm test` | Unit tests for the maths, validation, search and store |
| `npm run lint` / `npm run typecheck` | Code checks |
| `npm run build` then `npm start` | Production build |

**Things to try**

- Open `/?error=1` to see the error state. Only the first request fails, so Retry works.
- Use the name in the top-right corner to view the page as another member. Only managers can change the unallocated toggle.
- Edit a cell, search for someone else, then clear the search. The edit is still there.

## Folder structure

```
src/
  app/            Next.js entry: layout, page, global styles and colours
  components/
    layout/       Sidebar, top bar, user menu
    manage-team/  Part 1: tabs, members table, invites
    allocation/   Part 2: card, table, row, cell, banner
    ui/           Small shared pieces: Toggle, Menu, Tooltip, SearchInput...
    TeamPage.tsx  Loads the data and picks skeleton, error or content
  data/team.json  Mock data
  lib/            Plain functions with no React or Redux
    allocation.ts   all credit maths and validation
    search.ts       filtering
    api.ts          fake API with an 800ms delay
  store/          Redux slices, selectors and provider
  types/team.ts   Shared types and the list of credit types
tests/            Unit tests
```

The main idea is that **the rules live in `lib/`, away from the UI**. The store and the components both call the same functions, so there is one definition of "valid" and it can be tested without rendering anything.

## State design

```ts
{
  team: {
    status, error,            // loading state
    members, pendingInvites,
    currentUserId,
  },
  allocation: {
    ledger: { purchased, used },  // facts that editing never changes
    saved:  { enabled, unallocatedAccess, allocated, formerUsed },
    draft:  { ...same shape as saved },
    openCells: { [memberId]: { [creditType]: "text being typed" } },
  },
}
```

An edit moves through three stages:

| Stage | Where it lives | Moves on when |
| --- | --- | --- |
| Being typed | `openCells` | the cell's Save (or Enter) puts it in `draft` |
| Confirmed | `draft` | the page's Save copies it to `saved` |
| Saved | `saved` | |

Why it's built this way:

- **`saved` and `draft` have the same shape**, so page Cancel is `draft = saved`, and "has anything changed?" is a comparison of the two.
- **`openCells` holds text, not numbers.** While typing, the value can be `""` or `"-"`, and the user should see exactly what they typed along with the error.
- **Totals aren't stored.** Consumed, Remaining and Unallocated are calculated by selectors, so they can't get out of step with the allocations.
- **Two slices**, because the team list and the allocation change for different reasons. One `loadTeam` request fills both.

**Actions**

- Cell: `cellOpened`, `cellTyped`, `cellCancelled`, `cellSaved`
- Row: `memberReset`, `memberRemoved`
- Page: `allocationToggled`, `unallocatedAccessToggled`, `changesDiscarded`, `changesSaved`
- Team: `loadTeam`, `inviteAdded`, `currentUserChanged`

**Main selectors**

- `selectLiveSettings`: the draft plus every valid open cell. The totals, the dirty check and the saved payload all use it, so what you see is what gets saved.
- `selectUnallocated`, `selectSummary`: the footer and summary rows.
- `selectCellError`, `selectSaveBlockers`: inline errors, and the reason Save is disabled.

Search text, the active tab and the toast stay in `useState`, because only one component needs each of them.

## How search works

`filterMembers` trims and lowercases the query, then keeps members whose name, email or role contains it. Both search bars use it.

Edits survive searching because **they never live in the rows**. A filtered-out row unmounts and would lose any local state, so the text being typed is kept in `openCells` in Redux. When the row comes back, it reads the same text again.

- The summary and footer rows are in `<thead>` and `<tfoot>`, and only `<tbody>` is filtered. Both are sticky, so they stay visible while the members scroll.
- Hidden edits still count towards Unallocated. If a hidden cell has an error, the message next to Save names the member and column.
- A cell only takes focus when it's opened by a click or key press. With `autoFocus`, an open cell reappearing after a search would steal focus from the search box.

## Allocation logic

**Totals**, for each credit type:

```
Consumed    = used by members + used by former members
Remaining   = Purchased - Consumed
Unallocated = Purchased - sum of member allocations - used by former members
```

**Validation.** The input edits LEFT, and `allocated = used + left`. So "an allocation can't go below used" is the same rule as "left can't be negative". `validateLeft` checks that the text is:

1. a whole number of 0 or more
2. no more than what the member has left now plus the unallocated pool

**Unallocated can't go below zero in the draft:**

- `cellSaved` is the only action that hands out credits, and the reducer validates again even though the button is already disabled.
- Reset and Remove only give credits back.
- Each cell is checked against confirmed values, not against other cells still being typed. Otherwise you could spend credits freed by a cut that is then cancelled.

Two open cells can each be valid but too much together. Unallocated then shows 0 with "Over by N", and Save stays disabled until it's fixed.

**Unallocated access toggle.** Hover or focus "Credits Left" to see what a member can actually use:

| Toggle | Member can use |
| --- | --- |
| Enabled | credits left + unallocated pool |
| Disabled | credits left only |

## Assumptions and trade-offs

- **Toggle wording.** The design has a link saying "Change to only Manager Access", but the task says that when it's disabled no one can use the credits. I followed the task and left the link out.
- **The sidebar, wallet and bell icons are decorative.** They're in the full-page design, but the task only covers Manage Team, so they don't link anywhere.
- **Reset allocation** gives back everything the member hasn't used (allocated becomes used). Going back to the last saved value could overspend if those credits had since been given to someone else.
- **Remove from allocation** takes the member out of the credit table only, not the team. Their used credits move to "Used by Former Members", so the totals still add up. There's no way to add them back after saving.
- **Page Save includes valid cells that are still open**, so typed values aren't silently lost.
- **Turning allocation off** closes cells that are still being typed. Confirmed edits are kept.
- **Only the unallocated toggle is limited to managers**, as the task says. The rest assumes that anyone who can open this page may edit it.
- **Used is never more than allocated.** The task doesn't say how credits drawn from the unallocated pool would be recorded, so the mock data has no such case.
- **Save is instant.** It logs the payload and shows the toast, with no fake request. The fake API is only used for loading.
- **The browser's popover and dialog features** power the menus, tooltips and invite modal. They handle Esc and layering without a library, but need a reasonably recent browser.

**Bonus items included:** invite modal, search highlighting, Enter/Esc in cells, horizontal scrolling on small screens, unit tests, and a warning before leaving with unsaved changes.

## What I'd improve with more time

- A real save request, with a saving state and error handling
- A way to add removed members back to the allocation
- Marking which cells have changed since the last save
- Browser tests in the repo for the search and keyboard flows
- Keeping the Name column in view when scrolling sideways on a phone
