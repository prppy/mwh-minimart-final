# Product map

The minimart app rewards residents of a residential home with points for completing tasks, and lets them spend those points at a minimart counter.

Statuses:

- **Built:** the main job works. Smaller gaps are in the spec.
- **Partly built:** something people would need is not there yet.
- **Needs fixes:** the screens exist, but something gives a wrong result.
- **Awaiting review:** built on a branch, not on `main`.
- **Not built:** nothing usable exists.

This map and the specs describe `main` on 24 December 2026. They come from reading the code, so not every case was tested.

| Feature | Status | Main gap | Spec |
| --- | --- | --- | --- |
| Sign-in and access | Awaiting review | The fix is in draft pull request 58 | [`feat-access`](features/feat-access.md) |
| Cart and checkout | Needs fixes | The cart stays for the next resident. Fixed in draft pull request 58 | [`feat-cart`](features/feat-cart.md) |
| Spin & Win | Needs fixes | Only the first 50 residents can take part, and a winner can be charged twice or mixed up with someone of the same name | [`feat-spin-and-win`](features/feat-spin-and-win.md) |
| Screensaver | Needs fixes | Photos cannot be deleted from the website | [`feat-screensaver`](features/feat-screensaver.md) |
| Resident profile | Needs fixes | Shows points ever earned instead of points left. Recent Transactions is empty | [`feat-profile`](features/feat-profile.md) |
| Exports | Needs fixes | Points use today's values, and early-morning dates show the day before | [`feat-export`](features/feat-export.md) |
| Archiving | Needs fixes | Setting a resident back to Active is reversed within the hour. The schedule is to be discussed | [`feat-archive`](features/feat-archive.md) |
| Catalogue and products | Partly built | Staff cannot hide or restore a product, or manage product categories | [`feat-product`](features/feat-product.md) |
| Awarding points | Partly built | A mistaken award cannot be undone | [`feat-points`](features/feat-points.md) |
| Vouchers | Partly built | A task that was awarded before cannot be retired | [`feat-voucher`](features/feat-voucher.md) |
| Resident records | Partly built | No password change, and abscondence is only a remark | [`feat-resident`](features/feat-resident.md) |
| Staff accounts | Partly built | No screen to add, edit or remove staff | [`feat-staff`](features/feat-staff.md) |
| Feedback and product requests | Partly built | Senders cannot see a reply or status | [`feat-feedback`](features/feat-feedback.md) |
| Orders and collection | Built | No alert when a pre-order is ready | [`feat-order`](features/feat-order.md) |
| Leaderboard | Built | The month does not always follow Singapore time | [`feat-leaderboard`](features/feat-leaderboard.md) |
| Dashboard | Built | "Stocks Available" counts products, not stock | [`feat-dashboard`](features/feat-dashboard.md) |
| Settings | Built | Only the collection deadline can be changed | [`feat-settings`](features/feat-settings.md) |
| Password change and reset | Not built | To be discussed | Not written |
| Record of staff actions | Not built | To be discussed | Not written |

Each spec lists everything known to be missing or wrong. The last two will be `feat-password` and `feat-audit`, written when the team agrees to build them.

On screen, a **voucher** is something a resident does to earn points. The code calls it a **task**.
