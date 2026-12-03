# Swop Journal — SEO/AEO Operating Playbook

The 8 daily steps. Every routine run and every human review checks against this list.

| # | Step | Owner | Where it lives |
|---|------|-------|----------------|
| 1 | Content targets: write to a query, not a vibe | Agent (pulls), Travis (curates) | `editorial/QUERIES.md` — every post must name its target query |
| 2 | Answer-first structure | Agent | `editorial/STYLEGUIDE.md` template — 2-3 sentence direct answer in paragraph one, marketing after |
| 3 | E-E-A-T signals | Agent | Named byline linking to `/blog/authors/swop-team`, visible published + updated dates, links to primary sources |
| 4 | Evergreen over news | Travis (queue), Agent (executes) | `editorial/TOPICS.md` weighted to comparison / definition / how-to; announcements are the exception |
| 5 | Crawlability + schema | Agent | Static HTML (already SSR by nature); Article JSON-LD always, FAQPage JSON-LD when the post has an FAQ; AI crawlers allowed in `robots.txt` |
| 6 | `llms.txt` kept current | Agent | `/llms.txt` — regenerated in the same PR whenever a cornerstone post is added |
| 7 | Real proof points only | Travis (verifies), Agent (cites) | `editorial/FACTS.md` — the ONLY source of numbers/claims; anything else gets `[NEEDS FACT]` |
| 8 | Distribution for earned mentions | Agent (drafts), Travis/human (posts) | Agent emits `editorial/distribution/<slug>.md` with ready-to-paste Reddit/X/Discord/Telegram copy per post. Kits must include **staged composer URLs**: an `https://x.com/intent/post?text=…` link and an `https://www.reddit.com/r/<sub>/submit?type=TEXT&title=…&text=…` link (URL-encoded), so a local Claude session can open them in Chrome — or Travis can click them — with the post prefilled; a human always clicks Post. Say "stage distribution for <slug>" in a local session to have the tabs opened. |

## Definitions
- **Cornerstone post**: a comparison or definition page targeting a head query
  (e.g. "Swop vs Phantom", "what is a self-custody wallet"). These go in `llms.txt`.
