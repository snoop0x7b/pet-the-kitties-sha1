# Pet the Kitties: Website Design

## Intent
Turn the satirical "Pet the Kitties" charity deck into a one-page website that tells the same joke. It plays as a deadpan, earnest-looking charity site. The punchline lands as the visitor moves from house cats to big cats.

## Goals
- One full-screen section per slide, in the deck's order, using the deck's text word for word.
- "Jump to the next" navigation: scrolling or swiping snaps to the next section, and a ▼ button and the arrow keys move forward and back.
- Plain HTML, CSS and vanilla JavaScript. No framework, no build step, no dependencies.
- Use only images the owner holds the rights to, including the maps (see issue #1). The one exception is the Sarah McLachlan photo (issue #2).

## Non-goals
- Taking donations or payments on this site, or collecting any visitor data.
- A CMS or editing interface. Content lives in the HTML.

## Anti-goals
- Feels like a PowerPoint stuck in a browser. It should read as a website.
- Breaks or feels clumsy on phones.
- Contains any image the owner doesn't own, apart from the public-domain Sarah McLachlan photo below.
- Suggests that Sarah McLachlan, or any shelter or zoo on the donate list, endorses the site.

## Approaches considered
- **A. Full-screen sections with scroll snapping (chosen).** CSS `scroll-snap` does the snapping, and a little JavaScript adds the ▼ button and arrow keys. It works naturally on phones, and every section gets its own link.
- B. A one-slide-at-a-time slideshow. Closest to presenting the deck, but it fights how people use phones and feels like a slideshow.
- C. A long page with anchor links between sections. Simplest, but it loses the one-joke-per-screen timing.

## Sections (from the deck)
The source is `~/Downloads/Pet the Kitties (1).pptx`, which has 13 slides. The image column lists that deck's `ppt/media` file names.

| # | id | Content | Deck images |
|---|----|---------|-------------|
| 1 | `intro` | "Pet the Kitties: A charity presentation by Zach Stein" | image17 |
| 2 | `millions` | "Every day, millions of cats don't get petted" | image3 |
| 3 | `sad-cat` | "Sad cat not getting petted" | image1 |
| 4 | `alley` | Photo only | image5 |
| 5 | `experience` | "Experience you can trust" | image15 |
| 6 | `trio` | Three-photo grid, no text | image2, image12, image8 |
| 7 | `house-cats` | Six-photo grid, no text | image10, image6, image23, image19, image16, image18 (rotated 90° in the deck) |
| 8 | `big-cats` | Five-photo grid, no text | image4, image14, image13, image20, image22 |
| 9 | `the-ask` | "The ask" | image9 |
| 10 | `nairobi` | "Nairobi, Kenya", map + two photos | image21 (map), image25, image24 |
| 11 | `brazil` | "Wild cats of Brazil" map, no slide text | image26 |
| 12 | `dollar-a-day` | "Just a dollar a day. Don't make Sarah McLachlan sad." Photo, credit line, disclaimer, donate button | Commons photo (see below) |
| 13 | `thanks` | "Thank you for your patronage" | image11 |

Leave out slide 7's leftover "This Photo by Unknown Author is licensed under CC BY-NC-ND" caption. It's stale, because the photos are now the owner's.

## Decided
- Images come out of the updated deck. They're saved in `images/` named by section id (for grids, `house-cats-1.jpg` and so on), with any rotation applied, resized for the web (long edge about 1600px), and stripped of metadata. A missing image shows a styled placeholder box.
- The donate button sends visitors to a real animal shelter or zoo donation page, so the joke ends in a real good deed. Each click picks one at random from a list kept in one easy-to-edit place in the JavaScript, and the page opens in a new tab. The site itself never handles money.
  Starting list (the owner will add more):
  - Pinelands Unleashed Rescue Co: https://www.pinelandsunleashedrescueco.org/give-1
  - Philadelphia Zoo: https://give.phillyzoo.org/give/428528/
  - ACCT Philly: https://acctphilly.org/donate-today/
- The `dollar-a-day` section uses the public-domain Commons photo https://commons.wikimedia.org/wiki/File:SarahMclachlanJLC2005.jpg, saved locally as `images/dollar-a-day.jpg`. It shows a credit line, "Photo: Terence Gui, public domain (Wikimedia Commons)", and a visible disclaimer, "Not affiliated with or endorsed by Sarah McLachlan."
- The last section's ▼ button is hidden or goes back to the top.

## Left to the builder
- Visual styling within the "earnest charity site" tone: type, colours, how text sits over or beside photos.
- How the placeholder is done (CSS on a broken image vs. a JS fallback).
- Whether to add a small progress indicator (dots) for the sections.
- File layout beyond `index.html` and `images/` (for example `styles.css` and `main.js`).
