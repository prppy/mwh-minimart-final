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
| SCREENSAVER-6 | In the iOS and Android app, staff can delete photos | Built |

## Acceptance checks

- Given a tablet nobody has touched for five minutes, when the time passes, then the photos start.
- Given the screensaver is showing, when someone touches the screen, then the app returns.

## Missing or wrong

- On the website, the Delete button does nothing, so staff cannot remove a photo there. Seen on a test copy.
- On the website, staff get no message when an upload succeeds or fails.
- Photos are stored on the server's own disk, so they are lost at each release unless the host keeps that folder. See [Deploying](../deploy.md).
- Photos cannot be put in a different order, although the server supports it.
- Deleting a photo leaves its file on the server.

## Not included

- A screensaver on the website

## Open questions

- Is the website used on shared devices, and should it have a screensaver too?
