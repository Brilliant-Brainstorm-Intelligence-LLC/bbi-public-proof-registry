# Manufacturing operations | Four AWS lab results

**Verified December 15, 2026 (Pacific) · Version 1.0**

These exercises used fictional records in isolated tests. They demonstrate how a receiving clerk, planner or shipping lead can check a specific decision. Production performance and customer outcomes were outside the scope of the tests.

## Receiving | What arrived?

A receiving clerk needs to confirm a delivery before investigating a stock discrepancy. An in-process FastAPI route read a synthetic receipt from a temporary Amazon DynamoDB table. It returned HTTP 200 and the expected quantity of 10 kits. The test confirmed table removal. It covered the backend lookup only.

## Supply planning | Why are four units missing?

Two runs of a Python model in AWS CloudShell produced identical results across six independent scenarios.

| Scenario | Requested | Filled | Short |
| --- | ---: | ---: | ---: |
| Normal operations | 10 | 10 | 0 |
| Quality hold | 10 | 6 | 4 |
| On-time receipt | 14 | 14 | 0 |
| Late supplier | 14 | 10 | 4 |
| Demand spike | 16 | 10 | 6 |
| Stockout | 10 | 0 | 10 |

The same four-unit shortage calls for different action. For a hold, check release status with Quality. For a late delivery, confirm the supplier’s arrival date.

## Shipping | Who can release a held order?

Amazon Bedrock indexed two procedure versions. The application retrieved the current rule and recommended routing the order to Quality for approval. The order stayed on hold and its fingerprint remained unchanged.

Across five access and evidence checks, only the authorized request generated a model response. The application stopped a denied user, an order mismatch, a missing policy and a signed-out request before generation. A human retained release authority.

## Distributor reconciliation | What happens if someone saves twice?

A signed-in Vercel preview used OpenID Connect (OIDC) to obtain temporary AWS credentials for a narrowly scoped role. The app used a stable object key and a conditional write to Amazon S3. The first save created a report. The repeat save recognized the existing report.

A new session reopened one report. Direct S3 inspection confirmed the original file fingerprint and three source rows. Two rows totaled 10 individual units and the third contained 3 cases. The report kept those measures separate because adding them requires a pack size.

The browser upload returned HTTP 400. The successful test used the built-in fictional shipment. General file upload and simultaneous submissions remain unverified. Cleanup confirmed removal of the temporary role, policy, identity provider and test object.

Related exercise: [Recovering the reconciliation worker after a controlled update](./distributor-reconciliation-rollback.md).
