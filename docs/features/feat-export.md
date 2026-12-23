# Exports

## Purpose

Staff take records out of the app as files for reports.

## Requirements

| ID | Requirement | Status |
| --- | --- | --- |
| EXPORT-1 | Only staff can export from the app's screens | Built |
| EXPORT-2 | Staff can export one resident's records | Built |
| EXPORT-3 | Staff can export all task awards | Built |
| EXPORT-4 | Staff can export all feedback | Built |
| EXPORT-5 | The website downloads the file, and the iOS and Android app opens the share menu | Built |

## Acceptance checks

- Given a resident with awards and redemptions, when staff export their records, then both are in the file.

## Missing or wrong

- Points in the files use today's values, not the values when they were earned or spent.
- Dates use UTC, so anything before 8 am in Singapore shows the day before.
- One resident's file does not mark cancelled or expired redemptions.
- Staff cannot choose a date range or a category, although the server supports both for awards.
- Redemptions can only be exported one resident at a time.
- The feedback file leaves out whether it was reviewed.

## Not included

- Scheduled or emailed reports

## Open questions

- Which reports does the home need, and how often?
