# Screensaver

## Purpose

Shared iOS and Android devices show photos while nobody uses them.

## Requirements

| ID | Requirement | Status |
| --- | --- | --- |
| SCREENSAVER-1 | In the iOS and Android app, photos show when the app opens signed out and after five minutes without use | Built |
| SCREENSAVER-2 | Each photo shows for five seconds | Built |
| SCREENSAVER-3 | Touching the screen ends the screensaver | Built |
| SCREENSAVER-4 | Default pictures show when staff have added none | Built |
| SCREENSAVER-5 | Staff can add photos up to 10 MB each | Built |
| SCREENSAVER-6 | Staff can delete photos, after confirming | Built |

## Acceptance checks

- Given a tablet nobody has touched for five minutes, when the time passes, then the photos start.
- Given a photo in the list, when staff delete it and confirm, then it leaves the list.
- Given the screensaver is showing, when someone touches the screen, then the app returns.

## Missing or wrong

- Photos are stored on the server's own disk, so they are lost at each release unless the host keeps that folder. See [Deploying](../deploy.md).
- Photos cannot be put in a different order, although the server supports it.
- Deleting a photo leaves its file on the server.

## Not included

- A screensaver on the website

## Open questions

- Is the website used on shared devices, and should it have a screensaver too?
