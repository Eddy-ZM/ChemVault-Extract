# Critical Flows

| Flow | Actor/precondition | Sequence and side effects | Deny/failure behavior |
| --- | --- | --- | --- |
| Browser cutover | Any visitor | Worker redirects GET and HEAD product links to Lab with known filters | Ambiguous paths and old app assets return 410. The successor origin is fixed |
| Public legacy API retirement | Any API caller | Worker returns 410 for both API trees and all methods except GET and HEAD | No proxying or body replay. The caller must authenticate directly with Lab |
| Legacy SDK use | Lab session holder | Set an explicit Lab base URL after verifying the compatibility routes | Missing base URL fails at client construction. Old Extract keys are rejected |
| Legacy data export | Existing authenticated Extract user | Owner/workspace checks load records and generate export artifacts | Cross-tenant IDs are denied; missing backend means export is unavailable and must not be claimed complete |
| Lifecycle reconciliation | User Center service | Protected endpoint inventories, exports, or deletes legacy owner data idempotently | Missing/mismatched service credential fails closed |
| Read-only transition | Operator after census/communication gates | `READ_ONLY_MODE` rejects writes while reads, exports, logout, billing webhooks, and lifecycle remain | Write returns 410 with deprecation metadata; do not enable before export gates |
| Lab compatibility | Legacy client moved to Lab | Lab maps supported document/job/search/export contracts onto Lab records | Unsupported behavior is explicit; no fallback to the dead API origin |

Final shutdown requires zero active paid subscriptions/open jobs, reconciled exports/deletions, API/SDK traffic below the agreed threshold, and a published retention window.
