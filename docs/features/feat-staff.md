# Staff accounts

## Purpose

Each staff member has an account of their own.

## Requirements

| ID | Requirement | Status |
| --- | --- | --- |
| STAFF-1 | Staff sign in with their email and password | Built |
| STAFF-2 | Staff can see a list of officers with name, role and email | Built |

## Acceptance checks

- Given an officer's account, when staff open the Staff tab, then the officer is listed.

## Missing or wrong

- Staff accounts cannot be added, edited or removed on screen. The Edit label does nothing.
- Admins are missing from the list. Draft pull request 58 fixes this.
- Forgotten staff passwords cannot be reset in the app. The team has deferred this.
- The app does not record which staff member did what. The team has deferred this.

## Not included

- What each role may do, covered in [sign-in and access](feat-access.md)

## Open questions

- Should admins manage staff accounts on screen?
