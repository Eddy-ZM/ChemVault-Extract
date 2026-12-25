# Verification Map

## Existing coverage

| Use case | Rule/negative case | Evidence | Status |
| --- | --- | --- | --- |
| Browser/API cutover | Product GET and HEAD routes go to Lab. API routes, writes and retired assets return 410. Health and robots remain available | `npm run test:retirement` and `npm run build` | CI required |
| SDK retirement | JavaScript/Python clients reject construction without an explicit self-hosted base URL | SDK unit tests | CI required |
| Token-bounded chunks | CJK, SMILES, formulas, and prose remain under the conservative budget; invalid budget fails | parser tests and `chunking.py` | API test suite |
| Lifecycle | Service-authenticated export/delete is owner-scoped and idempotent | `test_lifecycle.py` | API test suite |
| Legacy security/reliability | Auth, tenant scope, parsers, normalization, exports, billing and webhooks | existing API/web suites | CI required while code is retained |

## Proposed tests

| Test | Type | Expected behavior |
| --- | --- | --- |
| Deployed redirect smoke | Guarded live | `/`, `/dashboard`, and a document route redirect to Lab; `/api/projects` returns 410; `/health` remains local |
| Historical export/delete canary | Guarded live | Representative legacy owner reaches terminal export/delete state |
| API/SDK traffic census | Operational | Logs quantify remaining consumers before endpoint retirement |

## Gaps

- No local test can prove historical production data was migrated, exported, or deleted.
- The redirect deployment intentionally does not prove the frozen FastAPI/Redis/PostgreSQL stack is healthy.
- Local tests cover responses from the Worker module. Actual domain binding, traffic and retention require separate operational evidence.