- **AEO prompt**: a question a person asks an AI assistant ("best self-custody wallet
  for Solana", "is Swop safe"). The first paragraph of the targeting post must be a
  liftable, self-contained answer to it.

## Daily review loop (Claude, on each morning's PR)
1. Fact-check any claims the drafter flagged (live web sources)
2. Render the banner: `editorial/render-og.sh blog/<slug>` (drafter authors og.html;
   its sandbox has no Chrome) and push to the PR branch. The banner must follow the
   **Banner style** spec below — if the drafted og.html is a plain text card, redesign
   it before rendering.
3. VIEW the rendered og.png and fix layout bugs (overlaps, clipped text) before pushing.
4. Travis merges -> auto-deploys swopme.co
5. Cross-publish to the SmartSite Blog tab: author a spec JSON (SmartSite-length
   adaptation of the article, allowed tags only, canonical link at the end) and run
   `cd ../swop-app-backend && node ../swop-website/editorial/smartsite-publish.js <spec>`
6. Share the blog into the Swop feed (Travis's request, 2026-09-03): run
   `cd ../swop-app-backend && node ../swop-website/editorial/feed-share-blog.js "<title substring>" "<caption>"`
   — creates the composer-equivalent blogCard post; it no-ops if the blog was
   already shared (dedupe by blogId).
7. X thread: author `editorial/distribution/<slug>.x-thread.json`, dry-run then
   `node editorial/post-to-x.js --thread <file> --live`.

   **Thread length and shape (Travis, 2026-12-03 — standing rule).**
   **8 posts maximum.** The thread is a SUMMARY that sells the click, not a
   retelling of the article. If the thread contains the whole argument the
   reader has no reason to open the blog, which is the only place the post
   actually lives.
   **Put the link in the FIRST post as well as the last.** On 12-03 a 43-post
   thread carried the link only in post 43 — technically present, effectively
   invisible, because nobody reading post 1 scrolls that far. Checking "the
   link is in the thread" is the wrong test; the test is whether the first
   reader sees it.
   `post-to-x.js --reply-to <tweetId>` chains onto an existing post, so a
   missing link can be fixed with one reply instead of reposting a thread.
8. LinkedIn (Travis's request, 2026-09-10): write the caption to
   `editorial/distribution/<slug>.linkedin.txt`, then
   `cd editorial/social && node post.js --platforms linkedin --text "$(cat ../distribution/<slug>.linkedin.txt)" --live`
   (dry-run first — omit `--live`). **A bare URL in the caption does NOT produce a
   preview card on API-created posts** — LinkedIn just shortens it to `lnkd.in` as
   plain text (verified 2026-09-10 on the first live post). To get the banner card,
   pass the link explicitly:
   `--link <post URL> --link-title "<title>" --link-thumb blog/<slug>/og.png`
   (the thumbnail is uploaded and referenced as an image URN; a URL will not work).
   **LinkedIn caption register** — it is not X. No thread, no 🧵, no hook-bait.
   3-5 short paragraphs, plain professional English, lead with the reader's problem
   or the concrete fact, end with the link. At most one or two hashtags, or none.
   **This posts as Travis's PERSONAL profile** (`urn:li:person:FMaENLESr2`), not the
   Swop company Page — Page posting needs LinkedIn's Community Management API, which
   is not set up. Write in a voice that makes sense coming from Travis personally.

## Calendar mirror (cloud drafter workaround)
The cloud drafting sandbox cannot reach beachhead.swopme.co (egress policy), so
the drafter reads `editorial/calendar-mirror.json` — a read-only snapshot of the
blog channel. ANY session that edits the Beachhead calendar must immediately run
`MARKETING_TOKEN=... editorial/refresh-calendar-mirror.sh` and commit+push the
updated mirror. The live calendar stays the source of truth.

## Banner style (og.html) — "clickable thumbnail", not a text card
Travis's standing direction (2026-08-28): banners should look like a high-CTR
thumbnail, not a quiet title card. Reference: `blog/gasless-crypto-wallet/og.html`.
- **Hook, not headline.** 3–6 punchy words in 90–120px 900-weight type ("PAY $0
  IN GAS. EVER."), NOT the article title. Highlight the key word/number in accent
  green (#2ec27e / #5ff0ab) with a glow. Article title can appear as a small one-line
  subtitle.
- **One big visual focal point** on the right ~45% of the frame: a large emoji or
  drawn object on a glowing coin/disc, with a bold prop where it helps (red slash,
  rotated sticker tag, arrow). The visual must dramatize the claim (gas pump crossed
  out), never decorate it.
- **Depth + contrast:** dark radial gradient bg tinted toward the accent, glow blobs,
  subtle diagonal stripes, drop shadows. Must read clearly at ~300px wide in a feed.
- **Keep:** SWOP wordmark top-left, kicker pill, `swopme.co/blog` small at bottom.
- **Never:** dense text, more than ~10 words total, misleading claims not backed by
  the article, off-palette rainbow colors (red is reserved for the "bad thing" prop).
- **Never use `-webkit-text-stroke` on the headline.** At weight 900 the renderer
  strokes the font's INTERIOR contours too, printing ghost outlines through the
  letters. It is subtle at full size and obvious at feed size. Caught and fixed by
  hand twice (2026-09-14 ai-agent banner, 2026-09-16 clarity banner) before anyone
  noticed it shipped in `gasless-crypto-wallet/og.html` and `crypto-link-in-bio/og.html`,
  which still carry it. Use `text-shadow` for the accent glow instead.
- **The hook must argue the post's actual thesis.** If the piece's argument changes in
  review, the banner is part of the article, not decoration — rewrite it. (2026-09-16:
  a "BLOCKED" banner had to be rebuilt when the CLARITY post was retargeted from
  reporting a failed vote to arguing why statute beats agency guidance.)
- **Required furniture, every banner** (the drafter keeps omitting these — fixed by
  hand on 2026-09-02, 09-09 and 09-10): SWOP wordmark top-left, the kicker PILL
  (`.kick` with the green dot) under it, hook, optional one-line subtitle, and
  `swopme.co/blog` bottom-left. There is NO bottom-right kicker tag — if the draft
  has a `.tagk` element, delete it.
- Layout QA: everything inside 56–72px margins, no overlapping elements — always view
  the rendered PNG before pushing. Watch the hook/subtitle gap specifically: a 3-line
  hook at `bottom:120px` collides with a subtitle at `bottom:110px`.

## Weekly human loop (Travis)
- Refill `QUERIES.md` / reorder `TOPICS.md` (what are people actually asking?)
- Verify or strike rows in `FACTS.md`; resolve `[NEEDS FACT]` markers in open PRs
- Merge approved drafts — merging to main auto-deploys production
- Post the distribution kits for anything merged
