# Codecurrent Architecture

This document explains the internal design of Codecurrent — specifically how the analysis engine is bundled, how the `CODECURRENT_ANALYZER_START/END` markers work, and how the card Action extracts and runs the engine at CI time.

---

## Overview

Codecurrent has two modes of operation:

| Mode | Entry point | Where it runs |
|---|---|---|
| **Browser app** | `index.html` | User's browser |
| **GitHub Action card** | `card/index.js` | GitHub Actions runner (Node.js) |

Both modes share the **same analysis engine**, which lives inside `index.html` between two special comment markers.

---

## The analyzer block (`CODECURRENT_ANALYZER_START / END`)

`index.html` contains a self-contained JavaScript analysis engine delimited by two HTML comments:

```html
<!-- CODECURRENT_ANALYZER_START -->
<script>
  // ... all analysis logic ...
</script>
<!-- CODECURRENT_ANALYZER_END -->
```

Everything between these markers is the single source of truth for:

- Parsing source files (JS, TS, Python, Go, Rust, …)
- Building a dependency graph
- Computing health metrics (coupling, fragility, hidden costs, …)
- Detecting patterns and anti-patterns
- Rendering the SVG dependency graph

### Why this design?

Keeping the engine inside `index.html` means:

- **Zero build step** — the browser app is a single file you open directly.
- **Single source of truth** — there is no separate npm package or build artifact to keep in sync.
- **No bundler needed** — the card Action extracts the block at runtime rather than importing a compiled module.

---

## How the card Action extracts the engine

`card/index.js` (the Action entry point) does the following at startup:

1. **Downloads `index.html`** from the published GitHub Pages deployment (or reads it from the local checkout).
2. **Extracts the analyzer block** by slicing the content between `CODECURRENT_ANALYZER_START` and `CODECURRENT_ANALYZER_END`.
3. **Evaluates the block in a Node.js `vm` context** so the engine's exported functions are available in the Action process.
4. **Runs the analysis** against the repository on disk using the engine functions.
5. **Renders an SVG card** using `card/render/` and writes it to the configured output path.
6. **Commits the SVG** (and optional JSON state file) back to the repository.

This approach means the card always uses the same analysis logic as the browser app, with no manual syncing.

---

## Card rendering (`card/render/`)

The `card/render/` directory contains SVG template functions for each card style:

| Style | Description |
|---|---|
| `compact` | Small single-row summary badge — the default |
| `row` | Horizontal pill layout |
| `minimal` | Text-only, no decorations |
| `hero` | Large feature card with accent background |
| `detailed` | Multi-panel card with configurable sections |

Each renderer receives the analysis output object and returns an SVG string. The `theme: auto` option injects `prefers-color-scheme` CSS into the SVG so a single file looks correct on both light and dark backgrounds.

---

## Adding a new card style

1. Create `card/render/<your-style>.js` exporting a function `render(data, options) => svgString`.
2. Register the style name in `card/index.js` (the style dispatch table).
3. Add the style name to the `style` input enum in `card/action.yml`.
4. Generate an example SVG and add it to `card/examples/<your-style>.svg`.
5. Update the **Card style gallery** table in `README.md`.

---

## Health metrics glossary

| Metric | What it measures |
|---|---|
| **Health score** | Composite 0–100 score aggregating all signals below |
| **Fragility** | Ratio of files with many inbound + outbound dependencies |
| **Coupling** | Average number of direct dependencies per file |
| **Hidden costs** | Files that are widely depended on but rarely changed (risky) |
| **Blast radius** | Estimated files affected if a given file changes |
| **Cycle count** | Number of circular dependency chains detected |

---

## Testing

```bash
node --test tests/*.test.mjs tests/md-extractors.mjs tests/verify-brain-vault.mjs
```

Tests cover the parser, analyzer functions, and the markdown extractor used to pull metrics out of generated cards.
