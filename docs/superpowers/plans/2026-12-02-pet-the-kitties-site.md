# Pet the Kitties Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A one-page static site that retells the "Pet the Kitties" deck as 13 full-screen, snap-scrolling sections, ending in a real donate link.

**Architecture:** One `index.html` with one `<section>` per slide, CSS `scroll-snap` for the snapping, and two small plain scripts: navigation and donation. Each script exposes pure functions that Node can test, plus a DOM `init` called from the page. Images are pulled from the deck by a shell script, then committed.

**Tech Stack:** HTML, CSS, vanilla JS (classic `<script>` tags, no modules, so `index.html` works when opened straight from disk). Tests use Node 24's built-in `node:test`. Images are processed with ImageMagick and `unzip`.

**Spec:** `docs/superpowers/specs/2026-12-02-pet-the-kitties-site-design.md`

## Global Constraints

- No framework, no build step, no npm dependencies. The site must work when `index.html` is opened from disk.
- Each script ends with `if (typeof module !== 'undefined') module.exports = {...}` so `node:test` can `require` it.
- Slide copy is word for word from the spec's section table. Never include "Unknown Author" or any CC caption.
- Credit line text: `Photo: Terence Gui, public domain (Wikimedia Commons)`. Disclaimer text: `Not affiliated with or endorsed by Sarah McLachlan.`
- Donation links: exactly the three URLs in the spec, in one array, opened in a new tab with `rel="noopener"`.
- Images: `images/<section-id>.jpg` or `images/<section-id>-<n>.jpg`, long edge at most 1600px, metadata stripped.
- Commit messages carry no AI attribution or Co-Authored-By lines (the user's CLAUDE.md).

## Review Focus

1. **Short or landscape phone screens:** a section taller than the viewport, with mandatory snapping, traps content. Sections are exactly `100dvh` and images use `object-fit: contain` inside them, so nothing overflows. This is checked at 375×667 and 667×375 in Task 5.
2. **Keyboard focus on the donate link or next button:** arrow keys must still move between sections, and Enter on a focused link must not also move. Only ArrowDown, ArrowUp, PageDown and PageUp are handled; Space and Enter are left to the browser. This is tested in Task 3.
3. **First and last sections:** ArrowUp on section 0 stays there. ▼ on the last section goes back to the top. This is tested in Task 3.
4. **Popup blockers / no JS:** the donate control is a real `<a target="_blank" rel="noopener">` whose `href` defaults to the first link. JS only swaps in a random URL on `pointerdown` or `focus`, so it still works with no JS and never calls `window.open`. This is tested in Task 4.
5. **A missing image file:** it shows a placeholder box, not a broken-image icon. This is checked in Task 5.

---

### Task 1: Image extraction

**Files:**
- Create: `tools/extract-images.sh`
- Create: `images/*.jpg` (generated, committed)
- Test: `tests/images.test.js`

**Interfaces:**
- Produces: `tools/extract-images.sh <path-to-pptx>`, which writes these to `images/`:
  `intro.jpg`←image17, `millions.jpg`←image3, `sad-cat.jpg`←image1, `alley.jpg`←image5, `experience.jpg`←image15,
  `trio-1..3.jpg`←image2,12,8, `house-cats-1..6.jpg`←image10,6,23,19,16,18 (rotate image18 by +90°),
  `big-cats-1..5.jpg`←image4,14,13,20,22, `the-ask.jpg`←image9, `nairobi-map.jpg`←image21, `nairobi-1..2.jpg`←image25,24,
  `brazil-map.jpg`←image26, `thanks.jpg`←image11, and `dollar-a-day.jpg` downloaded from
  `https://commons.wikimedia.org/wiki/Special:FilePath/SarahMclachlanJLC2005.jpg` (generic User-Agent, no personal details).
  All 26 files go through `magick <in> -auto-orient [-rotate 90] -resize '1600x1600>' -strip -quality 82 <out>`.

- [ ] **Step 1: Write the failing test** `tests/images.test.js` with `node:test`:
  - `every expected image exists`: the 26 names above all exist in `images/`.
  - `images are web-sized`: for each, `identify -format '%w %h'` gives `max(w,h) <= 1600`.
  - `images carry no metadata`: `identify -verbose` output for each contains no `exif:` lines.
  - `rotated photo is portrait`: `house-cats-6.jpg` has height > width.
- [ ] **Step 2: Run** `node --test tests/` and expect it to FAIL because the files are missing.
- [ ] **Step 3: Write `tools/extract-images.sh`.** It runs `set -euo pipefail`, unzips into `mktemp -d`, uses the mapping above as one table of `source:dest[:rotate]` lines, and cleans up the temp directory on exit.
- [ ] **Step 4: Run** `tools/extract-images.sh "$HOME/Downloads/Pet the Kitties (1).pptx"`, then `node --test tests/`. Expect PASS.
- [ ] **Step 5: Look at a contact sheet** (`montage images/*.jpg -geometry 160x120+2+2 <scratchpad>/sheet.png`) and confirm each file name matches the photo the spec puts in that section.
- [ ] **Step 6: Commit** `tools/ images/ tests/images.test.js` with the message `Add image extraction from deck`.

### Task 2: Page content and layout

**Files:**
- Create: `index.html`, `css/styles.css`
- Test: `tests/page.test.js`

**Interfaces:**
- Produces: in `index.html`, 13 `<section class="slide" id="...">` elements in spec order: `intro, millions, sad-cat, alley, experience, trio, house-cats, big-cats, the-ask, nairobi, brazil, dollar-a-day, thanks`. Also one `<button class="next" aria-label="Next section">▼</button>`, fixed bottom-center (Task 3 wires it), and one `<a class="donate" href="https://www.pinelandsunleashedrescueco.org/give-1" target="_blank" rel="noopener">Donate</a>` in `#dollar-a-day` (Task 4 wires it). Scripts load at the end of `<body>`: `js/nav.js`, `js/donate.js`, `js/main.js`.
- Every `<img>` has non-empty `alt` text.

- [ ] **Step 1: Write the failing test** `tests/page.test.js`, which reads `index.html` as text and checks it with regexes:
  - `sections are in spec order`: the ids match the list above exactly.
  - `copy matches the deck`: it contains `Pet the Kitties`, `A charity presentation by Zach Stein`, `Every Day Millions of Cats Don’t get petted` (case-insensitive, ignoring extra whitespace), `Sad cat not getting petted`, `Experience you can trust`, `The ask`, `Nairobi, Kenya`, `Just a dollar a day`, `Don’t make Sarah McLachlan Sad`, `Thank you for your patronage`.
  - `credit and disclaimer present`: both exact strings from Global Constraints appear inside `#dollar-a-day`.
  - `no stale license captions`: it doesn't contain `Unknown Author`.
  - `every image file exists and has alt`: each `src="images/..."` exists on disk, and every `<img` has a non-empty `alt`.
- [ ] **Step 2: Run** `node --test tests/` and expect FAIL.
- [ ] **Step 3: Write `index.html` and `css/styles.css`.** The look is a deadpan, earnest charity site. Requirements: `html { scroll-snap-type: y mandatory; }`, `.slide { height: 100dvh; scroll-snap-align: start; overflow: hidden; }`, images `object-fit: contain` (grids: CSS grid that fits in one viewport), and `@media (prefers-reduced-motion: no-preference) { html { scroll-behavior: smooth; } }`. Add a `.placeholder` class (a neutral box with a paw or "photo coming soon" label) for Task 5.
- [ ] **Step 4: Run** `node --test tests/` and expect PASS.
- [ ] **Step 5: Commit** with the message `Add page sections and layout`.

### Task 3: Navigation

**Files:**
- Create: `js/nav.js`, `js/main.js`
- Test: `tests/nav.test.js`

**Interfaces:**
- Produces (in `js/nav.js`):
  - `targetIndex(current: number, count: number, action: 'next'|'prev'|'button'): number`. `next`/`prev` clamp to `[0, count-1]`. `button` returns `current + 1`, or `0` when `current === count - 1`.
  - `actionForKey(key: string): 'next'|'prev'|null`. ArrowDown and PageDown give `next`, ArrowUp and PageUp give `prev`, and anything else (including `' '` and `Enter`) gives `null`.
  - `initNav(doc: Document): void`. Tracks the current section with an `IntersectionObserver` (threshold 0.6). On a keydown with a non-null action it calls `preventDefault` and `scrollIntoView`s the target. The ▼ button does the same for `button`, and flips to ▲ ("Back to top") on the last section.
- `js/main.js` calls `initNav(document)` on `DOMContentLoaded` (and `initDonate`/`initPlaceholders` from later tasks).

- [ ] **Step 1: Write the failing tests:**
  - `next and prev clamp`: `targetIndex(0,13,'prev')===0`, `targetIndex(12,13,'next')===12`, `targetIndex(4,13,'next')===5`.
  - `button wraps to top`: `targetIndex(12,13,'button')===0`, `targetIndex(3,13,'button')===4`.
  - `keys map to actions`: ArrowDown and PageDown give `'next'`, ArrowUp and PageUp give `'prev'`, and `' '`, `'Enter'` and `'a'` give `null`.
- [ ] **Step 2: Run** `node --test tests/nav.test.js` and expect FAIL.
- [ ] **Step 3: Implement** the functions above in `js/nav.js` and the wiring in `js/main.js`.
- [ ] **Step 4: Run** `node --test tests/` and expect PASS.
- [ ] **Step 5: Commit** with the message `Add section navigation`.

### Task 4: Donate link

**Files:**
- Create: `js/donate.js`
- Modify: `js/main.js` (call `initDonate(document)`)
- Test: `tests/donate.test.js`

**Interfaces:**
- Produces (in `js/donate.js`):
  - `DONATION_LINKS: string[]`, the three spec URLs in spec order. This is the one place the owner edits.
  - `pickDonation(links: string[], random: () => number = Math.random): string`, which returns `links[Math.floor(random() * links.length)]`.
  - `initDonate(doc: Document): void`. On `pointerdown` and `focus` of `a.donate`, it sets `href` to `pickDonation(DONATION_LINKS)`.

- [ ] **Step 1: Write the failing tests:**
  - `list matches the spec`: deep-equals the three URLs.
  - `pick uses the random source`: `random=()=>0` gives the first link, `()=>0.999` gives the last, and `()=>0.5` gives the second.
  - `every link is https`: each starts with `https://`.
  - `default href is a list member`: the `a.donate` `href` in `index.html` is in `DONATION_LINKS` (Review Focus 4).
- [ ] **Step 2: Run** `node --test tests/donate.test.js` and expect FAIL.
- [ ] **Step 3: Implement** `js/donate.js` and call it from `main.js`.
- [ ] **Step 4: Run** `node --test tests/` and expect PASS.
- [ ] **Step 5: Commit** with the message `Add random donation link`.

### Task 5: Missing-image placeholder, README, and browser check

**Files:**
- Create: `js/placeholders.js`
- Modify: `js/main.js`, `index.html` (script tag), `README.md`

**Interfaces:**
- Produces: `initPlaceholders(doc: Document): void`. For each `img`, on `error` (or if already `complete && naturalWidth === 0`), it replaces the image with `<div class="placeholder" role="img" aria-label="{alt}">`.

- [ ] **Step 1: Implement** `js/placeholders.js` and wire it from `main.js`.
- [ ] **Step 2: Update `README.md`** with three things only: how to view the site (open `index.html`), how to re-extract images (`tools/extract-images.sh <pptx>`), and how to edit `DONATION_LINKS`. Run tests with `node --test tests/`.
- [ ] **Step 3: Check it in a browser** (playwright-cli skill) at 1280×800, 375×667 and 667×375:
  - ArrowDown moves one section at a time through all 13, and ▼ on `#thanks` returns to `#intro`.
  - No section's content is cut off or scrolls inside itself (Review Focus 1).
  - Tab to the donate link, then press ArrowDown: it moves to the next section. Clicking the link opens one of the three URLs in a new tab.
  - Temporarily rename `images/alley.jpg`: its section shows the placeholder. Then restore it.
  - Screenshot each viewport into the scratchpad for the user.
- [ ] **Step 4: Run** `node --test tests/` and expect all PASS.
- [ ] **Step 5: Commit** with the message `Add image placeholders and README`.
