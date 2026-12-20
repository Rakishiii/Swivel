# Swivel: worklog

Plan: `C:\Users\rakis\.claude\plans\pasted-content-id-55c2-plan-imperative-bachman-of-062efb92-3472-45f3-b869-13819d11361f.md`

How to run locally: `npx http-server -p 5173 -c-1` in this folder, then open http://localhost:5173.
Phone-size check in a desktop browser: http://localhost:5173/tests/frame.html?w=375&h=667 (any w/h).

## Decisions taken while you were away (2026-12-15)

- **Brand name: SWIVEL** (not IKOT). You said a Filipino name isn't needed, just flavours that pop.
  "Swivel" = turning, the core interaction. A web search found no soda called Swivel or Ikot.
  I rejected "Spun" because it sits too close to Spindrift (a real craft-soda brand).
  Logo idea: the dot of the "i" is a ring-pull seen from above.
  Tagline: "Give it a turn." (I avoided "six flavours…", which echoes FLUDIES.)
- Concept A otherwise kept: Bricolage Grotesque (display, width axis 75–100) + Instrument Sans (body),
  saturated full-bleed colour per flavour, cream/near-black ink.
- Flavours: Black Cherry, Key Lime, Concord Grape, White Peach, Pineapple, Blueberry.
- **Can labels: cream band with a flavour-coloured stripe.** A label in the same colour as the
  background would make the front can disappear into the page. Placeholder cans show this now.
- Not deployed anywhere. Deploying waits for you.

## Milestone 1: skeleton (done)

- `vendor/`: gsap.min.js 3.13.0, ScrollTrigger.min.js 3.13.0, lenis.min.js 1.3.30 (from npm, self-hosted). Lenis licence copied.
  The GSAP npm package has no separate licence file; GSAP is free under its standard licence (since 3.13).
- `fonts/`: Bricolage Grotesque + Instrument Sans variable woff2 from Fontsource ("standard" files =
  weight + width axes), latin + latin-ext. **latin-ext is needed for the ₱ sign (U+20B1)**; it only
  downloads when a ₱ is on the page. OFL licences copied.

## Milestone 2: turntable prototype (done, waiting for your iPhone test)

