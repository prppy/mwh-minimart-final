# Sign-in and access

## Purpose

Visitors, residents, officers and admins each reach only what they need.

## Roles

The website will be reachable only on the home's own network. A visitor is therefore a resident or a member of staff who has not signed in yet, not a member of the public. Residents use a shared device. Staff mostly use their own devices.

| Role | What they can do |
| --- | --- |
| Visitor, not signed in | Browse the catalogue and vouchers, see the leaderboard, send feedback or a product request |
| Resident | The same, plus redeem items, follow their own orders, and choose a profile colour and theme |
| Officer | All daily staff work, including editing products and resident records |
| Admin | The same as an officer, plus creating and editing staff accounts |

## Requirements

Built means it is on `main`. The [change plan](../changes/restrict-access.md) records how this was built.

| ID | Requirement | Status |
| --- | --- | --- |
| ACCESS-1 | A visitor cannot read or change private data. Every server route that is not on the public list needs a sign-in. | Built |
| ACCESS-2 | The sign-in list shows visitors only the names of active residents. | Built |
| ACCESS-3 | A resident can read only their own records and orders, and can redeem only for themselves. | Built |
| ACCESS-4 | A resident can change only their own profile colour and theme. | Built |
| ACCESS-5 | An officer or admin can edit products and resident records. | Built |
| ACCESS-6 | Only an admin can create or edit staff accounts. | Built |
| ACCESS-7 | There are two staff roles, officer and admin. Existing superadmin and developer accounts become admins. | Built |
| ACCESS-8 | A resident is signed out five minutes after signing in, even if they are still using the app. Reloading or reopening the app does not extend this. This is a strict rule of the home. | Built |
| ACCESS-9 | The five-minute sign-out does not apply to officers or admins. They stay signed in for up to 7 days. | Built |
| ACCESS-10 | The cart is emptied when a resident signs out. | Built |
| ACCESS-11 | Someone who is not staff and opens a staff page is sent to the sign-in page. | Built |
| ACCESS-12 | Private data cannot be read or changed by going around the server and straight to the database. The app holds no database key, and Supabase's public roles can reach no table. | Built |

### Public list

These work without signing in:

- Signing in, and the names on the sign-in list
- Viewing products, categories, vouchers and the monthly leaderboard
- Sending a rating or a product request
- Viewing screensaver photos and the ticket deadline setting

## How it works

A **pass** is a signed token that the server gives the app. The access pass says who the person is and their role. The renewal pass is used only to get a new access pass.

### Signing in, renewing and signing out

```mermaid
sequenceDiagram
    autonumber
    actor P as Resident or staff
    participant A as App or website
    participant S as Server
    participant D as Database

    rect rgb(235, 243, 255)
    note over P,D: Signing in
    P->>A: Name (resident) or email (staff),<br/>and password
    A->>S: Send the sign-in details
    S->>D: Find the account
    D-->>S: Scrambled password and role
    alt Password is wrong or there is no account
        S-->>A: Refuse
        A-->>P: Show an error
    else Password is right
        S-->>A: Resident: access pass (5 minutes)<br/>Staff: access pass (15 minutes)<br/>and renewal pass (7 days)
        A-->>P: Show the pages for their role
    end
    end

    rect rgb(238, 250, 240)
    note over P,D: Renewing in the background (staff only)
    A->>S: Request with an expired access pass
    S-->>A: Expired
    A->>S: Send the renewal pass
    alt Renewal pass is still valid
        S->>D: Look up the current role
        D-->>S: Role
        S-->>A: New access pass
        A->>S: Send the first request again
    else Renewal pass has expired
        S-->>A: Refuse
        A-->>P: Sign out
    end
    end

    rect rgb(255, 246, 232)
    note over P,D: Signing out
    opt 5 minutes after a resident signs in, or when anyone signs out
        A->>A: Delete the passes,<br/>empty the cart
        A-->>P: Signed out
    end
    end
```

### Checking what a person may do

The server makes this check on every request. Hiding a page in the app is only a convenience.

```mermaid
sequenceDiagram
    autonumber
    actor P as Person
    participant A as App or website
    participant S as Server
    participant D as Database

    P->>A: Open a page or press a button
    A->>S: Request, with the access pass if signed in
    alt The route is on the public list
        S->>D: Read or save
        D-->>S: Result
        S-->>A: Public details only
    else The route is private
        S->>S: Is there a valid access pass?
        alt No pass, or a false one
            S-->>A: Refuse
        else Pass has expired
            S-->>A: Expired. Staff: the app renews it<br/>Resident: signed out
        else Pass is valid
            S->>S: Does the role allow it?<br/>Is it the resident's own record?
            alt Not allowed
                S-->>A: Refuse, and nothing changes
            else Allowed
                S->>D: Read or save
                D-->>S: Result
                S-->>A: Result
            end
        end
    end
    A-->>P: Show the result or an error
```

A change of role takes effect at the next renewal, so within about 15 minutes.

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

**ACCESS-8**
- Given a resident signed in four minutes ago
- When they reload the page and wait one more minute
- Then they are signed out, and the server refuses their old pass

**ACCESS-10**
- Given resident A has an item in the cart and signs out
- When resident B signs in on the same device
- Then the cart is empty

**ACCESS-12**
- Given someone has the project's public Supabase key
- When they ask the database directly for residents or transactions
- Then they get nothing

## Not included

- Changing or resetting a password
- A record of which staff member did what

## Open questions

None.
