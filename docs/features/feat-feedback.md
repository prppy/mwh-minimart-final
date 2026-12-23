# Feedback and product requests

## Purpose

Residents and visitors tell staff what they think and what they would like to see.

## Requirements

| ID | Requirement | Status |
| --- | --- | --- |
| FEEDBACK-1 | Anyone can send feedback with a mood rating, a category and a message | Built |
| FEEDBACK-2 | The name is optional, and feedback without one is anonymous | Built |
| FEEDBACK-3 | Anyone can request a product with their name, the product, a category and a description | Built |
| FEEDBACK-4 | Staff see totals, the average mood and the number of complaints | Built |
| FEEDBACK-5 | Staff can search, filter and sort feedback, and mark it reviewed or new again | Built |
| FEEDBACK-6 | Staff can search, sort and filter requests, and set each to pending, in progress, approved, rejected or completed | Built |

## Acceptance checks

- Given a visitor who leaves the name empty, when they send feedback, then staff see it as anonymous.
- Given new feedback, when staff mark it reviewed, then it leaves the new list.

## Missing or wrong

- Senders cannot see a reply or the status of their request.
- The name is typed in and is not linked to the resident's account.
- Requests cannot be filtered by category.
- Requests cannot be exported.

## Not included

- Chat between staff and residents

## Open questions

- Should a signed-in resident's name be filled in for them?
