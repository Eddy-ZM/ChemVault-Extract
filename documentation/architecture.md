# Architecture

## Product state

ChemVault Lab owns laboratory extraction, review, search, batch, and export journeys. The Worker at `app.chemvault.science` uses `apps/web/retirement/worker.mjs` as its only application module. Its build copies that module into the existing Wrangler entrypoint and emits only a robots file under the assets binding. The Worker needs no origin fetch, session, database, queue or billing integration.

The legacy FastAPI/PostgreSQL/Redis/R2 implementation remains source evidence for export, lifecycle, and compatibility work; its backend and queue workers are no longer deployed by the public frontend workflow.

## Trust boundaries

- Browser product traffic terminates at the fixed Lab successor URL; request parameters cannot choose another redirect host.
- The Worker never loads Next.js handlers. Public legacy API paths and unsafe methods return HTTP 410. A separate Next.js middleware delegates to the same Worker if an archived checkout is started manually.
- Legacy API code derives user/workspace scope server-side and keeps lifecycle operations behind a service credential.
- Provider, Stripe, database, object-store, email, webhook, and queue secrets remain server-side.
- Lab compatibility APIs operate on Lab-owned records and are not evidence that historical Extract records were migrated.

## Known risks/assumptions

- Historical customer data requires an explicit census, export, retention, and deletion decision before infrastructure removal.
- API/SDK consumers do not follow browser redirects; compatibility retirement requires traffic evidence and communication.
- Environment variables cannot re-enable the legacy product or change the successor origin. Recovery of an independent data plane requires a separate operational review.

There is no scheduled job owned here. Legacy AI, webhooks, lifecycle, and queue behavior is documented in `automation.md`.

## Related documents

- [Flows](flows.md)
- [Permissions](permissions.md)
- [Variables](variables.md)
- [Tests](tests.md)
- [Automation](automation.md)
- [Sunset plan](../SUNSET_PLAN.md)
