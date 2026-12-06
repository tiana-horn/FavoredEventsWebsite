# Favored Events: Website Build Brief

Hand this file and the `images/` folder to Claude Code. The clickable design is on the Design canvas (the owner has the link); this brief is the written spec that matches it. Every interaction described below works in the canvas's Play mode, so use it as the reference.

## Goal
A fun, mobile-first marketing site for **Favored Events**, an event decor and styling business (backdrops, balloon garlands, florals, tablescapes, marquee letters, custom signage and stickers). The one conversion that matters is the **inquiry form**, so every page funnels to "Let's plan it".

## Suggested stack
Static site, no backend. Astro or plain HTML/CSS/vanilla JS (small islands for the interactive bits). The form posts straight to Formspree.

## Brand
- **Logo:** `images/favored-events-logo.png` (transparent PNG, black). Invert to white on the black footer (`filter: invert(1)`) or export a white version.
- **Colors**
  | Token | Hex | Use |
  |---|---|---|
  | ink | `#141414` | Text, primary buttons, dark sections |
  | cream | `#FFF7F2` | Page background |
  | blush | `#F7D3DB` | Feature bands, highlights, offset shadows |
  | gold | `#C99A3D` | Accents, sparkles, active states (decorative only, not small text) |
  | gold-text | `#7A5612` | Small gold-colored text (passes 4.5:1 on cream) |
  | muted | `#5A5350` | Body copy |
  | line | `#E6D9D2` | Borders |
- **Type** (Google Fonts), echoing the two halves of the logo:
  - Display: **Archivo** 900 italic, uppercase, tight tracking (like "EVENTS").
  - Accent: **Bodoni Moda** italic (like "favored"), used for one or two words inside headlines: "What are we *celebrating?*"
  - Body: **Inter** 400 to 700.
- **Motifs:** a four-point gold sparkle (✦) as the bullet/divider, pill buttons with a hover lift and gold offset shadow, an arched hero photo frame, polaroid-style tilted photos that straighten on hover, and a scrolling marquee of event types.
- Accessibility: text contrast 4.5:1+, tap targets 44px+, visible focus ring (3px gold-text outline), and respect `prefers-reduced-motion` (stop the slideshow, marquee and hover motion).

## Sitemap
| Page | Path | Purpose |
|---|---|---|
| Home | `/` | Slideshow hero, occasion picker, recent work, process, reviews, CTA |
| Portfolio | `/portfolio` | Filterable masonry grid + lightbox |
| Services | `/services` | Occasion tabs, add-on builder, FAQ |
| About | `/about` | Story, flip-card fun facts, signature details |
| Inquire | `/inquire` | 4-step inquiry form |

**Header (all pages):** sticky, translucent cream with blur; logo left, nav (Home, Portfolio, Services, About) with a gold underline on the active page, "Let's plan it →" button right. Under 820px the nav becomes a round menu button that opens a full-screen black menu with big display-type links.
**Footer:** black; white logo + tagline, Explore links, "Say hi" (`tiana.horn@gmail.com`, Start an inquiry), Follow along (`[Instagram] [TikTok] [Facebook] [Pinterest]`).

## Interactions (build these exactly)

### Home
1. **Hero slideshow:** five photos crossfade every 4.5s (`23, 14, 19, 10, 09`), with arrows and pill dots (the active dot stretches). Pause on hover/focus and when reduced motion is on; swipe on touch. The headline's highlighted word swaps with each slide: "Your **baby shower / milestone birthday / proposal / graduation / 30th** deserves to be *favored.*" A rotated gold "Now booking [YEAR]" badge sits on the photo. Stats row: `[X]+ events styled`, `[X] years`, `100% setup & breakdown`.
2. **Marquee:** an endlessly scrolling black band of event types with gold sparkles.
3. **"What are we celebrating?" picker:** chips for Graduations, Birthdays, Baby Showers, Proposals, Weddings. Clicking swaps three tilted polaroid photos, a title, a blurb and a "Plan mine" button (link to `/inquire?type=<slug>`).
   - Graduations: `03, 10, 02` · Birthdays: `09, 14, 16` · Baby Showers: `22, 20, 17` · Proposals: `18, 19, 07` · Weddings: `05, 15, 13`
4. **Fresh off the floor:** an uneven bento grid (`20` 2×2, `18` tall, `04`, `15`, `09` tall, `21` wide, `12`) with category pills and hover zoom, linking to the Portfolio.
5. **How the magic happens:** black section, four clickable step buttons; the selected step fills a big gold card with its number, title and description.
6. **Reviews carousel:** a large italic quote, arrows and dots (placeholders until there are real reviews).
7. **CTA card:** blush card with photo `19`, "Got a date? Let's make it iconic."

### Portfolio
- Filter chips with live counts: All, Graduations, Birthdays, Baby Showers, Proposals & Weddings. Read and write `?category=` in the URL.
- **Masonry** grid (CSS columns: 3 desktop, 2 tablet, 1 to 2 mobile) keeping each photo's real aspect ratio, category pill on each, hover zoom.
- **Lightbox:** dark overlay, large image, previous/next, close (×), Esc, arrow keys, swipe, an "n / total" counter, category pill, caption, and an "I want this look" button → `/inquire`. Trap focus inside and return it to the tile on close. Navigation stays within the current filter.

