#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import {
  DATA_FILES,
  FORBIDDEN_PATTERNS,
  dataDir,
  fail,
  registryRoot,
} from './lib.mjs';

const errors = [];
const scanRoots = [dataDir, path.join(registryRoot, 'docs'), path.join(registryRoot, 'README.md')];

function scanText(label, text) {
  const governanceDoc =
    /never publish|must never|do not (?:clone|read|publish|expose)|exclusion|boundary|forbidden|not publish/i.test(
      text,
    );
  for (const pattern of FORBIDDEN_PATTERNS) {
    if (!pattern.test(text)) continue;
    // Governance docs may name excluded systems/identifiers to forbid them.
    if (
      governanceDoc &&
      /(bbios|nova|\bmls\b|myelin|onedrive|ssn|ein|tax)/i.test(pattern.source)
    ) {
      continue;
    }
    errors.push(`${label}: matched forbidden pattern ${pattern}`);
  }
}

function scanFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const stat = fs.statSync(filePath);
  if (stat.isDirectory()) {
    for (const entry of fs.readdirSync(filePath)) {
      scanFile(path.join(filePath, entry));
    }
    return;
  }
  if (!/\.(ya?ml|md|mjs|json|txt)$/i.test(filePath)) return;
  const text = fs.readFileSync(filePath, 'utf8');
  scanText(path.relative(registryRoot, filePath), text);
}

for (const root of scanRoots) {
  scanFile(root);
}

for (const name of DATA_FILES) {
  scanFile(path.join(dataDir, name));
}

if (errors.length === 0) {
  console.log('Privacy boundary scan passed.');
}
fail(errors);
