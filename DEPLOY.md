# Org Reps: deploy notes

Live at https://orgreps.puddingtime.net (Cloudflare Worker `orgreps`, static assets from `public/`). Pushing to `main` deploys.

## What this is

`public/index.html` is the whole site. One self-contained file: markup, CSS and JavaScript inline. No build step, no backend, no framework. Analytics is NeatStats (see Storage and privacy).

## Requirements

- Any static host (Cloudflare Pages or Workers static assets, GitHub Pages, Netlify, S3 + CDN).
- Serve `index.html` at `/` over HTTPS with `Content-Type: text/html; charset=utf-8`.
- No server-side routing. The page does not use the URL path, query string or hash.
- Helix Reps lives on its own subdomain (hxreps.puddingtime.net). The two keep progress under different storage keys, so they would not collide on a shared origin either.

## External requests

- Google Fonts only (`fonts.googleapis.com`, `fonts.gstatic.com`) for IBM Plex Sans and IBM Plex Mono. The page falls back to system fonts if they are blocked. To remove the dependency, self-host the two families and replace the `<link>` in `<head>` with local `@font-face` rules.
- Outbound links go to `orgmode.org/manual/` and, under the header, to Organum (`organum.puddingtime.net`); both open in a new tab.

`public/_headers` sets this Content-Security-Policy (keep it in step with any new external request):
`default-src 'self'; script-src 'unsafe-inline' https://neatstats.net; connect-src https://neatstats.net; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com`

## Storage and privacy

- Progress (stars, sprint best, tutorial ticks) is kept in the visitor's browser under the `localStorage` key `org-reps-v1`. Nothing else is sent anywhere. No cookies.
- NeatStats counts visits: `<head>` loads `https://neatstats.net/view.js`, which posts the page URL and referrer to `neatstats.net/view` with no cookies, and sends nothing when the browser has Do Not Track or Global Privacy Control on. Visiting the site with `#neatstats-ignore` stops counting your own visits from that browser (`#neatstats-count` undoes it). The CSP allows `neatstats.net` in `script-src` and `connect-src`; keep both, or the script is blocked and nothing is counted.

## Keyboard behaviour to keep in mind

- The page captures Control, Option/Alt, Shift-arrow, Tab and Return chords while the drill card has focus, and calls `preventDefault` on them. Do not wrap the page in anything that intercepts keys first (a site-wide shortcut script, an iframe without focus).
- On Windows and Linux the browser reserves Ctrl-w, Ctrl-n and Ctrl-t, so those never reach the page. The footer says so. macOS has no such conflict.
- Retry is Esc pressed three times, because TAB is an Org key. Return advances after a solved drill.

## Done

- Domain: orgreps.puddingtime.net.
- Favicon (`public/favicon.svg`, `public/apple-touch-icon.png`) and Open Graph image (`public/og.png`, 1200×630); `og:url` and `og:image` set.
- Footer credits Mike Hall, MIT licence (`LICENSE`), and links the source repo.
- Registered with NeatStats: `<head>` loads its script and carries the domain verification tag (`neatstats_verification`); keep the tag, or NeatStats loses verification.

## Editing later

- Everything editable sits in the `<script>` between the `ENGINE-START` and `ENGINE-END` comments, in three parts: the Emacs emulator (`feed`, `run`, `isSolved`), the Org layer (starts at the `Org layer` comment: headings, folding, lists, checkboxes, tables), then the data.
- Drills live in the `STAGES` array and tutorial lessons in `TUTORIAL`. Each drill has a `start` buffer, a goal (`goal` for text, `gpoint` for a cursor position, `gvis` for what is visible after folding) and a `sol` of space-separated keys. Par is the length of `sol` unless `par` is set.
- In `start` and `gpoint`, `⟦x⟧` marks the cursor on character x, and `⟦⟧` marks a cursor at that spot with nothing under it.
- That block has no DOM dependencies, so it can be extracted and run under Node to check that every drill's `sol` still solves it after an edit. Call `freshState(drill)`, feed each key with `feed(state, key)`, then `isSolved(state, drill)`.
- If drill ids change, bump the storage key (`org-reps-v1`) so stale progress is dropped.

## Known limits

- Needs a hardware keyboard. It renders on a phone but cannot be played there.
- The emulator covers only what the drills use. Not emulated: tags, dates and scheduling, refile, archive, export, agenda, narrowing, sorting headings, table formulas. Those appear as recall cards instead.
- Links are shown with their brackets; real Org displays only the description.
- Table alignment, list renumbering and checkbox counters follow Org's defaults as understood, and were not verified against Org's source the way the key bindings were.

## Deploys

Workers Builds watches `pdxmph/orgreps` on `main` and runs `npx wrangler deploy` on every push. `wrangler deploy` from this folder also works.

## Tests

- `tests/footer-layout.mjs` checks the footer's three rows (hints and buttons; key notes; credit and copyright under a hairline) at 1280, 1000 and 390px in headless Chromium. It needs Playwright; point `PLAYWRIGHT` at its `index.mjs` and `CHROME` at a Chromium binary if they aren't resolvable.
- `tests/drills.mjs` runs every drill's `sol` through the emulator under Node and fails if any drill is left unsolved: `node tests/drills.mjs`.
- `tests/organum-link.mjs` checks the header links to Organum: `node tests/organum-link.mjs`.
- `tests/` is outside `public/`, so it is never deployed.
