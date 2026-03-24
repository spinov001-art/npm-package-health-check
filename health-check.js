#!/usr/bin/env node
/**
 * npm Package Health Check
 * Check any package's health: versions, downloads, bundle size, dependencies.
 *
 * Usage: node health-check.js <package-name>
 * Example: node health-check.js express
 *
 * No API key needed. No npm install needed.
 */

const https = require('https');

function fetch(url) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'User-Agent': 'npm-health-check/1.0' } }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); }
        catch { resolve(null); }
      });
    }).on('error', reject);
  });
}

async function healthCheck(name) {
  console.log(`\n=== Health Check: ${name} ===\n`);

  // 1. Registry metadata
  const meta = await fetch(`https://registry.npmjs.org/${name}`);
  if (!meta || meta.error) {
    console.log(`  ❌ Package not found: ${name}`);
    return;
  }

  const latest = meta['dist-tags']?.latest;
  const versions = Object.keys(meta.versions || {});
  const deps = meta.versions?.[latest]?.dependencies || {};
  const lastPublish = meta.time?.[latest];
  const daysSince = lastPublish
    ? Math.floor((Date.now() - new Date(lastPublish)) / 86400000)
    : null;

  console.log(`  Latest version:    ${latest}`);
  console.log(`  Total versions:    ${versions.length}`);
  console.log(`  License:           ${meta.license || 'Unknown'}`);

  // 2. Downloads
  try {
    const dl = await fetch(`https://api.npmjs.org/downloads/point/last-month/${name}`);
    if (dl?.downloads) {
      console.log(`  Downloads/month:   ${dl.downloads.toLocaleString()}`);
    }
  } catch { /* skip */ }

  // 3. Bundle size
  try {
    const size = await fetch(`https://bundlephobia.com/api/size?package=${name}@latest`);
    if (size?.gzip) {
      console.log(`  Bundle size:       ${(size.gzip / 1024).toFixed(1)} KB gzipped`);
    }
  } catch { /* skip */ }

  // 4. Dependencies
  const depCount = Object.keys(deps).length;
  console.log(`  Dependencies:      ${depCount}`);

  // 5. Last publish
  if (lastPublish) {
    console.log(`  Last published:    ${lastPublish.split('T')[0]} (${daysSince} days ago)`);
  }

  // Health indicators
  console.log('');
  if (daysSince !== null) {
    if (daysSince < 180) console.log('  ✅ Actively maintained');
    else if (daysSince < 365) console.log('  ⚠️  Not updated in 6+ months');
    else console.log('  ❌ Not updated in over a year');
  }

  if (depCount === 0) console.log('  ✅ Zero dependencies');
  else if (depCount <= 10) console.log('  ✅ Reasonable dependency count');
  else if (depCount <= 30) console.log(`  ⚠️  ${depCount} dependencies (moderate)`);
  else console.log(`  ❌ ${depCount} dependencies (heavy)`);

  console.log('\n  Source: npm Registry + Bundlephobia (free, no API key)\n');
}

const pkg = process.argv[2];
if (!pkg) {
  console.log('Usage: node health-check.js <package-name>');
  console.log('Example: node health-check.js express');
  process.exit(1);
}

healthCheck(pkg);
