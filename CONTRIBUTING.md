# Contributing to Codecurrent

Thanks for contributing!

## Development setup

1. Fork the repository.
2. Clone your fork and create a feature branch.
3. Run the test suite before opening a PR.

```bash
node --test tests/*.test.mjs tests/md-extractors.mjs tests/verify-brain-vault.mjs
```

## Pull request expectations

- Keep changes focused and small.
- Add or update tests when behavior changes.
- Update README/docs for user-facing changes.
- Use clear commit messages.

## How the analyzer block works

The analysis engine lives entirely inside `index.html`, delimited by two HTML comments:

```html
<!-- CODECURRENT_ANALYZER_START -->
<script>
  // analysis engine
</script>
<!-- CODECURRENT_ANALYZER_END -->
```

This block is the single source of truth for all parsing and metric logic. The GitHub Action card (`card/index.js`) extracts this block at runtime and evaluates it in a Node.js `vm` context — so both the browser app and the Action always run the same code.

When you change analysis logic, change it **only** inside `index.html` between these markers. Do not duplicate logic in the card directory.

See [docs/architecture.md](docs/architecture.md) for a full explanation.

## How to add a new card style

1. Create `card/render/<your-style>.js` exporting `render(data, options) => svgString`.
2. Register the new style name in the style dispatch table in `card/index.js`.
3. Add the style name to the `style` input enum in `card/action.yml`.
4. Generate an example SVG and commit it to `card/examples/<your-style>.svg`.
5. Add a row to the **Card style gallery** table in `README.md`.
6. Add the style name to the `style` input description in `README.md`'s Action inputs table.

## Reporting bugs

Please include:

- Steps to reproduce
- Expected behavior
- Actual behavior
- Browser/OS details
- Logs or screenshots when possible