What it does:
- 6 CSS-drawn placeholder cans on an ellipse. Front can lowest, biggest, brightest (a black
  shade layer's opacity does the dimming, not `filter: brightness`, which is slow on iPhone).
- One pinned ScrollTrigger (8 screen heights desktop, 7 phone). First 14% reserved for the "taken apart" intro.
- A state change fires TIMED tweens all at once: table angle (0.9 s, power3.inOut, overwrite),
  background/ink colour, and the copy swap. Only the small table lean from scroll speed is scrubbed.
- Picker 01–06 scrolls to the middle of that flavour's slot (same code path as scrolling).
- Phones: flatter ring (tilt 0.18), only the front can and its 2 neighbours visible.
- Reduce motion or a missing library: no pin, plain stacked list with the same content.
- Crossing 767 px or rotating reloads (Fiamma lesson).

Bugs found and fixed:
1. Copy at top-left overlapped the back cans on short laptop screens (551 px tall). Fix: smaller
   ring radius (32vw), cans 44% of height, stronger perspective (back can = 35% of front),
   so all cans stay below about 36% of the height.
2. Picker labels wrapped onto 2 lines ("Black / Cherry"). Fix: `white-space: nowrap`.
3. Sideways scrollbar at 320 px: the table disc is wider than the screen while pinned. Fix: `html { overflow-x: clip }`.

## Image generation, 2026-12-16 (you approved the master can)

- GPT Image 2.6 refused: "Requires basic plan or higher". The account is on the free plan with 10 credits.
- Switched to **Seedream 5.5** (2k, 9:16, transparent background, 1.5 credits per image). The free plan allows 1 job at a time.
- **Variant A, done** → `img/src/can-master-a.png` (1536 x 2720, transparent). Prompt: the "Master can" prompt below.
  Result: blank matte white body, silver lid/shoulder/base, no text. A standard (not slim) can, about 0.5 wide-to-tall,
  seen slightly from above. Job b2ede278-8d18-4fac-a7a6-8329dbbedac2.
- **Variant B, still rendering** when I stopped waiting. Job 916a8b47-bf6b-483a-b2e5-182e5e67989e.
  Prompt: "Premium packshot of one tall slim 330 ml beverage can, perfectly straight front view, upright and centred,
  full can visible with margin. Matte white painted body, completely blank: no words, no letters, no logo, no pattern.
  Silver brushed metal top with ring-pull, silver tapered neck and silver bottom rim. Lit like a commercial product photo:
  soft key light from the left creating a smooth vertical highlight, subtle darker falloff on the right side, realistic
  metal reflections on the lid only. Transparent background, isolated, no drop shadow, no surface, no condensation."
- Credits: 3 (1.5 + 1.5). About 7 left.

### Variant A in the turntable (done)
- `img/can.webp`: the variant A photo with its transparent margin trimmed, at 455 x 1100, WebP q86. **33 KB** (the PNG was 2.9 MB).
  Converted with `sharp` installed in a temp folder, not in the project. The original is kept in `img/src/` (don't deploy that folder).
- One photo serves all 6 flavours. Per flavour, in code:
  - a flavour-coloured stripe down the centre of the white body, `mix-blend-mode: multiply`, so the photo's shading shows through;
  - "swivel" set vertically on the stripe in the flavour's ink (cream on dark colours, near-black on light ones).
  The white body sits at 20.7%–96.5% of the photo's height (measured). Across a centre stripe the seam's curve is
  under 0.3%, so straight top/bottom cuts line up.
- Can width ratio changed from the planned 0.39 (slim) to the photo's real **0.413**.
- The depth shade and the light sweep are cut to the can's outline with `mask: url(img/can.webp)`, so no dark box shows around the back cans.
- Take-apart rings re-cut to the photo: silver top 0–20.7%, upper body 20.7–56%, lower body 56–96.5%, base 96.5–100%.
- Checked: desktop turntable, take-apart, phone 375, story shelf, still layout. No console errors.
- Server note (see below too): the first `http-server` (PID 20720) never actually stopped, so a second start fails with a port conflict. The site is still served on 5173.

## Milestones 4–10, built with drawn placeholders (images blocked, see below)

**Higgsfield generation did not happen.** I quoted the master can (gpt_image_2_6, 2k, high quality,
transparent background = 2 credits per image; 2 variants = 4 credits). Claude Code's permission check
blocked the spend while you were away, so **0 credits used**. Everything below runs on CSS-drawn
cans and hand-drawn SVG fruit (`img/ph/*.svg`), built so the real images drop in later:
- fruit/ice: change `art()` at the top of `script.js` to point at `img/fruit/<name>.webp`;
- cans: replace the inside of `.can__body` in `bodyHTML()` with the can photo (label stays in code).

Prompts ready to run once you approve (log them here when used):
- Master can: "Studio product photograph of a single 330 ml slim aluminium drink can standing upright,
  front view, camera very slightly above eye level so the top rim shows as a thin ellipse. The can body
  is painted matte pure white with absolutely no text, no logo, no graphics, no print of any kind.
  Brushed silver aluminium lid with a ring-pull tab, brushed silver necked shoulder and silver base rim.
  Soft large softbox light from the left, one clean vertical specular highlight stripe on the left third,
  gentle shadow falling off on the right edge so it reads clearly as a cylinder. Crisp clean edges, whole
  can in frame with a little space around it, centred. Transparent background, no shadow, no reflection, no props."
  Matte WHITE body on purpose: colour layers multiplied over white keep the photo's shading.

What was added:
- **Per-flavour takeover (M4):** giant fruit word behind the cans, a darker shade of the background
  (`color-mix`), fitted by measuring `scrollWidth` (70% of the width desktop, 94% phone), capped in
  height so short words ("LIME") don't get huge, kept below the copy. Letters ripple out/in, direction
  follows the scroll. A soft light pool behind the front can. Browser address-bar colour (`theme-color`) follows the flavour.
- **Fizz (M5):** canvas bubbles: thin outlined circles with a small highlight, normal blending, slight
  side-to-side wobble, speed up as they rise. `data-fizz` sets amount and speed. Cap 110 desktop / 40 phone,
  canvas at max 2x pixel density. When the section ends, spawning stops and live bubbles fade out fast, then the loop stops.
- **Fruit and ice (M6):** 8 slots desktop / 5 phone (3 below 360 px), each with idle bob + wobble, a smoothed
  parallax shift and a staggered spin-out/spin-in swap. Slot tops are kept below the nav.
- **Rings taken apart (M7):** first 14% of the pin. The front can is split into 4 horizontal strips (lid, upper label,
  lower label, base) with `clip-path: inset()`. They lift upward from a fixed base (so nothing lands on the picker),
  a liquid column shows in the gaps, the other cans and fruit fade away, and 4 captions appear on the right.
  Follows the scroll smoothly (like scrub: 1), then reassembles before the first turn.
  Changed from the plan: no rotationX tilt. Tilting a flat photo strip back looks like a card, not a cylinder.
- **Spin illusion:** a light sweep crosses the label of the can arriving at the front.
- **Loader, nav, logo (M8):** loader 0→88, waits for fonts + page load (max 5 s), →100, two panels split.
  Once per visit, never for reduce motion, CSS failsafe at 8 s. Logo "swıvel" with a drawn ring-pull as the
  dot of the i (nav, loader, favicon). Nav hides scrolling down, returns scrolling up, near the top or on keyboard focus.
- **Rest of the page (M9):** Story (headline rises line by line from a mask, row of six cans, rolling-label
  magnetic button), Numbers (count up), "All six, side by side" list (a can in the row's colour follows the
  cursor on desktop), Find it near you (8 sample shops in Metro Manila, Pampanga, Cebu with an area filter),
  footer (wordmark letters rise one by one, credit line).
- **Reduce motion / no JS (M10):** no loader, no pin, the 6 flavours as full-width colour blocks with their can.
  The store filter still works. Checked with Chrome's real `--force-prefers-reduced-motion` flag.
  Test switch: add `?still` to the URL to preview this layout.

Bugs found and fixed:
4. Intro rings spread down onto the picker, and the last caption fell off-screen → rings lift upward from a fixed base.
5. Captions on the left side ran into the copy → all captions on the right.
6. Phone: captions collided with the copy during the intro → on phones the copy fades out while the can is apart.
7. Phone: fruit slots overlapped the picker and the side cans → new phone slot map; corner slots dropped below 360 px.
8. Phone: story text clipped on the right. Cause: a `1fr` grid column grows to its content's minimum width
   (6 cans = 382 px). Fix: `minmax(0, 1fr)` + smaller cans on phones.
9. Story headline left the top-right empty → headline spans the full width, copy and cans share the row below.
10. Footer outlined wordmark showed stray lines inside the "e". Cause: `-webkit-text-stroke` draws a
    variable font's overlapping contours. Fix: solid wordmark.
11. Transparent nav sat on top of body text in the cream sections → after the turntable it gets a solid fill
    (cream over cream sections, dark over dark ones), with dark/cream ink to match.
12. Still layout: the fixed nav floated over the flavour text → without the turntable the nav scrolls away with the page.
13. "All six, side by side" left a one-word last line → `text-wrap: balance` on headings.
14. Contrast flag on the flavour number (`opacity: .7` on cream over cherry) → opacity removed.
    All six background/ink pairs pass AA: 6.65–10.46 : 1.
15. GSAP was overwriting the caption positions I set by hand in `transform` → captions positioned with left/top, GSAP owns transform.

Checked:
- Chrome desktop (1280 x 551 viewport), 375 x 667 and 320 x 568 (via `tests/frame.html`), no console errors on a full scroll.
- Rapid scroll jumps (6 jumps, 120 ms apart): ends with exactly one copy block visible, and picker, colour and word agree.
- Picker click scrolls to the flavour; store filter shows the right shops.

Known limits / not done:
- ~~No real images yet~~ Done: can photo + fruit/ice cut-outs (see below).
- **Not deployed.** dist/ is built (`sh build.sh`); the Netlify deploy waits for you.
- **Firefox is not installed** on this PC, so the Firefox check is still to do. **iPhone Safari: checked by you, okay.**
- Chrome on this PC won't resize its window; headless Chrome keeps a wider layout viewport, so phone checks rely on the iframe page.
- Performance pass done (Lighthouse, see below).
- Lifestyle photos (plan section 5) not placed; the story uses the row of cans instead.

### Fruit and ice cut-outs (done)
- 4 Seedream 5.5 sprite sheets (2x2 grid each, 1.5 credits each = **6 credits**). Credits left: **1**.
  - Sheet 1, cherry + lime: job c74ec589-9c7e-423e-be5b-89ed5a977778
  - Sheet 2, grape + peach: job 24efb31d-02a7-4a54-9527-c105355e63c1
  - Sheet 3, pineapple + blueberry: job 9ab559f7-98bd-45eb-84f6-52d8d8c472d4
  - Sheet 4, ice: job 1aadcffd-03cf-4c59-902f-4a962fe81f82
  - Prompt pattern: "Product photography sprite sheet: four separate objects arranged in a 2x2 grid with wide empty space between them, none touching... soft studio light from the left... Transparent background, no shadows, no surface, no text."
  - One sheet = 4 pieces for the price of one image. The sheets are kept in `img/src/`.
- Cut with a scratchpad script: split into quadrants, trim, 320 px WebP (q85). It warns if a piece touches the quadrant edge; none did.
- **Fix:** sheet 3 came back on opaque white even though transparent was asked for. Keyed it out with a flood fill from the border (only neutral near-white pixels, so the yellow pineapple stays), plus a seed for the hole in the pineapple ring, and an edge fade against a white fringe. Checked every cut-out on its flavour colour: no fringe.
- 15 files in `img/fruit/`, 332 KB total: each fruit as a whole piece and a cut piece (cherry-half, lime-slice, grape-pair, peach-half, pineapple-ring, blueberry-one), plus ice, ice-2, ice-chip.
- Slots: every 3rd slot is ice (a different cube each), and the rest alternate whole and cut fruit.
- Removed the SVG placeholders (`img/ph/`).
- Checked: desktop Cherry and Peach, phone 375. No console errors.
- **Fix (320 x 568):** the grape bunch and pineapple chunk sat on the "330 ml · kcal · ₱65" line, because the copy wraps to more lines on short phones. On phones the upper floating spots now start below the measured copy block (the same measurement the giant word uses). Re-checked 320 (Grape, Pineapple) and 375: clear, no console errors.
- **Fix (phone intro):** at 320 the last caption ended 5 px above the picker. On phones the picker now fades out with the copy while the can is apart and comes back with it. It uses autoAlpha, so the hidden buttons can't be tapped or focused. Checked at 320: the picker is hidden mid-intro, back after it, and back after scrolling to the top. The desktop picker stays visible.

### dist/ build for Netlify (done, not deployed)
- `sh build.sh` rebuilds `dist/` from scratch: index.html, styles.css, script.js, fonts/ (with the OFL licences), vendor/ (with the Lenis licence), img/can.webp, img/favicon.svg, img/fruit/.
- Left out: img/src (the full-size generated originals), tests/, WORKLOG.md, .impeccable/.
- **865 KB** in total, 30 files.
- Checked: every file the HTML, CSS and JS point to exists in dist. Served dist on its own and loaded it: 29 requests, no failures, fonts loaded, turntable working, no console errors.
- Netlify settings: no build command; publish directory `dist`. Or drag the dist folder onto Netlify Drop.
- Re-run `sh build.sh` after any change, before deploying.

### Finishing pass
- **Removed** the footer line "Swivel is a made-up brand for a portfolio project. Images generated with Higgsfield." (your request), and its style.
- **Variant B** of the can downloaded to `img/src/can-master-b.png` (kept as an original, not used).
- **1440 x 900 check** (through tests/frame.html, since Chrome here won't resize). Turntable, intro, Pineapple, numbers, menu, Find it and footer all fine.
  - **Fix:** in Story, a big empty gap sat between the headline and the text. The shelf box was a fixed 520 px tall around 290 px cans, and the text sits at the bottom of the row. The shelf is now as tall as its cans (+24 px).
- **Fix (found by Lighthouse):** the story shelf cans were squashed sideways (86 px wide instead of 103 px), because six cans didn't fit the row and flexbox shrank them. They are now `flex: none` and slightly smaller (desktop 15vw/17.5vw, phone 27vw/31vw). Measured at 1440, 1024, 768, 375 and 320: all fit, and every can is the true 0.413 shape.
- **Link preview:** `img/og.jpg`, a 1200 x 630 screenshot of the Black Cherry turntable (60 KB), plus og:/twitter: tags.
  - Headless Chrome's own screenshot caught the loader (frozen at 88), so I drove headless Chrome through DevTools with a scratchpad script instead.
  - **To do after deploy:** Facebook/Messenger need the full address in og:image (e.g. https://<site>.netlify.app/img/og.jpg). Slack, Discord and iMessage cope with the relative one.
- **Lighthouse on the dist build** (local server):
  - Desktop: Performance 97, Accessibility 100, Best Practices 100, SEO 100.
  - Mobile (simulated slow phone, 4x CPU): Performance 67, others 100. LCP 4.7 s.
  - Why mobile is 67:
    - The front-can image loads in 15 ms but waits ~4.2 s to show, because the intro loader covers the page. It has a fixed minimum of about 2.6 s (count 1.2 s + 0.35 s + panels 0.9 s), longer on a slow CPU. That's the design, shown once per visit.
    - Part of the rest is the local test server: no compression, no-store headers. Netlify compresses and caches, so live numbers will be better.
  - Left alone (minor): images without width/height attributes (they sit in absolutely positioned slots, CLS is 0); the can photo is larger than phones need (25 KB); the logo's "swıvel" with a dotless i doesn't match its label "Swivel, back to top" (a false alarm for voice control, which matches "swivel").
- **Not done:**
  - Lifestyle photos: 1 credit left and one image costs 1.5. They need more credits.
  - Firefox: not installed here. Installing it is a download, which needs your OK.

### Deployed to Netlify (2026-12-16)
- Site: **https://swivel-sparkling.netlify.app** (admin: https://app.netlify.com/projects/swivel-sparkling, site ID 0d0f25d0-7727-48f0-973c-927b25635734).
- Deployed with the Netlify CLI (already logged in on this PC): `sh build.sh` then `netlify deploy --dir dist --prod --site 0d0f25d0-7727-48f0-973c-927b25635734`.
- og:image and og:url now use the full live address.
- Checked live:
  - every asset 200, and tests/, WORKLOG.md and img/src 404 (not shipped);
  - Brotli compression on;
  - turntable working, no console errors.
- Netlify adds two things to the served HTML on the free plan:
  - an HTML comment, invisible;
  - a "Powered by Netlify" badge script (`/.netlify/scripts/hud?variant=public`), which visitors see bottom-right.
  These are not in our files.
- Lifestyle photos and Firefox skipped (your call).

### Lifestyle photo (deployed 2026-12-16)
- Made with **Canva's AI image generator** (no Higgsfield credits). Two options were made; you picked the street one.
  - Canva media MAHd1uVrWTU.
  - Exported through a one-photo design (DAHd1nWNDTk) to get a full-size file: 1200 x 630.
  - Original: `img/src/life-street.png`. Site copy: `img/life-street.webp` (44 KB).
  - The other option (three cans on a store counter) is Canva media MAHd1mz09wM, unused.
- Story layout:
  - Desktop: headline, then the text on the left and the photo on the right; the row of six cans now spans the full width underneath.
  - Phone: text, photo, cans.
- The photo lazy-loads (it is far down the page), has width/height set (no layout jump) and alt text.
- build.sh now copies it. Previewed at 1440 and 375, no console errors.

### Phone swipe on the turntable, nav order (deployed 2026-12-20)
- Sideways swipe on the turntable now changes flavour on phones (same recipe as your other site, adapted).
  - `styles.css`: `touch-action: pan-y` on `.js-turn .turn__stage`, so vertical scroll stays native.
  - `script.js`: touch handlers on the stage. A swipe only counts inside the pin; after 8 px the axis locks to the bigger of dx and dy.
  - While dragging, the page scrolls with the finger: 60% of the screen width = one flavour, at most one flavour either way.
  - On release: over 40 px goes to the next (swipe left) or previous (swipe right) flavour; shorter snaps back to the nearest.
  - Flavour positions come from `flavourY(k)`, shared with the 01-06 picker (`goToFlavour(k)`). Not the recipe's `index / lastIndex`: the first 14% of the pin is the intro.
- Fixes after your iPhone check:
  1. A swipe needed a long drag. The drag followed the finger 1:1, but one flavour is about one screen height of scroll. Also Lenis could skip the release scroll (its target was stale after the drag). Fix: the scaling above, and the release uses native smooth scroll, not Lenis.
  2. The 01-06 picker vanished while swiping right on flavour 01: the drag reached back into the intro, which hides the picker on phones. Fix: the drag never goes back into the intro.
- Nav order now matches the page: Flavours, Story, Find it. Story is still hidden below 360 px (`.nav__story`).
- Not yet checked on a real phone after the fixes; touch can't be tested from here.
