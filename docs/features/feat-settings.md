# Settings

## Purpose

Staff change how the minimart runs without a new release.

## Requirements

| ID | Requirement | Status |
| --- | --- | --- |
| SETTINGS-1 | All staff can set how long residents have to collect a ticket: same day, next day, or 2, 3 or 7 days | Built |
| SETTINGS-2 | The deadline applies to new counter tickets, and to pre-orders when they become ready | Built |
| SETTINGS-3 | Tickets that already have a deadline keep it | Built |

## Acceptance checks

- Given a same-day deadline, when staff change it to 3 days, then new counter tickets get 3 days and existing ones do not change.

## Missing or wrong

- This is the only setting. Values such as the six-month archive period and the five-minute sign-out are fixed in the code.
- The app does not record who changed a setting. The team has deferred this.

## Not included

- Settings for one resident or product

## Open questions

- Which other values should staff be able to change?
