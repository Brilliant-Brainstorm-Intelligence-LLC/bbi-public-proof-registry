#!/usr/bin/env node
import {fail, isHttpUrl, loadYaml} from './lib.mjs';

const errors = [];
const projects = loadYaml('projects.yml').data.projects || [];
const certs = loadYaml('certifications.yml').data.certifications || [];
const articles = loadYaml('articles.yml').data.articles || [];

for (const project of projects) {
  const prefix = `project:${project.id}`;
  if (project.status === 'Released' && project.public_proof_gate !== 'Passed') {
    errors.push(`${prefix}: released without Passed gate`);
  }
  if (project.status === 'Planned' && /completed|production|deployed at scale/i.test(project.public_summary || '')) {
    errors.push(`${prefix}: Planned summary implies completion`);
  }
  for (const url of [...(project.evidence_urls || []), project.repository_url, project.release_url, project.demo_url]) {
    if (url == null) continue;
    if (!isHttpUrl(url)) {
      errors.push(`${prefix}: non-public evidence URL ${url}`);
    }
  }
}

for (const cert of certs) {
  if (!cert.evidence_urls?.length) {
    errors.push(`cert:${cert.id}: missing evidence_urls`);
  }
  if (/aws/i.test(cert.title) && /completed|certified/i.test(cert.status)) {
    errors.push(`cert:${cert.id}: unearned AWS certifications must not be listed completed`);
  }
}

for (const article of articles) {
  if (article.status === 'Published') {
    if (!article.url || !isHttpUrl(article.url)) {
      errors.push(`article:${article.id}: Published requires public url`);
    }
    if (!(article.approved_for || []).length) {
      errors.push(`article:${article.id}: Published requires approved_for`);
    }
  }
  if (article.status === 'Draft' && article.url) {
    errors.push(`article:${article.id}: Draft must not have public url`);
  }
}

if (errors.length === 0) {
  console.log('Claim/evidence validation passed.');
}
fail(errors);
