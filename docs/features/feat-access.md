# Sign-in and access

## Purpose

Visitors, residents, officers and admins each reach only what they need.

## Roles

| Role | What they can do |
| --- | --- |
| Visitor, not signed in | Browse the catalogue and vouchers, see the leaderboard, send feedback or a product request |
| Resident | The same, plus redeem items, follow their own orders, and choose a profile colour and theme |
| Officer | All daily staff work, including editing products and resident records |
| Admin | The same as an officer, plus creating and editing staff accounts |

## Requirements

Built means it is on `main`. Planned means it is not, though draft pull request 58 has code for all of these.

| ID | Requirement | Status |
| --- | --- | --- |
| ACCESS-1 | A visitor cannot read or change private data. Every server route that is not on the public list needs a sign-in. | Planned |
| ACCESS-2 | The sign-in list shows visitors only the names of active residents. | Planned |
| ACCESS-3 | A resident can read only their own records and orders, and can redeem only for themselves. | Planned |
| ACCESS-4 | A resident can change only their own profile colour and theme. | Planned |
| ACCESS-5 | An officer or admin can edit products and resident records. | Built |
| ACCESS-6 | Only an admin can create or edit staff accounts. | Planned |
| ACCESS-7 | There are two staff roles, officer and admin. Existing superadmin and developer accounts become admins. | Planned |
| ACCESS-8 | A resident is signed out after five minutes. This is intentional. | Built |
| ACCESS-9 | The five-minute sign-out does not apply to officers or admins. | Planned |
| ACCESS-10 | The cart is emptied when a resident signs out. | Planned |
| ACCESS-11 | Someone who is not staff and opens a staff page is sent to the sign-in page. | Planned |

### Public list

These work without signing in:

- Signing in, and the names on the sign-in list
- Viewing products, categories, vouchers and the monthly leaderboard
- Sending a rating or a product request
- Viewing screensaver photos and the ticket deadline setting

## Acceptance checks

**ACCESS-1**
- Given nobody is signed in
- When a request to award points reaches the server
- Then the server refuses it and no points change

**ACCESS-3**
- Given resident A is signed in
- When they ask for resident B's record
- Then the server refuses

**ACCESS-6**
- Given an officer is signed in
- When they try to create or edit a staff account
- Then the server refuses

**ACCESS-8 and ACCESS-9**
- Given a resident and an officer have each been signed in for more than five minutes
- When each opens another page
- Then the resident has to sign in again and the officer does not

**ACCESS-10**
- Given resident A has an item in the cart and signs out
- When resident B signs in on the same device
- Then the cart is empty

## Not included

- Changing or resetting a password
- A record of which staff member did what

## Open questions

- May visitors see resident names on the sign-in list and the leaderboard?
- How long may staff stay signed in on the shared kiosk? The draft allows up to 7 days with the README's settings.
