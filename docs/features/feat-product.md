# Product catalogue

## Purpose

Everyone can see what the minimart offers, and staff keep it up to date.

## Requirements

| ID | Requirement | Status |
| --- | --- | --- |
| PRODUCT-1 | Anyone can browse, search, and filter by category, type and points | Built |
| PRODUCT-2 | On larger screens, items can be sorted by points, newest or most redeemed | Built |
| PRODUCT-3 | Sizes of the same product share one card | Built |
| PRODUCT-4 | Signed-in residents see their balance on the catalogue | Built |
| PRODUCT-5 | The catalogue updates within a minute and announces new items, restocks and deals | Built |
| PRODUCT-6 | Unavailable products are hidden from everyone except staff | Built |
| PRODUCT-7 | Staff can add and edit a product: name, description, image, category, type, points, sizes and a limit of 1 to 10 per order | Built |
| PRODUCT-8 | Staff can mark a product out of stock, and residents can then pre-order it | Built |
| PRODUCT-9 | Deleting a product that was redeemed before hides it and keeps its history. Any other product is removed | Built |

## Acceptance checks

- Given a visitor, when a product is unavailable, then they do not see it.
- Given a product marked out of stock, when a resident opens it, then they can pre-order it.
- Given staff upload a picture for a product, when someone opens the catalogue on another device, then they see it.
- Given a product with past redemptions, when staff delete it, then it leaves the catalogue and past orders still show it.

## Missing or wrong

- Staff cannot make a product unavailable on purpose, or bring back one that was hidden by a delete.
- The delete warning says the delete is permanent, even when the product is only hidden.
- There is no screen to manage product categories, although the server supports it.
- There is no stock count. Out of stock is set by hand.
- A custom display order is saved only on the device where it was made.
- Uploading a picture was not tested in the iOS and Android apps.
- A replaced picture stays on the server.
- Sort buttons are hidden on phones.

## Not included

- Buying new stock from suppliers

## Open questions

- Should the app count stock, or is an out-of-stock switch enough?
