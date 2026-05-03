<p align="center">
  <img src="assets/logo.svg" width="120" />
</p>

<h1 align="center">Codecurrent</h1>

<p align="center">
  ⚡ Real-time code collaboration platform
</p>

<p align="center">
  <a href="https://codecurrent.onrender.com/">
    <img src="https://img.shields.io/badge/🚀%20Launch%20App-black?style=for-the-badge&logo=render" />
  </a>
</p>

## Codecurrent

Codecurrent is a browser-first architecture intelligence tool for GitHub repositories and local folders.

It helps you understand large codebases quickly with dependency mapping, blast-radius analysis, code health metrics, and security-oriented signals. This repo also includes **Codecurrent Card**, a GitHub Action that renders an auto-updating SVG status card for your README.


## Visual showcase

![Codecurrent Interface - Architecture Visualization](assets/thumbnail.png)

**Codecurrent in action:** Visualize dependencies, analyze health metrics, detect cycles, and explore code ownership across your entire codebase—all in your browser.

## Highlights

- Interactive dependency graph with folder/layer visual modes
- Blast-radius and coupling visibility for safer refactors
- Code ownership and activity hotspots
- Pattern and anti-pattern detection
- Local folder analysis with privacy-first processing in browser
- Export support for JSON, text, markdown, and SVG graph views

## Repository map

| Path | Purpose |
|---|---|
| `index.html` | Main no-build web app (UI + analysis engine) |
| `card/` | GitHub Action to generate the Codecurrent status card |
| `tests/` | Core parser/analyzer regression tests and fixtures |

## Quick start

```bash
git clone https://github.com/ayushap18/Codecurrent.git
cd Codecurrent
open index.html
```

Then paste `owner/repo` or a full GitHub URL in the app.

## Visual showcase

> **Thumbnail showcase** coming soon...
> We're preparing a visual preview showing the main interface and card examples. Check back for an updated view of Codecurrent in action.

## Local analysis flow

1. Click **Open Folder**.
2. Choose a local project.
3. Optionally add exclude patterns.
4. Run analysis and inspect graph + metrics.

All parsing runs locally in your browser session.

## Codecurrent Card (GitHub Action)

Use the Action from `card/` to publish an auto-updating card to `.github/Codecurrent-card.svg`.

```yaml
name: Codecurrent Card
on:
  push:
    branches: [main]
  workflow_dispatch:

jobs:
  card:
    runs-on: ubuntu-latest
    permissions:
      contents: write
    steps:
      - uses: actions/checkout@v4
      - uses: ayushap18/Codecurrent/card@v1
```

## Development history (day 1 → today)

| Date | Milestone |
|---|---|
| 2025-11-01 | Bootstrapped the first working Codecurrent codebase |
| 2025-11-05 | Reworked onboarding docs and setup guidance |
| 2025-11-10 | Redesigned the top logo section for a cleaner brand identity |
| 2025-11-11 | Card header rendering tweak introduced a compact-view label bug |
| 2025-11-11 | Fixed compact card header repo label rendering |
| 2025-12-02 | Added security/tooling automation (CodeQL, CI tests, Dependabot) |
| 2026-01-14 | Added CONTRIBUTING, SECURITY policy, and issue templates |
| 2026-05-03 | Consolidated owner/repo references and cleaned release-facing docs |

## Testing

```bash
node --test tests/*.test.mjs tests/md-extractors.mjs tests/verify-brain-vault.mjs
```

## License

MIT
