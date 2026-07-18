#!/usr/bin/env node
import {
  fail,
  isHttpUrl,
  loadAllData,
  walkStrings,
} from './lib.mjs';

const errors = [];
const loaded = loadAllData();

const requiredTopKeys = {
  'projects.yml': 'projects',
  'releases.yml': 'releases',
  'certifications.yml': 'certifications',
  'articles.yml': 'articles',
  'speaking-topics.yml': 'speaking_topics',
  'evidence.yml': 'evidence',
  'public-links.yml': 'public_links',
};

for (const file of loaded) {
  const topKey = requiredTopKeys[file.fileName];
  if (!file.data || typeof file.data !== 'object') {
    errors.push(`${file.fileName}: invalid YAML root`);
    continue;
  }
  if (!Array.isArray(file.data[topKey])) {
    errors.push(`${file.fileName}: missing array key '${topKey}'`);
  }
}

const projects = loaded.find((f) => f.fileName === 'projects.yml')?.data?.projects || [];
const releases = loaded.find((f) => f.fileName === 'releases.yml')?.data?.releases || [];

for (const project of projects) {
  const prefix = `project:${project.id || '<missing-id>'}`;
  if (!project.id) errors.push(`${prefix}: id required`);
  if (!project.title) errors.push(`${prefix}: title required`);
  if (!['Released', 'Active', 'Case Study', 'Planned'].includes(project.status)) {
    errors.push(`${prefix}: invalid status '${project.status}'`);
  }
  if (project.visibility !== 'Public') {
    errors.push(`${prefix}: visibility must be Public for registry records`);
  }
  if (!['Passed', 'In Review', 'Not Started', 'Blocked'].includes(project.public_proof_gate)) {
    errors.push(`${prefix}: invalid public_proof_gate`);
  }
  if (!Array.isArray(project.approved_for) || project.approved_for.length === 0) {
    if (project.status !== 'Planned') {
      errors.push(`${prefix}: approved_for required unless Planned placeholder`);
    }
  }
  if (project.status === 'Released') {
    if (project.public_proof_gate !== 'Passed') {
      errors.push(`${prefix}: Released requires public_proof_gate Passed`);
    }
    if (!project.release_url || !isHttpUrl(project.release_url)) {
      errors.push(`${prefix}: Released requires public release_url`);
    }
    if (!project.repository_url || !isHttpUrl(project.repository_url)) {
      errors.push(`${prefix}: Released requires public repository_url`);
    }
  }
  if (project.status === 'Planned' && project.release_url) {
    errors.push(`${prefix}: Planned records must not have release_url`);
  }
  for (const url of project.evidence_urls || []) {
    if (url != null && !isHttpUrl(url)) {
      errors.push(`${prefix}: evidence URL not public HTTP(S): ${url}`);
    }
  }
  if (project.repository_url != null && !isHttpUrl(project.repository_url)) {
    errors.push(`${prefix}: repository_url must be HTTP(S) or null`);
  }
}

for (const release of releases) {
  const prefix = `release:${release.id || '<missing-id>'}`;
  if (!release.url || !isHttpUrl(release.url)) {
    errors.push(`${prefix}: public release url required`);
  }
  if (release.visibility !== 'Public') {
    errors.push(`${prefix}: visibility must be Public`);
  }
  const project = projects.find((p) => p.id === release.project_id);
  if (!project) {
    errors.push(`${prefix}: unknown project_id '${release.project_id}'`);
  }
}

for (const file of loaded) {
  walkStrings(file.data, (value, trail) => {
    if (value.includes('file://') || value.includes('C:\\') || value.includes('/Users/')) {
      errors.push(`${file.fileName}:${trail}: local path not allowed`);
    }
  });
}

if (errors.length === 0) {
  console.log('Registry schema validation passed.');
}
fail(errors);
