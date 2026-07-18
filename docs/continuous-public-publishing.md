# Continuous Public Publishing System v1

## Operating model

Separate **continuous deployment** from **continuous disclosure**.

Sites may update continuously after human merge. Nothing becomes public merely because it exists in a private system or on a local machine.

## Cadence

### Every public PR

Build, privacy scan, claim validation, URL validation, Public Proof Gate.

### Every approved merge

Deploy consumer sites (Pages), smoke test, attach evidence.

### Weekly

Registry drift check, broken links, released metadata freshness, dependency health, open metadata sync PR when needed.

### Monthly

Recruiter clarity, profile review, pin review, speaking-offer review, public-versus-private audit.

### Quarterly

Portfolio curation, SEO/traffic review, remove stale content, invite external technical review.

## Scheduling note

GitHub scheduled Actions are not absolute guarantees. Keep `workflow_dispatch` enabled. A separate Monday-morning human or operating-system reminder can close the gap — request “schedule it” when ready.
