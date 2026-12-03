# Household and organization workspace release

## User flows

- `/today`: three household next steps and a short maintenance list.
- `/guided`: one-question-at-a-time household setup.
- `/inventory`: direct supply entry, quantity controls, rotation, locations, package estimates.
- `/shopping`: explainable ranking, budgeted whole packages, actual purchase quantity and undo.
- `/pathways`: guided programs become editable, saved private checklist goals.
- `/workspaces`: preference, organization creation, larger text, helper invitations/revocation.
- `/organization`: surveys → priorities → activities → communications → council briefs.
- `/organization/settings`: permissions, invitations, audit, private export, manual retention.

Legacy `/specialist`, `/newsletter`, and `/activity-builder` links redirect to the
corresponding organization workspace. Existing survey owners receive a private
organization called “My organization”; rename it in People & settings. Public
survey URLs and existing answers are preserved. Creating an organization is not a
representation of official authorization from any church or institution.

Communications support newsletter, email, text, announcement, handout and invitation
formats. Content can be based on saved activities and curated source resources,
edited, saved, copied and printed to PDF. No messages are sent automatically.
Activity scheduling is a planning record, not a calendar integration or reminder.

Shopping uses importance × shortage fraction, +2 for matching household needs,
+1 for matching hazards, +0.25 for regularly used food. Name/category rules are
explicit heuristics. Unknown package costs are excluded from budget estimates;
known costs allocate whole packages in priority order. No AI service is used.

## Deployment

1. Run `npm run build`, then `npm test` (Node 22.13+ with node:sqlite; verified on Node 24) and
   `npx tsc --noEmit -p tsconfig.app.json`.
2. Verify `survey_campaigns.organization_id` is absent before running the one-time
   additive `migrations/0006_workspaces.sql` against the existing D1 database.
   `schema.sql` is for a fresh database; do not use it as the migration.
3. Deploy `wrangler-auth.toml`, build the frontend, then deploy `dist` to the
   existing Cloudflare Pages project. The PWA cache version changes with bundle hashes.
4. Check existing public links, signed-in campaigns, household mode and the workspace selector.

## Verification and limits

Backend tests run against real SQLite SQL with an in-memory D1 adapter. No real
survey responses are modified by tests. Manual browser checks covered phone-width
household navigation, custom item entry, +/- quantity and metadata persistence,
and iPad-width shopping layout. After deployment, live signed-in checks verified
the household/organization switch, existing survey insights, suppressed council
brief counts, the activity editor at 320px and team/settings at 768px with no
horizontal overflow. The separate local organization browser fixture was blocked
by the browser connection and is not counted as verified end-to-end coverage.
Real-device Safari, screen-reader, print pagination,
Google popup behavior and offline upgrades need further validation. See
SECURITY_AND_PRIVACY.md for security boundaries and remaining formal review work.

For optional isolated organization UI QA, run `node tests/preview-fixture.mjs`,
then `VITE_API_URL=/api npm run dev`. Open `/tests/preview-fixture.html`. It seeds a
synthetic local session against the in-memory API. Never use that fixture with a
production API. Fixture HTML is not included in the production Vite bundle.

## November 7 inventory and launch-quality pass

- Supplies are always visible in compact grouped rows, with inline quantities and
  a details side panel (bottom sheet on phones). Counted supplies and untouched
  planner suggestions are separate. An explicitly counted zero remains in counted
  supplies via `inventoryMetadata.countedAt`. Legacy `lastReviewedAt` alone is not
  evidence of a stock count because older kit target recalculations also set it.
- Small status/category filters replace warning cards and collapsed categories.
  A date review is shown only for stock on hand; it is not a food-safety verdict.
- Household-only navigation hides the workspace dropdown. The account footer is
  a single clear account menu, with a separate signed-out save/sync prompt.
- `src/data/pageMetadata.mjs` is the route metadata allowlist. `npm run build`
  emits static HTML with per-route metadata, sitemap, noindex private shells,
  dynamic route rewrites, and a real `404.html`. When adding routes, update the
  catalog and tests. Do not add organization IDs, respondent names, tokens or
  private titles to metadata or the sitemap.
- Cloudflare rewrite targets must be extensionless; `.html` targets caused a
  canonicalization redirect that lost survey slugs in preview testing.
- Branded share image and favicon/home-screen PNGs are generated from local SVG
  sources. `scripts/render-brand-assets.mjs` takes a path to an installed sharp
  module; generated public assets are retained, so normal builds need no sharp.
- Added error-boundary recovery, accessible route loading status, and removed
  mismatched stock photography. No analytics, ads, or session replay was added.
- Verification: build, TypeScript, 13 tests; browser widths 320/390/768/1280,
  counted-zero persistence, suggestion counting, inline edits, details sheets,
  search/category filtering, and a homepage CTA visible at 320×740. Preview HTTP
  checks cover public/private metadata, survey/edit/results/helper rewrites,
  sitemap and image assets, and genuine 404s.
- Analytics status: live HTML contained no analytics beacon; the Pages project
  lookup succeeded but Cloudflare RUM site-list access returned HTTP 403 with
  the current Wrangler token. Do not claim Web Analytics is installed or that
  dashboard-side settings have been verified. An account administrator must
  authorize analytics access before configuration. Any later integration must
  exclude private routes and campaign/invitation URLs, avoid session replay,
  document what it collects, and update the privacy policy before release.
- No backend deployment or database migration is required for this pass.
