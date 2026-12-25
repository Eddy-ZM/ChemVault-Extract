# ChemVault Extract

ChemVault Extract is retired. Its public Worker handles old links. The archived application and backend remain available for historical exports, billing reconciliation, and account-lifecycle recovery.

Use [ChemVault Lab](https://lab.chemvault.science) for laboratory work.

Lab handles document and instrument-file uploads, extraction, records, review, batch processing, exports and Files integration.

The Worker at `app.chemvault.science` redirects browser GET and HEAD requests to Lab. It returns HTTP 410 for `/api`, `/v1`, their descendants, and methods other than GET or HEAD. Read the successor link and start a new authenticated request in Lab. Old cookies and API keys do not grant access.

The archived JavaScript and Python clients require an explicit base URL. After the Lab compatibility routes are deployed, use `https://lab.chemvault.science` as the base for supported calls. Both clients append `/v1` and need a valid Lab bearer session. See [the transition plan](SUNSET_PLAN.md) for limitations.

`npm run build` runs retirement tests and creates the deployment files. `npm start` previews the redirect service on port 3000. The public build contains only the retirement Worker and a robots file. The root deployment script targets only this Worker.

Historical Extract data is not assumed to be migrated merely because compatible Lab routes exist. Legacy infrastructure may be removed only after the census, export/deletion reconciliation, subscription closure, retention, traffic, and customer-communication gates in [SUNSET_PLAN.md](SUNSET_PLAN.md) are complete.

No net-new product features should be added here. See [documentation/architecture.md](documentation/architecture.md) for the maintained trust boundaries and verification map.
