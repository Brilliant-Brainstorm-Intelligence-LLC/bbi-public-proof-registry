# BBI Public Proof Registry

Approved public-facts registry for Brilliant Brainstorm Intelligence and Dr. Tatianna Gilliam’s public surfaces.

```text
Private work
→ candidate public summary
→ sanitization
→ evidence review
→ Public Proof Gate
→ this registry
→ profile/site update PR
→ CI
→ human merge
→ automatic deployment
→ live verification
```

There is **no reverse checkout or automated ingestion** from private operating systems.

## Surfaces served

| Channel | Native GitHub | Pages |
| --- | --- | --- |
| Personal | `Tmgilliam/Tmgilliam` | `Tmgilliam/tmgilliam.github.io` |
| Company | Organization `.github/profile/README.md` | Future BBI engineering site |

## Data

```text
data/
├── projects.yml
├── releases.yml
├── certifications.yml
├── articles.yml
├── speaking-topics.yml
├── evidence.yml
└── public-links.yml
```

Every record must be `visibility: Public` and carry `public_proof_gate`, `last_verified`, and `approved_for` where applicable.

## Safe for automatic publication

- Public repository metadata
- Published releases
- Public documentation links
- Approved project status / Released-versus-Planned labels
- Approved article metadata
- Public roadmap URL
- Last-verified dates

## Human approval required

- Bio and role positioning
- Architecture narratives
- Business-impact claims
- Speaking/advisory availability
- Résumé
- Certification narrative changes
- Screenshots and case studies
- Company commercial offers

## Never publish

Do not store or sync private source text, local paths, unpublished designs, customer details, internal prompts, private repositories, personal finances, legal or tax records, credentials, or unsupported metrics.

## Commands

```bash
npm ci
npm run validate
npm run gate
npm run generate
npm run sync:check
```

`npm run sync:pr` opens bounded metadata PRs against public README surfaces when drift is detected. It requires `gh` authentication and must never use a token with broad private-repository access beyond the public surfaces being updated.

## Related

- Reusable workflows: `Brilliant-Brainstorm-Intelligence-LLC/bbi-reusable-workflows`
- Public Proof Gate: [`PUBLIC_PROOF_GATE.md`](./PUBLIC_PROOF_GATE.md)
- Operating model: [`docs/continuous-public-publishing.md`](./docs/continuous-public-publishing.md)
