# Exclusive Features Branch Diff

This branch changes the first impression of Codecurrent from a compact app start screen into a production-style SaaS/devtool landing page.

## What is different

- Adds a sticky landing navbar with Product, How it works, Demo, GitHub, and an Analyze Repo CTA.
- Removes the Sign in link from the landing page.
- Reworks the landing page into a red/rose/orange theme instead of the previous blue/purple look.
- Aligns the landing background, cards, dashboard preview, inputs, footer, and muted text colors with the main app's reddish theme.
- Adds simple ACP-inspired motion: staged hero reveal, card reveal, floating dashboard preview, pulsing architecture nodes, and a subtle scan sweep.
- Redesigns the first-page brand mark into a clearer Codecurrent arc/network logo and tightens the hero input alignment.
- Adds a clear hero message: "Understand any open-source repo in minutes".
- Adds a prominent GitHub repository URL input in the hero.
- Adds Analyze GitHub Repo and View Demo Report CTAs.
- Adds a realistic static dashboard preview with repo health, architecture map, dependencies, contributor activity, AI summary, and risk signals.
- Adds How it works, feature cards, sample report cards, developer use cases, and a full footer.
- Adds empty, loading, and error state messaging before a repository report exists.
- Adds a visible auth selector in the hero, including a No Auth / continue public path for expired or invalid tokens.
- Keeps the existing analyzer functionality intact after a repo, folder, or ZIP is loaded.

## Branch

- Branch: `exclusive-features`
- Base: `main`
