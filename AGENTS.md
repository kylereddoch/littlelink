# LittleLink profile

Static HTML/CSS/JavaScript site. No framework or package installation is needed.

- Preview: `python3 -m http.server 4318 --bind 127.0.0.1`
- Widget configuration: `python3 scripts/configure-widgets.py` (reads `LASTFM_API_KEY` and `OPENWEATHER_API_KEY`; missing values use static fallbacks). The generated `js/widget-config.js` is ignored.
- Syntax: `node --check js/widgets.js && node --check js/lastfm.mjs`
- Focused behavior checks: `node --test tests/lastfm.test.mjs`
- Inspect desktop and narrow mobile layouts, keyboard focus, and reduced motion after visual changes. Save review screenshots in ignored `output/playwright/`.
- Preserve social destinations unless the requested change specifically replaces or removes one.
- `main` deploys to GitHub Pages through `.github/workflows/ghpages-build.yml`. Prepare a local preview for review before publication.
- Browser widget identifiers are injected from repository Actions secrets during deployment. They remain visible to visitors in the built site; never use a private Last.fm shared secret.

See `docs/profile-refresh.md` for the Last.fm diagnosis and asset sources.
