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

The plan builder sends each request to `POST /api/inquiries`.

**On Vercel (the live site):** `api/inquiries.js` validates the request against the ids in `content.mjs` and saves it as a row in the Supabase table `service_plan_requests`. It then emails it to two inboxes (`CLIENT_EMAIL` and `ZOHO_EMAIL`), with Reply-To set to the visitor, and sends the visitor a confirmation. A hidden `website` field catches spam bots. If the form isn't configured, or both saving and email fail, it answers 503 and the page opens the visitor's email app with the plan details addressed to the business email.

To read requests, open the Supabase dashboard: Table Editor > `service_plan_requests`.

**Locally:** `node server.mjs` handles the same form and saves requests in SQLite instead. To read them, run `node server.mjs inbox`.

## Deploy on Vercel

1. **Supabase:** create a project, open SQL Editor, paste `supabase/schema.sql` and run it. It creates the table and locks it so only the server function can read or write it.
2. **Vercel:** import this GitHub repo with Root Directory `./` and Application Preset "Other". `vercel.json` builds the pages (`node tools/build.mjs`) and serves the `site` folder. `api/inquiries.js` becomes the form endpoint.
3. **Environment variables** (Project Settings > Environment Variables). Never put these in the repo:

| Variable | Value |
|---|---|
| `SUPABASE_URL` | Supabase > Project Settings > API > Project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase > Project Settings > API Keys > `service_role` / secret key. Server-side only. |
| `ZOHO_EMAIL` | The sending mailbox: `info@muhammadanss.com` |
| `ZOHO_APP_PASSWORD` | Zoho Mail > My Account > Security > App Passwords |
| `CLIENT_EMAIL` | The second inbox that gets a copy of every request |
| `SMTP_HOST` | Optional. Defaults to `smtp.zoho.com`. Paid domain mailboxes use `smtppro.zoho.com`, and other data centres end in `.in` or `.eu`. The setup check below tells you which one works. |
| `SMTP_PORT` | Optional. Defaults to `587`. Use `465` for SSL. |

4. Redeploy after adding or changing variables; they only reach new deployments.
5. **Check:** open `https://<your-domain>/api/inquiries?check` in a browser. It tests the Supabase key and the Zoho login without saving a row or sending an email, and it never shows the secrets. `"ready": true` means everything works. Otherwise each part says what to fix: a missing variable, the wrong Supabase key type, a refused Zoho login, or the `SMTP_HOST` to add for your Zoho region. Then send a test plan from the site.

The local server (`node server.mjs`) also supports `HOST`, `PORT` and `DATA_DIR`, the folder for its SQLite database, which defaults to `private`.

The practice photos are illustrative and are labelled as such on the site.
