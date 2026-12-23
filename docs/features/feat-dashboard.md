# Staff dashboard

## Purpose

Staff see how the minimart is doing at a glance.

## Requirements

| ID | Requirement | Status |
| --- | --- | --- |
| DASHBOARD-1 | Only staff see the dashboard | Built |
| DASHBOARD-2 | It shows how many products are available | Built |
| DASHBOARD-3 | It shows how much feedback was received and resolved | Built |
| DASHBOARD-4 | It shows the five most redeemed products that are available | Built |
| DASHBOARD-5 | It lists residents with tasks completed, points earned and balance, highest total first | Built |

## Acceptance checks

- Given two unread and three reviewed pieces of feedback, when staff open the dashboard, then it shows five received and three resolved.

## Missing or wrong

- "Stocks Available" counts products, not items in stock.
- The most redeemed products include cancelled and expired orders, and ignore quantity.
- If loading fails, the dashboard shows zeros and no error.
- The numbers do not refresh while the page is open.
- Inactive residents are included.

## Not included

- Charts over time

## Open questions

- Which numbers do staff use each day?
