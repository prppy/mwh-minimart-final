# Cart and checkout

## Purpose

Residents collect items and pay for them with points in one go.

## Requirements

| ID | Requirement | Status |
| --- | --- | --- |
| CART-1 | A signed-in resident can add available items to a cart from the catalogue | Built |
| CART-2 | Each item has one line in the cart, and its quantity can be changed or the line removed | Built |
| CART-3 | One order can hold up to the item's own limit, or 10 if it has none | Built |
| CART-4 | The cart shows the resident's balance, the total, and the points left or short | Built |
| CART-5 | Checkout is blocked when the balance is unknown or too low | Built |
| CART-6 | The server checks availability, limits and balance again, then takes the points and creates the tickets together, or does neither | Built |
| CART-7 | A failed checkout is never repeated automatically, so points cannot be taken twice | Built |
| CART-8 | After checkout, the resident sees their ticket numbers and points left | Built |
| CART-9 | The cart tells the resident when an item is a pre-order | Built |
| CART-10 | The cart is kept when the page is reloaded | Built |

## Acceptance checks

- Given a resident with 50 points, when their cart totals 60, then they cannot check out and see how many points they are short.
- Given an item that became unavailable after it was added, when the resident checks out, then no points are taken and no ticket is created.
- Given a cart with one ready item and one pre-order item, when the resident checks out, then they get two tickets.

## Missing or wrong

- Signing out leaves the cart behind, so the next resident on a shared device sees it. Draft pull request 58 fixes this.
- The limit applies to one order only. A resident can pass it by ordering again.

## Not included

- Payment with anything other than points
- Checkout by staff for a resident

## Open questions

- Should an item's limit apply per order, per day or per month?
