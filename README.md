# Muhammad Ans — portfolio website

Dark navy and teal one-page portfolio with 9 service pages, a privacy page, a 7-step service plan builder and a light/dark theme.

## Run the site

Use Node.js 24 or later. From this folder run `node server.mjs`, then open [the local website](http://127.0.0.1:4327/). On Windows you can also double-click `Start website.cmd`. Keep the server running while using the site.

## Edit the content

All copy lives in `content.mjs`: name, contact details, headline, stats, services, specialties, planner options, software and payers, and FAQs. After editing it, rebuild the pages:

```
node tools/build.mjs
```

The build rewrites every page in `site/`. Don't hand-edit the generated `.html` files: the next build replaces them. Styles are in `site/assets/site.css` and behaviour in `site/assets/site.js`.

## Add the photos

The site uses two photos, saved in `site/assets` (`.jpg`, `.png` or `.webp`):

- `muhammad-ans-hero.jpg`: vertical 4:5 portrait on a dark background, shown at the top of the homepage. The page fades its left and bottom edges into the background.
- `muhammad-ans-about.jpg`: horizontal 5:4 photo, shown in the About Me card. If it's missing, the card uses the hero photo.

Then run `node tools/build.mjs` and restart the server. Until a photo exists, the site shows the "MA." monogram.

## Logo

The logo files are in `brand/`:

- `muhammad-ans-logo.svg` / `.png`: navy and teal, for light backgrounds.
- `muhammad-ans-logo-white.svg` / `.png`: white and teal, for dark backgrounds.
- `muhammad-ans-app-icon.svg` / `.png`: rounded navy square, for profile pictures and app icons.

The PNGs have transparent backgrounds. Use the SVGs for print, since they stay sharp at any size. On the website the logo is built into the header and footer (`logoMark` in `tools/build.mjs`), and `site/assets/mark.svg` is the browser-tab icon.

## Receive inquiries

The plan builder sends inquiries to `POST /api/inquiries`. The server validates them against the ids in `content.mjs` and saves them in SQLite. To read them, run `node server.mjs inbox`. If the site is hosted as plain static files without this server, the form falls back to opening the visitor's email app with the plan details addressed to the business email.

## Deploy

Run `node server.mjs` as a persistent Node.js service behind an HTTPS reverse proxy that forwards the original Host header.

| Setting | Purpose |
|---|---|
| HOST | Defaults to 127.0.0.1. Set to 0.0.0.0 for a host that routes traffic to a container. |
| PORT | Listening port. Defaults to 4327. |
| DATA_DIR | Directory for the SQLite database. Defaults to `private` beside the server. Use a persistent volume outside the public site folder. |

The practice photos are illustrative and are labelled as such on the site.
