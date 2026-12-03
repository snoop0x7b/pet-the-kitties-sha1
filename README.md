# pet-the-kitties

A one-page satirical charity site, built from the "Pet the Kitties" deck. Plain HTML, CSS and JavaScript with no build step.

## Viewing the site

Open `site/index.html` in a browser. Scroll, swipe, use the arrow or Page Up/Down keys, or click ▼ to move between sections.

## Updating the photos

Photos are pulled from the deck and the public-domain Sarah McLachlan photo on Wikimedia Commons:

```bash
tools/extract-images.sh "path/to/Pet the Kitties.pptx"
```

This needs `unzip`, `curl` and ImageMagick (`magick`). It resizes every photo to at most 1600px and strips metadata. Which deck image goes to which section is set in the `MAPPING` table at the top of the script. A missing photo shows as a "Photo coming soon" box on the page.

## Donation links

The Donate button opens a random organization from `DONATION_LINKS` in `site/js/donate.js`. Edit that list to add or remove shelters and zoos.

## Deploying

Everything the site serves lives in `site/`. On Cloudflare Pages, connect this repo with:

- Framework preset: None
- Build command: none
- Root directory (advanced): `site`
- Build output directory: leave empty
- Production branch: `main`

## Tests

```bash
node --test 'tests/*.test.js'
```

Requires Node 20 or newer, plus ImageMagick for the image tests.

Test.
