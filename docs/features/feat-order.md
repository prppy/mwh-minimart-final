# Orders and collection

## Purpose

Residents know when to collect their items, and staff know what to hand over.

## Requirements

| ID | Requirement | Status |
| --- | --- | --- |
| ORDER-1 | Items ready now go on a counter ticket (`O-`), and items out of stock go on a pre-order ticket (`P-`) | Built |
| ORDER-2 | Ticket numbers restart at 001 each day, Singapore time | Built |
| ORDER-3 | A counter ticket goes from pending to collected | Built |
| ORDER-4 | A pre-order ticket goes from preordered to ready to collected | Built |
| ORDER-5 | Staff can cancel a ticket that is not yet collected, after confirming | Built |
| ORDER-6 | An uncollected ticket expires at the end of the day set in [settings](feat-settings.md), counted from checkout for counter tickets and from ready for pre-orders | Built |
| ORDER-7 | A pre-order that is not ready never expires | Built |
| ORDER-8 | A cancelled or expired ticket returns its points once | Built |
| ORDER-9 | Residents see their active and past orders, refreshed every 30 seconds | Built |
| ORDER-10 | Staff see active orders, oldest first, and past orders, refreshed every 30 seconds | Built |
| ORDER-11 | Staff can filter by ticket type and search by ticket, resident or item | Built |

## Acceptance checks

- Given a counter ticket with a same-day deadline, when the day ends in Singapore, then the ticket expires and its points are returned.
- Given a pre-order that is not ready, when a week passes, then it is still active.
- Given a cancelled ticket, when the expiry check runs, then points are not returned a second time.

## Missing or wrong

- Residents get no alert when a pre-order is ready. They have to open My Orders.
- Residents cannot cancel their own order.
- My Orders shows no error when loading fails.
- Item points on an old ticket use today's price. The ticket total is what was charged.
- The app does not record which staff member handled a ticket. The team has deferred this.
- Residents see only their latest 50 orders, and staff the latest 300.

## Not included

- Delivery
- Changing the items on a ticket after checkout

## Open questions

- Should residents be able to cancel, and until when?
