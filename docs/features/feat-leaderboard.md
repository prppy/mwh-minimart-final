# Leaderboard

## Purpose

Residents are encouraged by seeing who completed the most tasks this month.

## Requirements

| ID | Requirement | Status |
| --- | --- | --- |
| LEADERBOARD-1 | Anyone can see the five residents with the most completed tasks this month | Built |
| LEADERBOARD-2 | Each place shows the resident's name, number of tasks, and chosen colour and theme | Built |
| LEADERBOARD-3 | The leaderboard updates within 30 seconds | Built |

## Acceptance checks

- Given two residents with five and three tasks this month, when anyone opens the leaderboard, then the one with five is first.
- Given a new month, when nobody has completed a task, then last month's counts are not shown.

## Missing or wrong

- The month follows the server's clock, not always Singapore time.
- Inactive residents can appear.
- Residents with no completed tasks can fill empty places.
- Ties have no fixed order.
- The profile picture is not shown.
- Past months cannot be viewed.

## Not included

- Ranking by points. The rank on the [profile](feat-profile.md) uses points, so the two can differ

## Open questions

None. People who have not signed in may see residents' names, as set out in [sign-in and access](feat-access.md).
