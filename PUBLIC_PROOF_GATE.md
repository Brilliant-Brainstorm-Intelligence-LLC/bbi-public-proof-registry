# Public Proof Gate — Registry

Fail closed when any condition is true:

- Source URL is private or inaccessible
- Claim has no evidence
- Forbidden term or local path appears
- Record is not `visibility: Public`
- Certification lacks verification evidence
- Project labeled Released without a public release URL
- Planned project presented as completed
- Scanner cannot confidently classify the content

## Required checks

```text
Registry schema validation
Claim/evidence validation
Privacy boundary scan
Public URL validation
```

## One-way publication rule

Automation may continuously propose, verify, and deploy public information; only explicitly approved public facts may cross the boundary.
