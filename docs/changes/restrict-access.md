# Change plan: restrict access

- **Spec:** [Sign-in and access](../features/feat-access.md), ACCESS-1 to ACCESS-12
- **Size:** large. It affects permissions, the database and most features.
- **Status:** built, waiting for review

## Why

On `main`, most server routes answer without checking who is asking. Anyone who can reach the server can read residents' records, award points or change products. The website will be reachable only on the home's network, which keeps outsiders away, but a resident on that network could still give themselves points.

## Approach

The [diagrams in the spec](../features/feat-access.md#how-it-works) show how signing in and checking access will work.

The code started from draft pull request 58, which covered everything below except ACCESS-12. A new pull request from `feature/restrict-access` replaces it.

| Requirement | What changes | How it is checked |
| --- | --- | --- |
| ACCESS-1 | Every private server route checks who is signed in | A test calls every route as a visitor. It fails if a new route is left open |
| ACCESS-2 | The sign-in list returns only the id and name of active residents | Test on a test database |
| ACCESS-3 | Residents are refused other residents' records, orders and checkouts | Tests as a resident asking for someone else's data |
| ACCESS-4 | The server ignores any change from a resident except colour and theme | Test that tries to change points, name and status |
| ACCESS-5 | No change in what officers and admins can edit | Test that both pass the staff check |
| ACCESS-6 | Creating staff accounts needs an admin, and so does editing someone else's. Staff can still edit their own | Tests as an officer and an admin |
| ACCESS-7 | Superadmin and developer count as admin, then are changed in the database | Tests of the roles and the script |
| ACCESS-8 | The five minutes become strict. On `main`, a reload starts them again and the server does not enforce them. Now the server ends a resident's sign-in after five minutes and never renews it | Test of the sign-in length and renewal. Browser check with a reload |
| ACCESS-9 | The timer skips staff, and the app renews a staff sign-in in the background. Renewal does not work on `main` | Browser check with a short sign-in time |
| ACCESS-10 | The cart empties when the signed-in person changes | Browser check with two residents |
| ACCESS-11 | Staff pages send everyone else to the sign-in page | Browser check of each staff page |
| ACCESS-12 | The app stops using the database directly, and a script locks every table | Test that Supabase's public role can read no table and the server still works. Repeat with the real key after release |

Three related leaks are closed too:

- The public leaderboard no longer sends balances or admission dates.
- Public voucher and product details no longer name the residents who earned or redeemed them.
- Creating an account no longer returns a working sign-in for it.

## Database changes

1. **Staff roles:** `server/migrations/reduce_staff_roles.sql` changes superadmin and developer accounts to admin. It is safe to run twice.
2. **Direct access:** Supabase gives every table a public web address, and the app contained a key that opens it. Row level security was off on every table, so anyone with the key could read and change them. The home's network does not protect the database, because Supabase is on the internet. Two changes close this:
   - The app no longer talks to the database or holds a key. The leaderboard now refreshes every 30 seconds and the catalogue every minute, through the server.
   - `server/migrations/lock_database.sql` turns on [row level security](https://supabase.com/docs/guides/database/row-level-security) for every table and removes every permission from Supabase's public roles. `unlock_database.sql` reverses it.

### If the database moves

The team may move from Supabase to a Postgres server on the home's network. This work carries over:

- The app only knows the server, so moving changes `DATABASE_URL` and `DIRECT_URL` and nothing in the app.
- `lock_database.sql` uses standard Postgres. Without Supabase's public roles, it skips that part.
- Product pictures are the one thing still in Supabase storage. They would need to move too.

### Next steps for the database

These are not part of this change:

- Give the server its own database user that can use the tables but not change their structure.
- Replace the database password before real data goes in, and keep it only in the server's settings.
- Set up backups and test restoring one.
- Decide where the database will live before real resident data goes in.

## Tasks

- [x] Check in Supabase which tables have row level security on: none
- [x] Move the code from pull request 58 to `feature/restrict-access`
- [x] Name the tests after the requirement IDs
- [x] Add missing tests for ACCESS-2, ACCESS-4 and editing staff accounts
- [x] Write the lock script and try it on a test database
- [x] Refresh the leaderboard and catalogue through the server
- [x] Check every requirement on a test copy, then mark it Built in the spec
- [x] Update the product map
- [ ] Check that the live server's sign-in length is 7 days (`REFRESH_TOKEN_EXPIRES_IN`)
- [ ] Check that both the website and the server can be reached only from the home's network
- [ ] Open the new pull request and close 58

## Release steps

1. Make sure at least one staff account is an admin. Only an admin can create staff accounts afterwards.
2. Deploy the server and the website at the same time.
3. Run `reduce_staff_roles.sql` in Supabase.
4. Run `lock_database.sql` in Supabase. Every table in the result should show `locked = true`.
5. Sign in as a resident, an officer and an admin. Check out one item and award points once.
6. Release a new iOS and Android build, if those apps are in use.

Merging to `main` also updates the fork, so check first whether that starts a deployment.

## Risks

| Risk | What we do about it |
| --- | --- |
| An older app build cannot renew a sign-in, so staff get errors about 15 minutes after signing in | Release the new build at the same time. Until then, staff use the website |
| Someone using an old website tab gets errors | Ask staff to reload the page and sign in again |
| The lock stops the server, because it signs in to the database as a different user from the one that owns the tables | Run the script as the user in `DATABASE_URL`, then do step 5. `unlock_database.sql` reverses it |
| An older website or app build loses live updates once the database is locked | It still loads the latest data each time a page opens |
| A staff member loses a device while signed in | The app cannot sign it out from elsewhere, so it could be used for up to 7 days, but only on the home's network |
| No admin account exists | Step 1. The roles script includes a query to promote one |
| A public route is closed by mistake | The test lists every public route. Step 5 checks the main paths |

**To undo:** deploy the previous server and website, and run `unlock_database.sql` only if the server cannot read the database. The role change can stay, because the previous server accepts admins.

## Not included

- Password reset, a record of staff actions, and the archiving schedule. The team will discuss these later.
- Stopping an inactive resident from signing in directly, which belongs with archiving.
- A screen for managing staff accounts.

## Decisions

| Question | Decision |
| --- | --- |
| May people who have not signed in see resident names? | Yes. They are residents or staff on the home's network |
| How long may staff stay signed in? | Up to 7 days, because staff mostly use their own devices |