### Services
- **Occasion tabs** (Graduations, Birthdays, Baby Showers, Proposals, Weddings) swap one big bordered panel: photo, script title, description, 3 sparkle bullets, "Packages from [PRICE]", and a "Plan this" button.
- **Add the extras:** toggle chips (Balloon garland, Draped backdrop, Floral centerpieces, Custom signage, Marquee letters, Photo backdrop, Printed menus & programs, Custom stickers & labels, Candlelight & lamps). A black summary card shows the live count, the list and a "Clear all" link. "Add to my inquiry" goes to `/inquire?addons=<comma list>`, and the form preselects them.
- **FAQ accordion:** one open at a time, with `aria-expanded`.

### About
- Polaroid collage (`07`, `22`, `11`) next to "The heart behind *favored*", with `[YOUR STORY]` copy and buttons.
- A marquee of values: Thoughtful · Detail-obsessed · On time · Stress-free · Totally you.
- **Get to know me:** three tilted cards that flip open on click to reveal a fun-fact answer (placeholders).
- Signature touches: `17` custom stickers & labels, `12` personalized programs & menus, `13` statement florals.

## The inquiry form: Formspree, as a 4-step quiz

**Endpoint:** `https://formspree.io/f/xwlbkopb` (method `POST`)

Build it as **one** `<form>`. The steps only show and hide parts of it, so everything posts together. A gold progress bar and clickable step pills ("1. Occasion, 2. Details, 3. Vibe, 4. You") sit on top.

| Step | Label | `name` | Type | Required |
|---|---|---|---|---|
| 1 Occasion | Photo tiles: Graduation, Birthday, Baby shower, Proposal, Wedding, Something else | `event_type` | radio group styled as image cards with a gold check | yes |
| 2 Details | Event date | `event_date` | date (min = today) | yes |
| | Guest count | `guest_count` | select: Under 25, 25-50, 51-100, 101-150, 150+ | no |
| | Venue & city | `venue` | text | no |
| | Estimated budget | `budget` | select: `[RANGES]`, Not sure yet | no |
| 3 Vibe | What do you want in the mix? | `services` | checkbox chips (same `name` on each): Backdrop & draping, Balloon garland, Centerpieces & florals, Tablescape & linens, Custom signage, Marquee letters, Printed menus & programs, Full-service styling | no |
| | Your colors | `colors` | checkbox swatches: Blush, Gold, Black, White, Sage, Lavender, Orange, Red (each with an accessible name) | no |
| | Theme in a few words | `theme` | text | no |
| | Inspiration link | `inspiration_link` | url | no |
| | Anything else? | `message` | textarea | no |
| 4 You | Full name | `name` | text | yes |
| | Email | `email` | email | yes |
| | Phone | `phone` | tel | no |
| | How did you find us? | `referral` | select: Instagram, TikTok, Facebook, Friend or family, Google, Other | no |
| hidden | honeypot | `_gotcha` | text, visually hidden, `tabindex="-1"`, `autocomplete="off"` | must stay empty |
| hidden | subject | `_subject` | `New inquiry from Favored Events website` | |

### Behavior
- **Next** validates the current step only. Step 1 shows "Pick one to keep going" if no occasion is chosen. Step 2 needs a date that is not in the past. Step 4 needs a name and a valid email. Show inline errors (red border plus a message linked by `aria-describedby`) and focus the first invalid field.
- **Back** keeps everything entered. Step pills let people jump back to finished steps.
- Step 4 shows a dashed "Your event:" summary (occasion · number of extras · colors).
- Prefill from the URL: `?type=` selects the occasion and `?addons=` checks the extras.
- **Send:** `fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })`. Disable the button and show "Sending…" while waiting.
  - On success: replace the card with a celebration panel (gold sparkles, "Thank you — we got your inquiry", the summary pill, "We reply within 3 business days.", "Back to home" and "Start another"). Move focus to the heading.
  - On failure: show above the Send button, keeping all input: "Your message was not sent. Please try again, or email me at tiana.horn@gmail.com".
- Keep `action` and `method` on the `<form>` so it still submits without JavaScript. Without JS, show all steps stacked.
- Sidebar (desktop): arched photo `22`, "What happens next" (We review your details → We reply within 3 business days → We schedule a consultation → You receive a look-book and quote), and "Prefer email? tiana.horn@gmail.com".
- Formspree asks the owner to confirm the email address on the first submission, so send one test after deploying.

