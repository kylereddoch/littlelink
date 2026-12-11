# Profile refresh — December 11, 2026

The design uses a 960px charcoal panel with lavender accents, four project cards, compact branded social links, and a small LittleLink credit outside the panel. On mobile, projects become compact rows and links use a single column.

## Content and assets

- The title under Kyle's name starts with **Solo Founder**, followed by Developer and Cyber & IT.
- The current X photo was retrieved from the profile's `og:image` metadata at https://x.com/thecyberseckyle on December 11, 2026. Source: https://pbs.twimg.com/profile_images/2106141649055150081/PTigrvZw_400x400.jpg. A local copy lives at `images/kyle-reddoch.jpg`, including the favicon and sharing image references.
- Trayage, StylePort, BudgetDenied, and Drift were verified against the live https://relaybyte.dev/ catalog. Their official icons and the RelayByte mark were copied from the local RelayByte repository.
- BudgetDenied's tagline, “Underfunded. Well equipped.”, stands out in bold yellow. Its description reads “Free IT tools for IT techs and MSPs.”, with no tool count to maintain.
- RelayByte was added to Follow me. X precedes and sits above Mastodon. The Now page was removed. All other original social and support destinations were retained.
- Production Tinylytics is retained and excluded from localhost previews.

## Last.fm diagnosis

The existing `user.getrecenttracks` request returned HTTP **403**, with JSON **error 33**: “Pro Required - The owner of this API key must have an active Pro subscription to call this method”. CORS allowed the request (`Access-Control-Allow-Origin: *`). This is an account/API eligibility failure, not a CORS or CSS issue.

Last.fm's announcement says that from December 1, 2026, non-scrobbling methods require Pro: https://support.last.fm/t/api-update-pro-will-not-be-required-to-use-scrobbling-methods/121188.

The widget now reads API errors before attempting to parse tracks, handles empty/malformed responses, times out stalled requests, and renders external track metadata as text. It distinguishes “Listening now” from “Last played”. It polls only in a visible tab, backs off after transient failures, and stops polling for invalid/suspended keys or Pro Required. The public fallback stays a useful Last.fm profile link; no subscription or API details are shown to site visitors.

**Restoring live tracks:** the owner of the existing API key must activate Last.fm Pro, or configure a key owned by an eligible account. Reload the page after eligibility changes. No subscription was purchased and successful live track fetching has not been claimed. Live weather was independently verified working.

## Configuration and publishing

Existing browser API identifiers were moved from tracked HTML into the repository Actions secrets `LASTFM_API_KEY` and `OPENWEATHER_API_KEY`. `scripts/configure-widgets.py` generates the ignored client configuration for local development or deployment. These read-only identifiers remain visible in the built browser site, as before; the generator must never receive a Last.fm shared secret.

The Pages workflow runs the generator, then packages only `index.html`, `CNAME`, `LICENSE.md`, `css/`, `images/`, and `js/`. Local previews, notes, tests, and development tools are excluded.

Preview: `python3 -m http.server 4318 --bind 127.0.0.1`. If configuration is missing, run `python3 scripts/configure-widgets.py`; without environment values the site displays its static listening and location links/text.

Checks: `node --check js/widgets.js`, `node --check js/lastfm.mjs`, and `node --test tests/lastfm.test.mjs`.

## Verification

- Eight Last.fm behavior tests passed, including the actual HTTP 403/error 33 combination, empty history, malformed data, and unsafe destinations.
- Chromium checks passed at 320, 390, 580, 768, and 1440px widths: no horizontal overflow, all images loaded, X above Mastodon, and the footer outside the main panel.
- Axe WCAG A/AA scans reported zero violations at all five widths. Keyboard skip navigation, reduced motion, and all 22 project/social/support destinations without JavaScript passed.
- Mocked browser responses verified now playing, last played, empty history, network failure, malformed data, and Pro Required. The Pro response stopped polling over three simulated minutes; injected track markup rendered as plain text. Offline weather retained the location text.
- All new project/studio URLs returned HTTP 200. The real Last.fm request remains blocked by Pro eligibility; the real weather request succeeded.
- Desktop and mobile screenshots are in `output/playwright/`. Browser checks are in `output/playwright/verify.cjs` (local review artifacts, excluded from Git and deployment).

Publication of the reviewed design and revised BudgetDenied copy was approved on December 11, 2026. GitHub Pages should use the Actions build type so the workflow generates widget configuration before deploying `main`.
