# Change plan: add a CI/CD pipeline

- **Size:** large. It changes how every release reaches the live site.
- **Status:** the code is ready. Railway is not set up yet

## Why

- Nothing tests or builds the code before it is merged.
- The live site at `mwh-minimart.vercel.app` is believed to be built from a fork. Copying `main` to that fork has failed since 18 July 2026 because its access token is rejected, so newer changes have not reached it.
- One person has to deploy the server by hand.

## What the host must offer

| Need | Why |
| --- | --- |
| The server runs all the time | It expires uncollected orders every 5 minutes and archives residents every hour. Those timers live inside the server |
| Files are kept after a release | Screensaver photos are saved on the server's disk |
| It can move to the home's network later | The website will be reachable only from inside the home |

Vercel suits the website, because that is only files. It does not suit the server: functions run only when called, saved files are not kept, and [the free plan runs scheduled jobs once a day at most](https://vercel.com/docs/cron-jobs/usage-and-pricing).

| Host | Runs all the time | Keeps files | Cost |
| --- | --- | --- | --- |
| [Railway](https://docs.railway.com/pricing/plans) | Yes | Yes, on a volume | From 5 US dollars a month |
| [Render](https://render.com/docs/free) | Paid plans only. The free one sleeps after 15 minutes | Paid plans only | A paid plan is needed |
| A server at the home | Yes | Yes | No hosting fee, but someone has to maintain it |

## Approach

1. **Check every pull request.** GitHub runs the access tests against a throwaway database, builds the container, and starts it. A failed check shows on the pull request.
2. **Package the website and server together.** One container holds both, and the server also serves the website. They can then never be on different versions, and the same container runs on Railway now and on the home's server later.
3. **Deploy `main` automatically.** The host watches this repository and deploys after the checks pass. No fork, access token or personal deployment is needed.

```mermaid
flowchart LR
    A[Pull request] --> B{Tests and build pass?}
    B -- No --> A
    B -- Yes --> C[Reviewer merges to main]
    C --> D{Checks pass on main?}
    D -- No --> F[Live site stays as it is]
    D -- Yes --> E[Host builds the container and deploys it]
    E --> G{Server answers?}
    G -- No --> F
    G -- Yes --> H[New version is live]
```

## Tasks

- [x] Write the workflow that tests and builds (`.github/workflows/ci.yml`)
- [x] Choose the host: Railway
- [x] Let the server serve the website, and add the container file
- [x] Delete `sync-fork.yml`. It fails on every merge, and [Railway skips a deployment if any workflow fails](https://docs.railway.com/deployments/github-autodeploys)
- [ ] See the checks pass on GitHub, then require them before merging to `main`
- [ ] Set up Railway, following [Deploying](../deploy.md)
- [ ] Check that a merge deploys by itself
- [ ] Retire the Vercel site and the old server, and delete `client/vercel.json`

## Release steps

1. Set up Railway while the old site still runs. The data is fake, so both can use the same database for a short time.
2. Check signing in, one order, and one photo upload. Release again and check that the photo is still there.
3. Copy over any screensaver photos that staff added on the old server. The ones in the repository are copied for you.
4. Give everyone the new address, then stop the old server and site. Do not leave two servers running, because both run the timed jobs.

Database scripts in `server/migrations/` are still run by hand, before or after a release as each change plan says.

## Risks

| Risk | What we do about it |
| --- | --- |
| The home shares one internet address, so its sign-in limit of 20 tries in 15 minutes is shared too | Watch for "Too many login attempts" once it is in use. Residents sign in often because of the five-minute rule |
| A bad change goes live by itself | Checks must pass first. The host can go back to the previous version |
| The new site is reachable by anyone until it moves to the home's network | Keep only fake data in the database until then |
| GitHub cannot reach a server inside the home's network | That server fetches new versions itself. Do not connect a GitHub runner on the home's network to this repository while it is public, because outsiders could run code on it |
| Only one person can open the hosting account | Use an account the team shares, and record who has access |

**To undo:** redeploy the previous version from the host's dashboard.

## Decisions

| Question | Decision |
| --- | --- |
| Where should it run for now? | Railway |
| Whose account and payment card? | Open. A shared account is better than one person's |
