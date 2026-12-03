# RelianceHQ

RelianceHQ is a private household self-reliance companion. It combines emergency
supplies, food and water storage, recurring readiness tasks, a family emergency
plan, eight self-reliance pathways, private action goals, official course
discovery, and a specialist-maintained local public resource directory.

The redesigned product is organized into three connected experiences:

- **My Household** — calculations, inventories, rotation, shopping, emergency
  planning, private goals, reports, and monthly actions.
- **Learn & Prepare** — guided starting points and a sourced resource library.
- **Community Toolkit** — a newsletter studio, activity builder, curated
  resource scout, local directory, and printable ward-pilot brief.

Organization workspaces provide team invitations, shared activities and communication
drafts, surveys and follow-up, and privacy-conscious reports. Household helpers use
separate revocable invitations. Nothing is automatically emailed or submitted to
Church systems. Membership-directory integration is not enabled. The repository
also includes a fictional ward-pilot demonstration. See `docs/WORKSPACE_RELEASE.md`
for the current access model, deployment notes, and known limitations.

## Restore on a replacement computer

Source repository: https://github.com/gotime4/prepared-and-confident-kit
(Ryan's personal account, not VegaEvents). This repository is public: never commit
credentials, household records, survey responses, or database exports.

```sh
git clone https://github.com/gotime4/prepared-and-confident-kit.git
cd prepared-and-confident-kit
npm ci
cp .env.example .env.local
```

Use Node.js 24 LTS for the verified test environment. Set the public Google OAuth
client ID in `.env.local` (also recorded in `wrangler-auth.toml`). For an isolated
local API use `VITE_API_URL=/api`; for the existing deployed API use
`VITE_API_URL=https://auth-worker.petersenrj.workers.dev/api`. Local origins must be
authorized in Google Cloud and the API's allowed origins. Never put private API
keys or passwords in `VITE_` variables: those are included in browser builds.

```sh
npm run build
npm test
npx tsc --noEmit -p tsconfig.app.json
npm run dev
```

To manage the existing deployment, sign in to the correct Cloudflare account with
`npx wrangler login`. The existing Pages project is `prepared-and-confident-kit`,
the API Worker is `auth-worker`, and production D1 is `auth-database`; their
configuration and schema/migrations are in this repository. Credentials stay in
your Cloudflare/Google accounts or password manager, not GitHub. Do not recreate
or overwrite the existing database or rerun already-applied migrations as part
of restoring this checkout.

**What this backup does not include:** live account data and survey responses are
in Cloudflare D1, not GitHub. Guest-only progress and unsynced changes are stored in
the original browser and need a separate export or device backup. Database recovery
and credential recovery are separate from restoring source code. Ignored local
environment files and installed dependencies are intentionally not uploaded.

## Local development

Requirements:

- Node.js 24 LTS (the test suite uses `node:sqlite`)
- A Cloudflare account with Workers and D1
- A Google Cloud OAuth 2.0 Web application client

Install and run the web app:

```sh
npm install
cp .env.example .env.local
npm run dev
```

Run the API worker in a separate terminal:

```sh
npx wrangler dev --config wrangler-auth.toml
```

The Vite development server proxies `/api` to the local worker.

## Configure Google sign-in

1. In Google Cloud Console, configure the OAuth consent screen.
2. Create an OAuth 2.0 Client ID with application type **Web application**.
3. Add these authorized JavaScript origins:
   - `http://localhost:8080`
   - `https://reliancehq.com`
   - Any Cloudflare Pages preview or production origin you intend to use
4. Put the client ID in `.env.local` as `VITE_GOOGLE_CLIENT_ID`.
5. Put the same client ID in the Worker configuration as `GOOGLE_CLIENT_ID`.

The browser receives a Google ID token. The Worker verifies its signature,
issuer, audience, expiration, and verified-email claim before creating a local
session. RelianceHQ never receives the user’s Google password.

Google setup reference:
https://developers.google.com/identity/gsi/web/guides/get-google-api-clientid

## Database setup and migration

For a new D1 database:

```sh
npx wrangler d1 execute auth-database --file=schema.sql
```

For an existing database created by the earlier password-based version:

```sh
npx wrangler d1 execute auth-database --file=migrations/0002_google_auth.sql
```

The migration retains existing accounts and data. When a user signs in with a
verified Google account that has the same email, the account is linked to that
Google identity. The old password login routes are no longer available.

## Production configuration

Set production Worker values through Wrangler secrets/variables or the
Cloudflare dashboard:

- `GOOGLE_CLIENT_ID`
- `ALLOWED_ORIGINS` — optional comma-separated additional origins

Set these Vite build variables for the web deployment:

- `VITE_GOOGLE_CLIENT_ID`
- `VITE_API_URL`

## Validation

```sh
npm run build
npm test
npx tsc --noEmit -p tsconfig.app.json
```

The production build emits a service worker and web app manifest so previously
loaded app pages and the emergency plan remain available offline.

## Privacy and ward use

RelianceHQ is an independent preparedness tool and is not an official
application of The Church of Jesus Christ of Latter-day Saints. Household
inventories and emergency-plan details are private to the household account.
Do not import ward directories, membership records, confidential notes, or
member temporal-needs information into the application.

Before any real administrative pilot, review:

- [`docs/WARD_PILOT.md`](docs/WARD_PILOT.md)
- [`docs/SECURITY_AND_PRIVACY.md`](docs/SECURITY_AND_PRIVACY.md)
- [`docs/ACCESSIBILITY_AND_LOCALIZATION.md`](docs/ACCESSIBILITY_AND_LOCALIZATION.md)
