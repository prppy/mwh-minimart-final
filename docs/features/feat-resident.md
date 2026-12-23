# Resident records

## Purpose

Staff keep a record for each resident, who also signs in with it.

## Requirements

| ID | Requirement | Status |
| --- | --- | --- |
| RESIDENT-1 | Only staff can manage resident records in the app's screens | Built |
| RESIDENT-2 | Staff can list residents and search them by name | Built |
| RESIDENT-3 | The list shows name, serial number, admission date, status, remarks and points | Built |
| RESIDENT-4 | Staff can add a resident with a password | Built |
| RESIDENT-5 | Staff can edit a resident's name, serial number, admission date, status and remarks | Built |
| RESIDENT-6 | Two residents cannot share a serial number | Built |
| RESIDENT-7 | Remarks can be Discharged, FTR, Abscondence or Extended Homeleave | Built |

## Acceptance checks

- Given a serial number already in use, when staff add a resident with it, then it is refused.
- Given a resident, when staff set them to Inactive, then they leave the sign-in list.

## Missing or wrong

- The server accepts changes to resident records without checking who sends them. See [sign-in and access](feat-access.md).
- A resident's password cannot be changed. The team has deferred password reset.
- A resident cannot be deleted on screen. The server refuses if they have any history.
- Birth date, batch number and profile picture are stored but are not on the form.
- Abscondence is only a remark. The server can record dates, a reason and a penalty, but no screen uses this.
- This list cannot be searched by serial number.

## Not included

- Medical or case records

## Open questions

- Should abscondence be recorded as a dated event with a penalty?
