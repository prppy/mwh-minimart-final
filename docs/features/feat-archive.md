# Archiving inactive residents

## Purpose

Residents who have left stop appearing in daily lists, and their history is kept.

## Requirements

| ID | Requirement | Status |
| --- | --- | --- |
| ARCHIVE-1 | A resident with no points earned or spent for six months becomes inactive | Built |
| ARCHIVE-2 | A resident who never earned or spent points is counted from their admission date | Built |
| ARCHIVE-3 | The check runs every hour | Built |
| ARCHIVE-4 | Inactive residents leave the sign-in list and the profile rank | Built |
| ARCHIVE-5 | An inactive resident's record and history are kept | Built |

## Acceptance checks

- Given a resident whose last activity was seven months ago, when the check runs, then they become inactive.
- Given a resident who earned points yesterday, when the check runs, then they stay active.

## Missing or wrong

- If staff set a resident back to Active, the next hourly check reverses it unless they have earned or spent points.
- No screen lists archived residents, although the server supports it.
- An inactive resident can still sign in if the request goes straight to the server. Seen on a test copy.
- Staff are not told when someone is archived.

## Not included

- Deleting old records

## Open questions

- How often should the check run, and is six months right? The team has deferred this.
