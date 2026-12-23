# Awarding points

## Purpose

Staff reward residents for finishing tasks, and residents earn points to spend.

## Requirements

| ID | Requirement | Status |
| --- | --- | --- |
| POINTS-1 | Staff choose one task and one or many residents, then award the task's points | Built |
| POINTS-2 | Staff can search residents by name or serial number and select all of them | Built |
| POINTS-3 | Staff see the total points before they confirm | Built |
| POINTS-4 | Each award adds to both the resident's balance and their total earned, and is recorded as one completion | Built |
| POINTS-5 | Residents marked Abscondence or FTR are skipped | Built |
| POINTS-6 | The result shows how many residents were awarded, skipped with reasons, and failed | Built |
| POINTS-7 | A failed award is never repeated automatically | Built |
| POINTS-8 | Earning or spending points counts as activity for [archiving](feat-archive.md) | Built |

## Acceptance checks

- Given a task worth 10 points and three residents, when staff award it, then each balance and total goes up by 10.
- Given a resident marked FTR, when staff award a group that includes them, then they get no points and are listed as skipped.

## Missing or wrong

- A mistaken award cannot be undone or corrected.
- The same task can be awarded to a resident twice with no warning.
- The result counts failed residents but does not name them.
- Inactive residents are still in the list.
- The app does not record which staff member gave the award. The team has deferred this.

## Not included

- Residents giving points to each other

## Open questions

- How should a mistaken award be corrected?
- May a task be earned more than once, and how often?
