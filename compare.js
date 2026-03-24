#!/usr/bin/env node
/**
 * Compare npm packages side by side.
 *
 * Usage: node compare.js express fastify koa hapi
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

async function getPackageInfo(name) {
  const [meta, dl] = await Promise.all([
    fetch(`https://registry.npmjs.org/${name}`),
    fetch(`https://api.npmjs.org/downloads/point/last-month/${name}`)
  ]);

  if (!meta || meta.error) return null;

  const latest = meta['dist-tags']?.latest;
  const deps = meta.versions?.[latest]?.dependencies || {};
  const lastPublish = meta.time?.[latest];
  const daysSince = lastPublish
    ? Math.floor((Date.now() - new Date(lastPublish)) / 86400000)
    : null;

  return {
    name,
    version: latest,
    downloads: dl?.downloads || 0,
    deps: Object.keys(deps).length,
    daysSince,
    license: meta.license || '?',
  };
}

async function compare(packages) {
  console.log(`\n${'='.repeat(75)}`);
  console.log('  NPM PACKAGE COMPARISON');
  console.log(`${'='.repeat(75)}\n`);

  const header = `  ${'Package'.padEnd(20)} | ${'Version'.padEnd(10)} | ${'DL/month'.padEnd(12)} | ${'Deps'.padEnd(5)} | ${'Updated'.padEnd(10)}`;
  console.log(header);
  console.log(`  ${'-'.repeat(20)}-+-${'-'.repeat(10)}-+-${'-'.repeat(12)}-+-${'-'.repeat(5)}-+-${'-'.repeat(10)}`);

  const results = await Promise.all(packages.map(getPackageInfo));

  for (const r of results) {
    if (!r) continue;
    const dl = r.downloads > 1000000
      ? `${(r.downloads / 1000000).toFixed(1)}M`
      : r.downloads > 1000
        ? `${(r.downloads / 1000).toFixed(0)}K`
        : `${r.downloads}`;
    const age = r.daysSince !== null ? `${r.daysSince}d ago` : '?';
    console.log(`  ${r.name.padEnd(20)} | ${r.version.padEnd(10)} | ${dl.padEnd(12)} | ${String(r.deps).padEnd(5)} | ${age}`);
  }

  console.log(`\n  Source: npm Registry (free, no API key)\n`);
}

const packages = process.argv.slice(2);
if (packages.length < 2) {
  console.log('Usage: node compare.js <pkg1> <pkg2> [pkg3] ...');
  console.log('Example: node compare.js express fastify koa');
  process.exit(1);
}

compare(packages);
