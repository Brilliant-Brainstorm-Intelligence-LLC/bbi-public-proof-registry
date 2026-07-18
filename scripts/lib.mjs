import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import yaml from 'js-yaml';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const registryRoot = path.resolve(__dirname, '..');
export const dataDir = path.join(registryRoot, 'data');

export const DATA_FILES = [
  'projects.yml',
  'releases.yml',
  'certifications.yml',
  'articles.yml',
  'speaking-topics.yml',
  'evidence.yml',
  'public-links.yml',
];

export const FORBIDDEN_PATTERNS = [
  /\bbbbios\b/i,
  /\bnova\b/i,
  /\bmls\b/i,
  /\bmyelin\b/i,
  /onedrive/i,
  /c:\\users\\/i,
  /\/users\/teemm\//i,
  /private\s+prompt/i,
  /client\s+(name|data|record)/i,
  /employer-confidential/i,
  /\bssn\b|\bein\b|\btax\s*id(?:entifier)?s?\b/i,
  /password|api[_-]?key|secret[_-]?key/i,
  /@gmail\.com|@outlook\.com/i,
];

export function loadYaml(fileName) {
  const full = path.join(dataDir, fileName);
  const text = fs.readFileSync(full, 'utf8');
  return {fileName, full, text, data: yaml.load(text)};
}

export function loadAllData() {
  return DATA_FILES.map(loadYaml);
}

export function walkStrings(value, visit, trail = []) {
  if (typeof value === 'string') {
    visit(value, trail.join('.'));
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => walkStrings(item, visit, [...trail, String(index)]));
    return;
  }
  if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      walkStrings(child, visit, [...trail, key]);
    }
  }
}

export function isHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export function fail(errors) {
  if (errors.length === 0) {
    return;
  }
  for (const error of errors) {
    console.error(`ERROR: ${error}`);
  }
  process.exit(1);
}
