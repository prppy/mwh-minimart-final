# Vouchers and tasks

## Purpose

Residents see which tasks earn points, and staff manage that list. The app calls a task a subtask.

## Requirements

| ID | Requirement | Status |
| --- | --- | --- |
| VOUCHER-1 | Anyone can see the tasks, grouped by category, with the points each one earns | Built |
| VOUCHER-2 | Anyone can show one category at a time | Built |
| VOUCHER-3 | A category with no tasks shows as coming soon | Built |
| VOUCHER-4 | Staff can add and edit categories: icon, name and description | Built |
| VOUCHER-5 | Staff can add and edit tasks: name, description and 1 to 10,000 points | Built |
| VOUCHER-6 | A category that still has tasks cannot be deleted | Built |
| VOUCHER-7 | A task that was awarded before cannot be deleted | Built |

## Acceptance checks

- Given a category with one task, when staff delete the category, then it is refused.
- Given a task that a resident has completed, when staff delete it, then it is refused and the history is kept.

## Missing or wrong

- A task that was awarded before cannot be retired. The error message suggests deactivating it, but no such option exists.
- An old voucher page still exists that nothing links to, and its delete button does not ask first.
- Tasks have no pictures.

## Not included

- Awarding points, covered in [awarding points](feat-points.md)
- Residents claiming a task themselves

## Open questions

- Should retired tasks be hidden from residents but kept in history?
