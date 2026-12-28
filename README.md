# Nocturne Gala

Static website served from the repository root.

## Event cards

Edit `events-data.js` to add events or update dates, locations, images, descriptions, and ticket links. `/events/`, `/spring-gala/`, and `/end-of-summer-picnic/` all use this source through `events-render.js`.

Dates are `YYYY-MM-DD` in America/Vancouver. Events remain upcoming through their event day, then move into Past Events automatically. Set `past: true` to explicitly archive an event. Past-event pages show the nearest two upcoming events in date order, or an announcement message when there are none. Event detail content and its structured metadata remain in each page’s HTML.

## Share image (social previews)

Every page uses `images/share-default.jpg` (1200x630). To give a page its own image, for example a new event, add a 1200x630 JPG and change that page's `og:image` and `twitter:image` links in its HTML. Social apps do not run JavaScript, so this cannot follow `events-data.js` by itself: switch the links back to the default once the event has passed.

Preview from the repository root with `python3 -m http.server 8765`.

## Local generated files

Keep only website source and website assets in this repository. Save generated deliverables under `~/Documents/ChatGPT outputs/Nocturne Gala/`, organized by task. Keep the final selected versions and their editing materials; use temporary storage for drafts and test previews. Existing event photo/video collections stay in their event folders under `~/Documents/Ball/`. Do not recreate `outputs/` or `output/` inside this repository; both names remain ignored by Git as a precaution.