### Starter snippet
```html
<form id="inquiry" action="https://formspree.io/f/xwlbkopb" method="POST" novalidate>
  <fieldset data-step="1">…event_type radio tiles…</fieldset>
  <fieldset data-step="2" hidden>…</fieldset>
  <fieldset data-step="3" hidden>…</fieldset>
  <fieldset data-step="4" hidden>…</fieldset>
  <input type="text" name="_gotcha" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">
  <input type="hidden" name="_subject" value="New inquiry from Favored Events website">
  <div id="form-error" role="alert" hidden>Your message was not sent. Please try again, or email me at tiana.horn@gmail.com</div>
</form>
<div id="form-success" hidden tabindex="-1">…</div>
<script>
const form = document.getElementById('inquiry');
async function send() {
  const btn = form.querySelector('[data-send]');
  const err = document.getElementById('form-error');
  err.hidden = true; btn.disabled = true; btn.textContent = 'Sending…';
  try {
    const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error();
    form.hidden = true;
    const ok = document.getElementById('form-success'); ok.hidden = false; ok.focus();
  } catch (_) {
    err.hidden = false; btn.disabled = false; btn.textContent = 'Send it ✦';
  }
}
</script>
```

## Image map (`images/`)
Resized to 1400px max. Use the alt text below and generate `srcset` sizes (400 / 800 / 1400) plus WebP/AVIF at build time. Keep portfolio items in one JSON file (`src`, `category`, `alt`, optional `title`/`venue`) that drives the Portfolio, Home picker and bento grid.

| File | Category | Alt text |
|---|---|---|
| `favored-events-logo.png` | brand | Favored Events |
| `01-pink-lab-flowers-beakers.jpg` | Graduations | Pink roses and carnations in lab beakers and test tubes |
| `02-graduation-diploma-table.jpg` | Graduations | Diploma-style place settings on a lavender graduation table |
| `03-math-theme-backdrop-centerpiece.jpg` | Graduations | Pink draped backdrop with a white floral column and math-paper centerpiece |
| `04-math-theme-tablescape.jpg` | Graduations | Math-themed tablescape with pink notebook pages and gold chargers |
| `05-wedding-menu-green-table.jpg` | Proposals & Weddings | Wedding menu card with a gold wax seal on a green tablecloth |
| `06-born-to-ball-sign.jpg` | Baby Showers | White script sign reading Born to Ball on black drape |
| `07-sage-drape-photo-backdrop.jpg` | Proposals & Weddings | Sage green draped photo backdrop with white florals |
| `08-pink-rose-urn-arrangement.jpg` | Proposals & Weddings | Pink and white flowers in a white urn vase |
| `09-vinyl-record-wall-30th.jpg` | Birthdays | Vinyl record wall with gold drape for a 30th birthday |
| `10-graduation-caps-balloon-garland.jpg` | Graduations | Graduation caps hanging from the ceiling beside a purple balloon garland |
| `11-50th-lampshade-candle.jpg` | Birthdays | Candle lampshade printed with a 50th birthday monogram |
| `12-50th-half-circle-program.jpg` | Birthdays | Half-circle printed program on a gold charger |
| `13-tall-hydrangea-centerpiece.jpg` | Birthdays | Tall white hydrangea centerpiece on a green table |
| `14-sweetheart-table-gold-thrones.jpg` | Birthdays | Sweetheart table with two gold throne chairs and green drape |
| `15-green-gold-table-setting.jpg` | Birthdays | Green and gold table setting with napkin ties |
| `16-long-table-ivy-centerpieces.jpg` | Birthdays | Long table with ivy and white floral centerpieces |
| `17-born-to-ball-chair-sticker.jpg` | Baby Showers | Custom Born to Ball basketball sticker on a black chair |
| `18-marry-me-marquee-letters.jpg` | Proposals & Weddings | Giant light-up Marry Me letters with red heart balloons |
| `19-pink-heart-proposal-backdrop.jpg` | Proposals & Weddings | Couple inside a pink draped heart backdrop framed by white roses |
| `20-basketball-shower-long-table.jpg` | Baby Showers | Long black and gold table with basketball details and orange glassware |
| `21-basketball-shower-place-setting.jpg` | Baby Showers | Black and gold place setting with a Born to Ball menu card |
| `22-basketball-centerpiece.jpg` | Baby Showers | Painted basketball centerpiece with orange florals |
| `23-basketball-tablescape-outdoor.jpg` | Baby Showers | Outdoor basketball-themed tablescape with orange goblets |

Categories are inferred from the photos, so confirm them with the owner. Several photos show real clients' names or faces (diplomas, menus, stickers, signs, the two proposal photos). Confirm permission before launch, or crop or blur those details.

## SEO and performance
- One H1 per page, a unique `<title>` and meta description, and an Open Graph image (`14` or `20`).
- `LocalBusiness` JSON-LD once the service area and socials are final.
- Lazy-load everything below the hero, set `width`/`height` to prevent layout shift, and preload the first hero image.

## Acceptance criteria
- All five pages match the canvas at 1280px and 390px, including every interaction listed above.
- The inquiry quiz validates each step, posts every field to Formspree, shows the success panel, and a filled honeypot is rejected.
- The slideshow, filters, lightbox, tabs, add-on builder, FAQ and flip cards all work with keyboard only, and motion stops under `prefers-reduced-motion`.
- Lighthouse 90+ for Performance, Accessibility and SEO on Home.
