#!/usr/bin/env node
/**
 * Generates bounded BBI-PUBLIC-AUTO markdown from approved registry facts.
 * Safe for personal-profile and organization-profile surfaces.
 * Does not invent narrative, impact metrics, or offers.
 */
import fs from 'node:fs';
import path from 'node:path';
import {loadYaml, registryRoot} from './lib.mjs';

function formatDay(value) {
  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }
  return String(value);
}

const surface = process.argv[2] || 'personal-profile';
const projects = (loadYaml('projects.yml').data.projects || []).filter(
  (project) =>
    project.visibility === 'Public' &&
    (project.approved_for || []).includes(surface) &&
    project.public_proof_gate !== 'Blocked',
);
const releases = (loadYaml('releases.yml').data.releases || []).filter(
  (release) =>
    release.visibility === 'Public' &&
    (release.approved_for || []).includes(surface),
);
const links = (loadYaml('public-links.yml').data.public_links || []).filter(
  (link) => (link.approved_for || []).includes(surface),
);

const lines = [];
lines.push('<!-- BBI-PUBLIC-AUTO:START -->');
lines.push('<!-- Generated from Brilliant-Brainstorm-Intelligence-LLC/bbi-public-proof-registry. Do not edit by hand. -->');
lines.push('');
lines.push('### Approved public projects');
lines.push('');

for (const project of projects) {
  const statusLabel =
    project.status === 'Planned'
      ? 'Planned'
      : project.status === 'Released'
        ? 'Released'
        : `${project.status} / ${project.public_proof_gate}`;
  lines.push(`- **${project.title}** — ${statusLabel}`);
  lines.push(`  - ${project.public_summary}`);
  if (project.repository_url) {
    lines.push(`  - Repository: ${project.repository_url}`);
  }
  if (project.release_url) {
    lines.push(`  - Release: ${project.release_url}`);
  }
  if (project.demo_url) {
    lines.push(`  - Live: ${project.demo_url}`);
  }
  lines.push(`  - Last verified: ${formatDay(project.last_verified)}`);
  lines.push('');
}

if (releases.length) {
  lines.push('### Approved public releases');
  lines.push('');
  for (const release of releases) {
    lines.push(
      `- [${release.tag} — ${release.title}](${release.url}) (${formatDay(release.published_at)})`,
    );
  }
  lines.push('');
}

if (links.length) {
  lines.push('### Approved public links');
  lines.push('');
  for (const link of links) {
    lines.push(`- [${link.label}](${link.url})`);
  }
  lines.push('');
}

lines.push('<!-- BBI-PUBLIC-AUTO:END -->');
lines.push('');

const outDir = path.join(registryRoot, 'generated');
fs.mkdirSync(outDir, {recursive: true});
const outPath = path.join(outDir, `${surface}.md`);
fs.writeFileSync(outPath, lines.join('\n'), 'utf8');
process.stdout.write(lines.join('\n'));
console.error(`Wrote ${outPath}`);
