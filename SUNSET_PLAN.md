# ChemVault Extract transition plan

ChemVault Extract is retired. ChemVault Lab owns the laboratory application. Keep the old domain available for existing links.

## Product rules

- Do not add net-new product features to Extract.
- Continue security, reliability, export, and data-lifecycle maintenance.
- Direct new analysis workflows to `https://lab.chemvault.science`.
- Keep the frozen export/lifecycle implementation available only as a recovery path if an independently managed legacy data plane is discovered.
- Publish only the browser redirect surface from this repository; do not recreate the legacy API gateway or queues as part of normal Extract deployment.

## Exit gates

1. Publish a Lab migration guide and verify representative Extract exports can be imported or retained as read-only evidence.
2. Resolve or cancel active Extract subscriptions and transfer shared workspaces before individual account deletion.
3. Move Extract to read-only mode after active usage and paid subscriptions reach zero.
4. Decommission compute and storage only after export completion, deletion-job reconciliation, and the published retention window.
5. Confirm API/SDK traffic is below the approved retirement threshold and every public product entry point names Lab as the authority.

## Gate disposition (2026-07-12)

- Successor coverage is complete: Lab owns the former Extract product journeys and exposes owner-scoped compatibility routes.
- The public redirect is ready for the next Git-backed Pages deployment; the legacy API, queues, and workers are absent from the deployment workflow.
- The active Cloudflare account contains no Extract-named Pages project, D1 database, R2 bucket, or Queue. `api.chemvault.science` has no DNS record.
- The Extract GitHub repository contains no production database, Redis, object-storage, or Stripe secret/variable. Its local data-plane configuration points only to localhost and has no Stripe secret.
- Therefore there is no discovered production Extract dataset, active paid data plane, or managed compute/storage resource to migrate or delete. The lifecycle export/delete implementation remains frozen as a recovery path if a separately managed legacy environment is discovered later.
- The evidence and repeatable inventory commands are recorded in `documentation/data-retirement-evidence.md`; the Lab-side late-discovery procedure is recorded in `ChemVault-Lab/documentation/extract-migration.md`.

## Current cutover state

- The dedicated retirement Worker redirects browser GET and HEAD requests to the equivalent Lab path with a fixed HTTPS origin, deprecation and successor headers. It preserves known search filters and discards credentials, unknown parameters and legacy login return URLs.
- Public `/api`, `/v1` and their descendants return HTTP 410 with a successor link. Other methods also return 410, so forms, uploads and writes are never replayed against Lab. A successor link identifies where to start migration and does not promise support for every legacy operation.
- `/health` reports the retirement service and successor. `/robots.txt` disallows crawling. The old Next.js bundles, asset directories, service worker, manifest and sitemap return 410. The favicon points to Lab.
- ChemVault Lab owns new upload, analysis, records, review, batch, search, export, Files writeback, and event workflows.
- The Extract deployment workflow no longer deploys the legacy FastAPI gateway, webhook queue, or background workers.
- No historical production data plane was discovered in the verified Cloudflare/GitHub scope. Do not claim that an independently managed dataset was migrated; if one is discovered, apply the documented late-discovery procedure before deletion.

## Release checks

1. Verify the Lab schema, sign-in, deep links and authenticated compatibility routes before switching the old hostname.
2. Run `npm run build`, `npm run cf:build -w apps/web` and `npm run test:js-sdk`. The published files are `apps/web/.open-next/worker.js` and `apps/web/.open-next/assets/robots.txt`. The paths match the existing Wrangler configuration.
3. After deployment, check `/health`, a document link, a search with a project filter, and HTTP 410 for both API prefixes, a POST and an old asset. Check the actual public responses separately from the build results.

## SDK transition

The JavaScript and Python clients append `/v1` to an explicit base URL. Configure the Lab origin only after verifying that deployment. Supply a current Lab bearer session using the client's bearer option. Existing Extract API keys remain retired. The session grants its owner's access and must be kept private.

Default SDK uploads use local parsing. Explicit extraction can run longer than the old client timeout and returns a new `result_id`. Fetch that result for updated records. The SDK download endpoint returns metadata. Request the returned relative URL on the same Lab origin with a current session. Project downloads recheck approvals at download time.

## Historical data recovery

The frozen lifecycle endpoint under `/internal/lifecycle/{userSystemId}` supports export and deletion reconciliation only in a separately recovered legacy environment. The public Worker cannot reach this endpoint.

In such an environment, set `READ_ONLY_MODE=true` after the census and customer-communication gates are satisfied. Historical reads, data exports, billing webhooks, logout and lifecycle deletion remain available. Other writes return HTTP 410.

The protected `GET /internal/sunset/census` endpoint reports users, active paid subscriptions, documents, open batch jobs, and pending exports. Review it before enabling read-only mode and again before final shutdown.
