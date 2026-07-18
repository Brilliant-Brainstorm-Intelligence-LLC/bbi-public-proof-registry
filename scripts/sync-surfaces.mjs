#!/usr/bin/env node
/**
 * One-way metadata sync: registry → bounded AUTO sections in public README surfaces.
 * Never clones private systems. Creates PRs only when --create-pr and gh is available.
 */
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {registryRoot} from './lib.mjs';

const createPr = process.argv.includes('--create-pr');
const checkOnly = process.argv.includes('--check') || !createPr;

const surfaces = [
  {
    id: 'personal-profile',
    repo: 'Tmgilliam/Tmgilliam',
    file: 'README.md',
    generateArg: 'personal-profile',
  },
  {
    id: 'organization-profile',
    repo: 'Brilliant-Brainstorm-Intelligence-LLC/.github',
    file: 'profile/README.md',
    generateArg: 'organization-profile',
  },
];

const START = '<!-- BBI-PUBLIC-AUTO:START -->';
const END = '<!-- BBI-PUBLIC-AUTO:END -->';

function run(cmd, args, opts = {}) {
  return execFileSync(cmd, args, {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    ...opts,
  });
}

function generateBlock(surface) {
  return run(process.execPath, [
    path.join(registryRoot, 'scripts/generate-readme-block.mjs'),
    surface,
  ]);
}

function replaceAutoBlock(readme, block) {
  if (!readme.includes(START) || !readme.includes(END)) {
    throw new Error('README missing BBI-PUBLIC-AUTO markers');
  }
  const pattern = new RegExp(
    `${escapeRegExp(START)}[\\s\\S]*?${escapeRegExp(END)}`,
    'm',
  );
  const normalized = block.trimEnd();
  return readme.replace(pattern, normalized);
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function syncSurface(surface) {
  const block = generateBlock(surface.generateArg);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bbi-sync-'));
  const repoDir = path.join(tmp, 'repo');
  run('gh', ['repo', 'clone', surface.repo, repoDir, '--', '--depth', '1']);
  const readmePath = path.join(repoDir, surface.file);
  if (!fs.existsSync(readmePath)) {
    throw new Error(`Missing ${surface.file} in ${surface.repo}`);
  }
  const current = fs.readFileSync(readmePath, 'utf8');
  if (!current.includes(START)) {
    console.error(`${surface.repo}: AUTO markers not present — human must add markers first.`);
    return {surface, changed: false, skipped: true};
  }
  const next = replaceAutoBlock(current, block);
  if (next === current) {
    console.log(`${surface.repo}: no metadata changes`);
    return {surface, changed: false, skipped: false};
  }

  if (checkOnly) {
    console.log(`${surface.repo}: metadata drift detected (check mode)`);
    return {surface, changed: true, skipped: false};
  }

  const branch = `chore/public-proof-sync-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}`;
  run('git', ['-C', repoDir, 'checkout', '-b', branch]);
  fs.writeFileSync(readmePath, next, 'utf8');
  run('git', ['-C', repoDir, 'add', surface.file]);
  run(
    'git',
    [
      '-C',
      repoDir,
      '-c',
      'core.hooksPath=.git/no-hooks',
      'commit',
      '-m',
      'Sync approved public-proof registry metadata',
    ],
  );
  run('git', ['-C', repoDir, 'push', '-u', 'origin', branch]);
  const prUrl = run('gh', [
    'pr',
    'create',
    '--repo',
    surface.repo,
    '--base',
    'main',
    '--head',
    branch,
    '--title',
    'Sync approved public-proof registry metadata',
    '--body',
    [
      '## Purpose',
      'One-way sync from `bbi-public-proof-registry` into the bounded `BBI-PUBLIC-AUTO` section.',
      '',
      '## Safety',
      '- No private repository access',
      '- No narrative, bio, certification, or offer generation',
      '- Human merge required',
      '',
      '## Source',
      'Brilliant-Brainstorm-Intelligence-LLC/bbi-public-proof-registry',
    ].join('\n'),
  ]).trim();
  console.log(`${surface.repo}: PR ${prUrl}`);
  return {surface, changed: true, skipped: false, prUrl};
}

const results = [];
for (const surface of surfaces) {
  results.push(syncSurface(surface));
}

if (checkOnly && results.some((result) => result.changed)) {
  console.error('Public surface metadata drift detected. Run sync:pr after Public Proof Gate.');
  process.exit(2);
}

console.log('Surface sync complete.');
