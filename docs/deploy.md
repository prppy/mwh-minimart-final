# Deploying

The website and server run as one container on [Railway](https://railway.com). Railway deploys every merge to `main` by itself, once the checks in GitHub pass.

## Set up Railway

Do this once. The files it needs must already be on `main`.

1. Sign in to Railway with an account the team shares, and choose the Hobby plan.
2. Choose **New Project**, then **Deploy from GitHub repo**, and pick `prppy/mwh-minimart-final`. Someone with admin access to the repository has to allow Railway to read it.
3. In the service's **Variables**, add the settings below. The first deployment fails until they are there.
4. Add a **volume** to the service, with the mount path `/app/server/uploads`. Without it, uploaded screensaver photos are lost at each release.
5. In **Settings**, check that the branch is `main`, and turn on **Wait for CI**.
6. In **Settings**, under **Networking**, choose **Generate Domain**. This is the site's address.
7. Deploy, then sign in as a resident and as an officer to check it.

Button names in Railway may differ slightly from these.

| Variable | Value |
| --- | --- |
| `DATABASE_URL` | The same as the current server |
| `PEPPERED_SECRET` | The same as the current server. If it differs, no password works |
| `ACCESS_TOKEN_SECRET` | A long random text. `openssl rand -hex 32` makes one |
| `REFRESH_TOKEN_SECRET` | A different long random text |
| `ACCESS_TOKEN_EXPIRES_IN` | `15m` |
| `REFRESH_TOKEN_EXPIRES_IN` | `7d` |

Never put these values in the repository, which is public. Railway sets `PORT` itself.

## Go back to an earlier version

In Railway, open the service's **Deployments**, find the last good one, and choose **Rollback** or **Redeploy** from its menu. Then fix or revert the change on `main`, or the next merge brings it back.

## Database scripts

Files in `server/migrations/` do not run by themselves. Run them in the Supabase SQL editor when a change plan says so.

## Try the container on your own computer

With Docker installed, from the project folder:

```bash
docker build -t minimart .
docker run --rm -p 3000:3000 --env-file server/.env minimart
```

Then open http://localhost:3000. It uses the database in `server/.env`. Docker reads quotes in that file as part of the value, so remove any.
