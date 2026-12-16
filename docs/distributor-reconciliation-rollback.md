# Distributor reconciliation rollback in an isolated AWS lab

In an isolated AWS lab, a reconciliation worker read two synthetic rows, failed during a controlled update, then read both rows again after the test alias returned to the original version. The code fingerprints matched and temporary resources were removed. The test used manual replay.
