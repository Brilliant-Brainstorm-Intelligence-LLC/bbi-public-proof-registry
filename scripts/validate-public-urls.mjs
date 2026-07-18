#!/usr/bin/env node
import {fail, isHttpUrl, loadAllData, walkStrings} from './lib.mjs';

const errors = [];
const urls = new Set();

for (const file of loadAllData()) {
  walkStrings(file.data, (value, trail) => {
    if (!/^https?:\/\//i.test(value)) return;
    if (!isHttpUrl(value)) {
      errors.push(`${file.fileName}:${trail}: invalid URL ${value}`);
      return;
    }
    urls.add(value);
  });
}

const skipHosts = new Set(['www.linkedin.com', 'linkedin.com']);

for (const url of urls) {
  const host = new URL(url).host;
  if (skipHosts.has(host)) {
    console.log(`SKIP (bot-protected): ${url}`);
    continue;
  }
  try {
    const response = await fetch(url, {
      method: 'GET',
      redirect: 'follow',
      headers: {'user-agent': 'bbi-public-proof-registry-url-check/1.0'},
    });
    if (response.status >= 400) {
      errors.push(`URL inaccessible (${response.status}): ${url}`);
    } else {
      console.log(`OK ${response.status} ${url}`);
    }
  } catch (error) {
    errors.push(`URL fetch failed: ${url} (${error.message})`);
  }
}

if (errors.length === 0) {
  console.log(`Public URL validation passed (${urls.size} URLs).`);
}
fail(errors);
