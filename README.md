<p align="center">
  <img src="assets/logo.svg" width="120" />
</p>

<h1 align="center">⚡ Codecurrent</h1>

<p align="center">
  <strong>Browser-first architecture intelligence for GitHub repos and local folders</strong>
</p>

<p align="center">
  <a href="https://codecurrent.onrender.com/">
    <img src="https://img.shields.io/badge/🚀%20Launch%20App-black?style=for-the-badge&logo=render" alt="Launch App" />
  </a>
</p>

<p align="center">
  <a href="https://github.com/ayushap18/Codecurrent/stargazers">
    <img src="https://img.shields.io/github/stars/ayushap18/Codecurrent?style=flat-square&logo=github" alt="GitHub Stars" />
  </a>
  <a href="LICENSE">
    <img src="https://img.shields.io/badge/license-MIT-blue?style=flat-square" alt="MIT License" />
  </a>
  <a href="https://github.com/ayushap18/Codecurrent/actions/workflows/ci.yml">
    <img src="https://img.shields.io/github/actions/workflow/status/ayushap18/Codecurrent/ci.yml?label=CI&style=flat-square&logo=github-actions" alt="CI Status" />
  </a>
  <a href="https://github.com/ayushap18/Codecurrent/commits/main">
    <img src="https://img.shields.io/github/last-commit/ayushap18/Codecurrent?style=flat-square" alt="Last Commit" />
  </a>
  <img src="https://img.shields.io/badge/node-%3E%3D18-green?style=flat-square&logo=node.js" alt="Node Version" />
</p>

---

Codecurrent is a browser-first architecture intelligence tool for GitHub repositories and local folders.

It helps you understand large codebases quickly with dependency mapping, blast-radius analysis, code health metrics, and security-oriented signals. This repo also includes **Codecurrent Card**, a GitHub Action that renders an auto-updating SVG status card for your README.

## Visual showcase

![Codecurrent Interface - Architecture Visualization](assets/thumbnail.png)

**Codecurrent in action:** Visualize dependencies, analyze health metrics, detect cycles, and explore code ownership across your entire codebase—all in your browser.

## Highlights

| Feature | Description |
|---|---|
| 🔗 **Dependency graph** | Interactive graph with folder and layer visual modes |
| 💥 **Blast-radius analysis** | See coupling and change impact for safer refactors |
| 👤 **Code ownership** | Activity hotspots and per-file ownership signals |
| 🔍 **Pattern detection** | Spot patterns and anti-patterns across the codebase |
| 🔒 **Privacy-first** | Local folder analysis runs entirely in your browser |
| 📤 **Export** | Export to JSON, text, markdown, and SVG graph views |

## Repository map

| Path | Purpose |
|---|---|
| `index.html` | Main no-build web app (UI + analysis engine) |
| `card/` | GitHub Action to generate the Codecurrent status card |
| `tests/` | Core parser/analyzer regression tests and fixtures |
| `docs/` | Architecture and internals documentation |

## Prerequisites

- **Browser app** — any modern browser (Chrome, Firefox, Edge, Safari). No installation required.
- **Card GitHub Action** — Node.js ≥ 18 on the Actions runner (standard `ubuntu-latest` includes this).
- **Tests** — Node.js ≥ 18 on your local machine.

## Quick start

**macOS / Linux**

```bash
git clone https://github.com/ayushap18/Codecurrent.git
cd Codecurrent
open index.html
```

**Windows**

```cmd
git clone https://github.com/ayushap18/Codecurrent.git
cd Codecurrent
start index.html
```

> **Note:** Some browser APIs (e.g. the File System Access API used for local folder analysis) require a secure context. If features don't load from a `file://` URL, serve the directory with a local HTTP server:
> ```bash
> npx serve .
> # or: python3 -m http.server 8080
> ```
> Then open `http://localhost:8080` in your browser.

Then paste `owner/repo` or a full GitHub URL in the app.

## Local analysis flow

1. Click **Open Folder**.
2. Choose a local project.
3. Optionally add exclude patterns.
4. Run analysis and inspect graph + metrics.

All parsing runs locally in your browser session.

## Codecurrent Card (GitHub Action)

Use the Action from `card/` to publish an auto-updating SVG health card to your repository.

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

Then embed the card in your README:

```md
![Codecurrent Card](.github/Codecurrent-card.svg)
```

### Card style gallery

| Style | Preview |
|---|---|
| `compact` (default) | ![compact](card/examples/compact.svg) |
| `compact` + teal accent | ![compact-teal](card/examples/compact-teal.svg) |
| `compact` + pink accent | ![compact-pink](card/examples/compact-pink.svg) |
| `row` | ![row](card/examples/row.svg) |
| `minimal` | ![minimal](card/examples/minimal.svg) |
| `hero` | ![hero](card/examples/hero.svg) |
| `detailed` | ![detailed](card/examples/detailed.svg) |

### Action inputs reference

| Input | Default | Description |
|---|---|---|
| `output` | `.github/Codecurrent-card.svg` | Path to write the card SVG |
| `state` | `.github/Codecurrent-card.json` | JSON history file for sparklines and deltas |
| `theme` | `auto` | `dark` \| `light` \| `auto` (adapts via `prefers-color-scheme`) |
| `accent` | _(none)_ | Preset (`purple` \| `teal` \| `cyan` \| `green` \| `pink` \| `blue` \| `amber` \| `red`) or any CSS color |
| `style` | `compact` | `compact` \| `row` \| `minimal` \| `hero` \| `detailed` |
| `panels` | `grade,scale` | Panels shown when `style=detailed`: `grade`, `scale`, `languages`, `fragility`, `hidden-costs`, `patterns` |
| `show-grade` | `true` | Show the letter grade |
| `show-score` | `true` | Show the numeric health score |
| `receipts` | `false` | Post a thermal-receipt-style PR comment on merge |
| `sparkline-window` | `30` | Number of recent runs to keep for sparklines/deltas |
| `pin` | `true` | Show "Powered by Codecurrent" footer link |
| `commit-message` | `chore: update Codecurrent card [skip ci]` | Commit message for SVG/state file updates |
| `github-token` | `${{ github.token }}` | Token used to commit and post receipts |

## Testing

```bash
node --test tests/*.test.mjs tests/md-extractors.mjs tests/verify-brain-vault.mjs
```

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for the full development history.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for setup, PR expectations, and how to add card styles or extend the analyzer.

## License

MIT — see [LICENSE](LICENSE).
