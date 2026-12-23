# Resident profile

## Purpose

Residents see how they are doing and make their page their own.

## Requirements

| ID | Requirement | Status |
| --- | --- | --- |
| PROFILE-1 | Only a signed-in resident sees their profile | Built |
| PROFILE-2 | It shows their name, picture, points and rank | Built |
| PROFILE-3 | Rank compares current points among active residents | Built |
| PROFILE-4 | Residents can choose a colour and a theme: arts, education, games, nature or sports | Built |
| PROFILE-5 | A choice is saved at once, and changes back if saving fails | Built |

## Acceptance checks

- Given a resident, when they choose a new theme, then it is still there the next time they sign in.
- Given a choice that fails to save, when the error appears, then the old choice is shown again.

## Missing or wrong

- "You have N points" shows the total ever earned, not the points left to spend.
- Recent Transactions is a heading with nothing under it.
- Residents cannot add a profile picture.
- For an inactive resident, the rank stays on "Loading rank...".

## Not included

- Residents editing their name or record

## Open questions

- Should the profile show points left, total earned, or both?
