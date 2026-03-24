# npm Package Health Check 🔍

> Check any npm package's health before installing: downloads, bundle size, security advisories, and dependency tree. Uses free APIs only.

[![JavaScript](https://img.shields.io/badge/JavaScript-ES2020+-yellow.svg)](https://nodejs.org)
[![No API Key](https://img.shields.io/badge/API%20Key-Not%20Required-green.svg)]()
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

## Why?

Before adding a dependency to your project, you should know:
- Is it actively maintained?
- How big will it make your bundle?
- Does it have known vulnerabilities?
- How many transitive dependencies does it pull in?

This tool answers all of that in one command.

## Quick Start

```bash
node health-check.js express
node health-check.js lodash
node compare.js express fastify koa hapi
```

## Example Output

```
=== Health Check: express ===

  Latest version:    4.21.2
  Total versions:    278
  License:           MIT
  Downloads/month:   35,234,567
  Bundle size:       25.2 KB gzipped
  Dependencies:      31
  Last published:    2024-10-08 (168 days ago)

  ✅ Actively maintained
  ✅ Reasonable bundle size
  ⚠️  31 dependencies (moderate risk)
```

## APIs Used (All Free, No Auth)

| API | What it provides | URL |
|-----|-----------------|-----|
| npm Registry | Package metadata, versions, deps | `registry.npmjs.org/{pkg}` |
| npm Downloads | Download counts per day/week/month | `api.npmjs.org/downloads/` |
| Bundlephobia | Bundle size analysis | `bundlephobia.com/api/size` |
| GitHub Advisories | Security vulnerabilities | `api.github.com/advisories` |

## Tools

| Script | Description |
|--------|------------|
| `health-check.js` | Full health report for one package |
| `compare.js` | Side-by-side comparison of alternatives |
| `trend.js` | Download trend over time |
| `advisories.js` | Recent npm security advisories |

## Tutorial

📖 **Full tutorial:** [npm Has a Free Security Advisory API — Find Vulnerable Packages](https://dev.to/0012303)

## Related

- [awesome-web-scraping-2026](https://github.com/spinov001-art/awesome-web-scraping-2026) — 77+ data collection tools
- [free-apis-list](https://github.com/spinov001-art/free-apis-list) — 200+ free APIs
- [openalex-research-tools](https://github.com/spinov001-art/openalex-research-tools) — Search 250M+ research papers
- [free-security-apis-toolkit](https://github.com/spinov001-art/free-security-apis-toolkit) — 5 security APIs in one toolkit
- [python-supply-chain-scanner](https://github.com/spinov001-art/python-supply-chain-scanner) — Scan Python deps for risks

## License

MIT
