# fragments — Instagram saves archive

Handover notes for a new Claude Code session. This work started in Claude Duet (the "archive" channel); that conversation is not visible here, so everything decided there is written below. This repo is public, so keep private details (emails, account names, personal info) out of this file and out of commits.

## Talking with the owner
- Reply in casual Korean 반말, friendly and short.
- Check things yourself before answering (open the file, the live page, the build). Don't answer from assumptions or hand the checking back.
- Don't suggest stopping because it's late.
- Ask before anything that reaches other people, costs money, or can't be undone (buying a domain, changing repo visibility, deleting).

## What the site is
A personal index of ~5,000 posts the owner saved on Instagram, with live Instagram previews, a category tree ("System" view), and a memo mode. It's the first piece of the owner's own website (they are an architecture student and maker working from small objects to furniture to space). Later they want: an online shop, a place where several people collect references together, and login.

## Where it runs
- **Live:** https://fragments.narcissistic-stele.workers.dev/ — Cloudflare Workers static assets.
- **Deploys:** Workers Builds is linked to this repo. Every push to `main` builds and deploys automatically (build command empty, deploy `npx wrangler deploy`). Worker name is `fragments` and must match `name` in `wrangler.jsonc`.
- **Also live:** GitHub Pages at https://jajahasdubiqi.github.io/instagram-archive/ (still on; the repo is public only because of this). The owner may later make the repo private and turn Pages off — Cloudflare keeps working either way.
- **Domain:** none yet. The owner will buy one (probably via Cloudflare) once they pick a name. Don't buy anything.
- `.assetsignore` keeps `.git`, `wrangler.jsonc`, `README.md`, `CLAUDE.md` from being served. Add any new non-site file there.

## Files
- `index.html` — the whole page (HTML, CSS, JS inline). Loads the three data files with `fetch`.
- `favicon.svg` — tab icon, traced from a stele the owner made, black on a white square with a thin black border (0.5 of 16 px), cropped at the bottom. Its width is exactly 10 of 16 px so it sits centred in the tab. Included as `favicon.svg?v=4`; bump `v` when it changes.
- `memo.js` — memo mode. Included as `memo.js?v=4`; bump `v` whenever you change it so browsers don't keep the old copy.
- `data/posts.json` — array, newest post date first. Each row: `[shortcode, account, caption_first_line, keywordIndex, date]`.
  - `keywordIndex` is the old rough keyword sort (0 Projects, 1 Artists & Designers, 2 Info & Reference, 3 Competitions & Exhibitions, 4 Other, -1 none). Kept as "Keyword sort (rough)".
  - `date` is `YYYY-MM-DD` in UTC, read from `taken_at` in the post page's HTML (fetch `/p/<code>/` with `Accept: text/html`; no login needed). Don't use the time shown next to the caption (it changes when the caption is edited) or an estimate from the shortcode (off by days). Rows with `""` show under "Recent saves, date not read yet"; none are blank now.
- `data/taxonomy.json` — category tree, 132 nodes `{id, name, parent}`. Top level: `arch`, `des`, `craft`, `art`, `rt` (Research & Technology), `info`, `other`. Ids look like `des.fur.chair`. To rename or move a category, edit only this file; posts reference ids.
- `data/tags.json` — `{shortcode: [leaf ids]}`. Only 100 posts are sorted so far; ancestors are computed on the page.

## Features
- **Index:** grid of Instagram embeds (`instagram.com/p/<code>/embed/` iframes, cropped to a square, added/removed as you scroll). Left column: view switch, category list, keyword list, search, sort. On phones the category lists fold behind "Categories +".
- **System (`#system`):** read-only left-to-right node tree of the taxonomy with counts. Clicking a top category opens its branch; clicking another node shows its posts.
- **Memo mode:** "Memo" in the top bar. Tap anywhere to drop a numbered pin and write a note; panel with edit, delete, Copy all, Clear, Done. Notes live in `localStorage` key `igarc-memo`, so they stay in that one browser only. The owner wants to use memos as notes on references (not only as site-fix notes).
- Filters persist in `localStorage` key `igarc2`.

## Design rules the owner set
- Look like a minimal Cargo studio site (cargo.site showcase). References they liked: HAHOUSE archive page, Flavien Bauland Architecte, Chris Thornhill. Text index feel, lots of white space, black text at reduced opacity, no decoration.
- It must not look "AI-made" (they disliked a dashboard-style board for that reason).
- Font: Noto Sans KR only. Interface text in English; content stays as is.
- Ignore Instagram's own saved collections completely.

## Categories (how to sort)
- Three levels, 대분류 / 중분류 / 소분류, modeled on the owner's Notion "REFERENCE" database.
- Categories are the tags: a post can have several leaf ids. Tag generously — if a post even partly fits a category, add it.
- ~4,899 posts are still unsorted. Sorting needs looking at the images, not just captions.

## Figma
- File "Instagram archive site — screens" in the owner's personal Figma drafts: https://www.figma.com/design/YOoXKQISwm27xrSPa1b5v8 — 6 frames (Index desktop, Index with a category selected, System, System with a branch open, Memo mode, Index phone). Components: Post card, Post card / phone, Tree node. Instagram images are grey placeholders.
- The owner's plan: edit the design there, and for changes they don't want to draw themselves, add a layer named "Fix" (revision-cloud style mark + short note). When asked, read only those "Fix" layers and apply them to the site.

## Open items
1. **Memos across devices.** Needs a database. Firebase was recommended (free plan doesn't pause, easy Google login, rules can make it owner-only); Supabase and Cloudflare D1 were the alternatives, and writing memos into the Notion REFERENCE DB's Note column was also floated. Not decided yet.
2. **Sort the remaining ~4,899 saves** into the taxonomy.
3. **New saves:** there is no way to read the Instagram saved list from outside the owner's signed-in browser, so updates are done by hand (read the saved list in their browser, or they share post links).
4. **Domain and name**, later. Account subdomain and Worker name were chosen to fit a "stele" theme.
5. Maybe make the repo private later (Cloudflare doesn't need it public).
