# Spin & Win

## Purpose

Staff run a prize draw where a wheel picks the winner of a showcase product.

## Requirements

| ID | Requirement | Status |
| --- | --- | --- |
| SPIN-1 | Only staff can run a draw | Built |
| SPIN-2 | Staff choose a showcase product as the prize | Built |
| SPIN-3 | Staff choose who takes part from residents who can afford the prize, with search, a minimum balance and select all | Built |
| SPIN-4 | The wheel picks one winner at random | Built |
| SPIN-5 | The prize is redeemed for the winner at its normal price and creates an order | Built |
| SPIN-6 | The winner is taken out of the next spin | Built |

## Acceptance checks

- Given a prize worth 100 points, when staff choose residents, then nobody with fewer than 100 points can take part.
- Given a finished spin, when the winner is shown, then they have one order and have paid once.

## Missing or wrong

- Only the first 50 residents, by name, can take part. Seen on a test copy with 64 residents.
- The winner is found by name. If two residents share a name, the wrong one can be charged.
- If the redemption times out or the server fails, the app sends it again, so the winner can be charged twice.
- When a redemption fails, staff see a general message without the reason.
- Unavailable products can be chosen as a prize, and the redemption then fails.
- Inactive, Abscondence and FTR residents can be chosen.
- No history of draws is kept.

## Not included

- Residents starting a draw themselves

## Open questions

- Should the winner pay for the prize, or should it be free?
- Should inactive, Abscondence and FTR residents be able to win?
