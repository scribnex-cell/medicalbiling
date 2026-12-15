// Generates every page in /site from content.mjs.
// Run from the project folder:  node tools/build.mjs
import { writeFileSync, existsSync, readdirSync, unlinkSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import * as C from "../content.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const siteDir = join(root, "site");
const e = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const pad = n => String(n).padStart(2, "0");

// Photos: save them in site/assets and rebuild.
//   muhammad-ans-hero.(webp|jpg|png)       -> top of the homepage (dark theme, and light if there's no light photo)
//   muhammad-ans-hero-light.(webp|jpg|png) -> top of the homepage in the light theme (optional)
//   muhammad-ans-about.(webp|jpg|png)      -> About Me card (optional; without it the card shows the initials)
const findImg = base => ["webp", "jpg", "jpeg", "png", "avif"].map(x => `${base}.${x}`).find(f => existsSync(join(siteDir, "assets", f)));
const photo = findImg("muhammad-ans-hero") || findImg("muhammad-ans");
const lightPhoto = photo && findImg("muhammad-ans-hero-light");
const aboutOwn = findImg("muhammad-ans-about");
const aboutPhoto = aboutOwn;

/* ---------- Icons (24px stroke set) ---------- */
const icons = {
  "mail": '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  "phone": '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
  "whatsapp": '<path fill="currentColor" stroke="none" d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.47-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.18-1.42-.08-.12-.28-.2-.57-.34m-5.42 7.4h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88a9.82 9.82 0 0 1 6.99 2.9 9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88m8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89a11.82 11.82 0 0 0-3.48-8.41Z"/>',
  "arrow-up-right": '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
  "arrow-right": '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  "arrow-left": '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
  "check": '<path d="M20 6 9 17l-5-5"/>',
  "plus": '<path d="M5 12h14"/><path d="M12 5v14"/>',
  "x": '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  "shield": '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  "globe": '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
  "sun": '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
  "moon": '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  "menu": '<path d="M4 7h16M4 12h16M4 17h16"/>',
  "chevron-down": '<path d="m6 9 6 6 6-6"/>',
  "file-pen": '<path d="M12.5 22H18a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v9.5"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M13.38 15.63a1 1 0 1 0-3-3l-5.02 5.01a2 2 0 0 0-.5.86l-.84 2.87a.5.5 0 0 0 .62.62l2.87-.84a2 2 0 0 0 .86-.5z"/>',
  "file-text": '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8M16 13H8M16 17H8"/>',
  "heart-pulse": '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><path d="M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27"/>',
  "activity": '<path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/>',
  "brain": '<path d="M12 5a3 3 0 1 0-6 .13 4 4 0 0 0-2.52 5.77 4 4 0 0 0 .55 6.59A4 4 0 1 0 12 18Z"/><path d="M12 5a3 3 0 1 1 6 .13 4 4 0 0 1 2.52 5.77 4 4 0 0 1-.55 6.59A4 4 0 1 1 12 18Z"/><path d="M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4"/><path d="M17.6 6.5a3 3 0 0 0 .4-1.38M6 5.13a3 3 0 0 0 .4 1.37M3.48 10.9a4 4 0 0 1 .58-.4M19.94 10.5a4 4 0 0 1 .58.4M6 18a4 4 0 0 1-1.97-.52M19.97 17.48A4 4 0 0 1 18 18"/>',
  "headset": '<path d="M3 11h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5Zm0 0a9 9 0 1 1 18 0m0 0v5a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3Z"/><path d="M21 16v2a4 4 0 0 1-4 4h-5"/>',
  "receipt": '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 17.5v-11"/>',
  "folders": '<path d="M20 17a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3.9a2 2 0 0 1-1.69-.9l-.81-1.2a2 2 0 0 0-1.67-.9H8a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2Z"/><path d="M2 8v11a2 2 0 0 0 2 2h14"/>',
  "clipboard-check": '<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',
  "layout": '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
  "clock": '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  "calendar-check": '<path d="M8 2v4M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="m9 16 2 2 4-4"/>',
  "users": '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  "graduation": '<path d="M21.42 10.92a1 1 0 0 0-.02-1.84L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.83l8.57 3.91a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',
  "lock": '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  "message": '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  "sparkles": '<path d="M9.94 15.5A2 2 0 0 0 8.5 14.06l-6.14-1.58a.5.5 0 0 1 0-.96L8.5 9.94A2 2 0 0 0 9.94 8.5l1.58-6.14a.5.5 0 0 1 .96 0l1.58 6.14a2 2 0 0 0 1.44 1.44l6.14 1.58a.5.5 0 0 1 0 .96L15.5 14.06a2 2 0 0 0-1.44 1.44l-1.58 6.14a.5.5 0 0 1-.96 0z"/><path d="M20 3v4M22 5h-4"/>',
  "layers": '<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
  "bar-chart": '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9M13 17V5M8 17v-3"/>',
  "home": '<path d="M3 10a2 2 0 0 1 .71-1.53l7-6a2 2 0 0 1 2.58 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/>',
  "stethoscope": '<path d="M11 2v2M5 2v2M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1"/><path d="M8 15a6 6 0 0 0 12 0v-3"/><circle cx="20" cy="10" r="2"/>',
  "zap": '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
  "pill": '<path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/>',
  "target": '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  "bone": '<path d="M17 10c.7-.7 1.69 0 2.5 0a2.5 2.5 0 1 0 0-5 .5.5 0 0 1-.5-.5 2.5 2.5 0 1 0-5 0c0 .81.7 1.8 0 2.5l-7 7c-.7.7-1.69 0-2.5 0a2.5 2.5 0 0 0 0 5c.28 0 .5.22.5.5a2.5 2.5 0 1 0 5 0c0-.81-.7-1.8 0-2.5Z"/>',
  "person": '<circle cx="12" cy="5" r="1.6"/><path d="m9 20 3-6 3 6M6 8.5l6 1.8 6-1.8M12 10.3V14"/>',
  "more": '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
  "map-pin": '<path d="M20 10c0 5-5.54 10.19-7.4 11.8a1 1 0 0 1-1.2 0C9.54 20.19 4 15 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
  "copy": '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  "search": '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  "wallet": '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
  "percent": '<path d="M19 5 5 19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
  "repeat": '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
  "eye": '<path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0"/><circle cx="12" cy="12" r="3"/>',
  "award": '<path d="m15.48 12.89 1.52 9.11-5-3-5 3 1.52-9.11"/><circle cx="12" cy="8" r="6"/>',
  "monitor": '<rect width="20" height="14" x="2" y="3" rx="2"/><path d="M8 21h8M12 17v4"/>',
  "building": '<rect width="16" height="20" x="4" y="2" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/>',
  "link": '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  "send": '<path d="M14.54 21.69a.5.5 0 0 0 .94-.03l6.5-19a.5.5 0 0 0-.64-.63l-19 6.5a.5.5 0 0 0-.02.93l7.93 3.18a2 2 0 0 1 1.11 1.11z"/><path d="m21.85 2.15-10.94 10.94"/>',
  "info": '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  "help": '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01"/>',
  "trending-up": '<path d="M22 7 13.5 15.5l-5-5L2 17"/><path d="M16 7h6v6"/>',
  "file-code": '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="m10 12.5-2 2.5 2 2.5"/><path d="m14 12.5 2 2.5-2 2.5"/>',
};
const ic = (name, cls = "") => `<svg class="ic${cls ? " " + cls : ""}" aria-hidden="true" focusable="false"><use href="#i-${name}"/></svg>`;
const sprite = `<svg xmlns="http://www.w3.org/2000/svg" class="sprite" aria-hidden="true" focusable="false"><defs>${Object.entries(icons).map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24">${v}</symbol>`).join("")}</defs></svg>`;
const catLabel = id => C.categories.find(c => c.id === id).label;

/* ---------- Shared layout ---------- */
const navItems = [["about", "About Me"], ["services", "Services"], ["approach", "My Approach"], ["experience", "Experience"], ["faq", "FAQs"]];

function head({ title, description, path = "" }) {
  const url = `${C.site.url}/${path === "index.html" ? "" : path}`;
  const image = `${C.site.url}/assets/share-card.jpg`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${e(title)}</title>
<meta name="description" content="${e(description)}">
<meta name="theme-color" content="#0b111c">
<meta property="og:type" content="website">
<meta property="og:title" content="${e(title)}">
<meta property="og:description" content="${e(description)}">
<meta property="og:url" content="${url}">
<meta property="og:site_name" content="${e(C.site.name)}">
<meta property="og:image" content="${image}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${e(C.site.name)}, ${e(C.site.title)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${e(title)}">
<meta name="twitter:description" content="${e(description)}">
<meta name="twitter:image" content="${image}">
<link rel="canonical" href="${url}">
<link rel="icon" href="assets/mark.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap">
<script>(function(){var d=document.documentElement;d.classList.add("js");try{var t=localStorage.getItem("ma-theme");if(t==="light"||t==="dark")d.dataset.theme=t;}catch(_){}})();</script>
<link rel="stylesheet" href="assets/site.css">
<script defer src="assets/site.js"></script>
</head>`;
}

// The logo mark (brand/muhammad-ans-logo.svg). Letters use the text color, the bar uses the accent.
const logoMark = `<svg class="brand-mark" viewBox="0 0 180 130" aria-hidden="true" focusable="false"><path d="M0 0 42 0 83.5 55.33 66 78.67 30 30.67 30 130 0 130ZM138 0 180 0 180 130 150 130 150 30.67 75.5 130 40.5 130Z"/><path class="brand-bar" d="M124.5 82 150 82 150 106 106.5 106Z"/></svg>`;

function header(home) {
  const p = home ? "" : "index.html";
  return `<a class="skip" href="#main">Skip to content</a>
<div class="progress" aria-hidden="true"><span></span></div>
<header class="site-header">
  <div class="wrap nav-row">
    <a class="brand" href="${home ? "#top" : "index.html"}" aria-label="${e(C.site.name)} home">
      ${logoMark}
      <span class="brand-text"><b>${e(C.site.name)}</b><small>${e(C.site.tagline)}</small></span>
    </a>
    <nav class="main-nav" id="main-nav" aria-label="Main navigation">
      ${navItems.map(([id, label]) => `<a href="${p}#${id}" data-spy="${id}">${label}</a>`).join("\n      ")}
      <a class="nav-mobile-cta btn" href="${p}#plan">Build Your Service Plan ${ic("arrow-up-right")}</a>
    </nav>
    <div class="nav-tools">
      <button class="icon-btn theme-toggle" type="button" aria-label="Switch to light mode">${ic("sun", "i-sun")}${ic("moon", "i-moon")}</button>
      <a class="btn btn-sm btn-ghost nav-cta" href="${p}#contact" aria-label="Contact"><span>Contact</span> ${ic("mail")}</a>
      <a class="btn btn-sm nav-book" href="${p}#plan">Build Your Plan ${ic("arrow-up-right")}</a>
      <button class="icon-btn menu-toggle" type="button" aria-controls="main-nav" aria-expanded="false" aria-label="Open menu">${ic("menu", "i-menu")}${ic("x", "i-close")}</button>
    </div>
  </div>
</header>`;
}

function footer(home) {
  const p = home ? "" : "index.html";
  return `<footer class="site-footer">
  <div class="wrap footer-grid">
    <div class="footer-brand">
      <a class="brand" href="${p || "#top"}">${logoMark}<span class="brand-text"><b>${e(C.site.name)}</b><small>${e(C.site.tagline)}</small></span></a>
      <p>Independent professional support for U.S. healthcare practices. Based in Pakistan, working remotely.</p>
      <div class="footer-social">
        <a class="icon-btn" href="mailto:${C.site.email}" aria-label="Email">${ic("mail")}</a>
        <a class="icon-btn" href="tel:${C.site.phoneHref}" aria-label="Call">${ic("phone")}</a>
        <a class="icon-btn" href="${C.site.whatsapp}" target="_blank" rel="noopener" aria-label="WhatsApp">${ic("whatsapp")}</a>
      </div>
    </div>
    <div>
      <p class="footer-title">Explore</p>
      <ul>${navItems.map(([id, label]) => `<li><a href="${p}#${id}">${label}</a></li>`).join("")}<li><a href="${p}#plan">Build a plan</a></li></ul>
    </div>
    <div>
      <p class="footer-title">Services</p>
      <ul>${C.services.map(s => `<li><a href="service-${s.id}.html">${e(s.short)}</a></li>`).join("")}</ul>
    </div>
    <div>
      <p class="footer-title">Contact</p>
      <ul class="footer-contact">
        <li><a href="mailto:${C.site.email}">${ic("mail")} ${C.site.email}</a></li>
        <li><a href="tel:${C.site.phoneHref}">${ic("phone")} ${e(C.site.phone)}</a></li>
        <li><a href="${C.site.whatsapp}" target="_blank" rel="noopener">${ic("whatsapp")} WhatsApp chat</a></li>
        <li><span>${ic("map-pin")} Pakistan · Remote for U.S. practices</span></li>
      </ul>
    </div>
  </div>
  <div class="wrap footer-base">
    <p>© ${C.site.year} ${e(C.site.name)}. All rights reserved.</p>
    <p class="footer-fine">${ic("lock")} Not a patient-records portal. Please don’t send patient information through email or this website. <a href="privacy.html">Privacy notice</a></p>
  </div>
</footer>
<div class="floaters">
  <a class="float-wa" href="${C.site.whatsapp}" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">${ic("whatsapp")}</a>
  <a class="float-cta" href="${p}#contact">${ic("mail")}<span>Contact Now</span>${ic("arrow-up-right")}</a>
</div>
<div class="plan-tray" hidden>
  <div class="plan-tray-inner"><span class="tray-count"><b>0</b> services in your plan</span><a class="btn btn-sm" href="${p}#plan">Review plan ${ic("arrow-right")}</a></div>
</div>
<div class="toast" role="status" aria-live="polite"></div>
${sprite}`;
}

const page = ({ title, description, home = false, body, path }) =>
  `${head({ title, description, path })}
<body class="${home ? "home" : "subpage"}" data-services="${C.serviceIds.join(",")}">
${header(home)}
<main id="main">
${body}
</main>
${footer(home)}
</body>
</html>
`;

/* ---------- Home sections ---------- */
const monogram = (cls = "") => `<div class="monogram-art ${cls}" aria-hidden="true">
  <span class="ring r1"></span><span class="ring r2"></span><span class="ring r3"></span>
  <span class="orbit"><i></i></span>
  <span class="mono">${C.site.initials}<i>.</i></span>
</div>`;

// With a light-theme photo, both are in the page and CSS shows the one for the current theme.
// The light one is lazy, so visitors who stay in the default dark theme never download it.
const heroAlt = `${e(C.site.name)}, ${e(C.site.title)}`;
const portrait = !photo ? monogram("hero-mono")
  : !lightPhoto ? `<img class="hero-photo" src="assets/${photo}" alt="${heroAlt}" fetchpriority="high">`
  : `<img class="hero-photo hero-photo-dark" src="assets/${photo}" alt="${heroAlt}" fetchpriority="high">
    <img class="hero-photo hero-photo-light" src="assets/${lightPhoto}" alt="${heroAlt}" loading="lazy">`;
const heroClasses = `hero-visual ${photo ? "has-photo" : "no-photo"}${lightPhoto ? " has-light-photo" : ""}`;

const heroSection = `<section class="hero" id="top">
  <div class="hero-bg" aria-hidden="true"><span class="glow g1"></span><span class="glow g2"></span><span class="grid"></span></div>
  <div class="${heroClasses}">
    ${portrait}
    <div class="hero-caption" data-reveal>
      <p class="eyebrow">${e(C.site.name)}</p>
      <p>Independent expertise.<br>Personal commitment.</p>
    </div>
    <div class="float-card fc-1">${ic("shield")}<span><b>HIPAA certified</b><small>Confidentiality first</small></span></div>
    <div class="float-card fc-2">${ic("graduation")}<span><b>Pharm-D</b><small>Clinical foundation</small></span></div>
    <div class="float-card fc-3">${ic("globe")}<span><b>Remote</b><small>Supporting U.S. practices</small></span></div>
  </div>
  <div class="wrap hero-inner">
    <div class="hero-copy">
      <p class="kicker hero-in" style="--d:0"><span class="pulse-dot"></span>${e(C.hero.kicker[0])}<span class="sep">/</span>${e(C.hero.kicker[1])}</p>
      <p class="welcome hero-in" style="--d:1">${e(C.hero.welcome)}</p>
      <p class="hero-name hero-in" style="--d:2">${e(C.site.name)}</p>
      <h1 class="hero-in" style="--d:3">${e(C.hero.headlineLead)} <em>${e(C.hero.headlineAccent)}</em></h1>
      <p class="hero-intro hero-in" style="--d:4">${e(C.hero.intro)}</p>
      <div class="actions hero-in" style="--d:5">
        <a class="btn btn-lg" href="#plan">Build Your Service Plan ${ic("arrow-up-right")}</a>
        <a class="btn btn-lg btn-ghost" href="#services">Explore My Services ${ic("arrow-right")}</a>
      </div>
      <ul class="trust hero-in" style="--d:6">
        <li>${ic("shield")} ${e(C.hero.trust[0])}</li>
        <li>${ic("globe")} ${e(C.hero.trust[1])}</li>
      </ul>
    </div>
  </div>
  <div class="wrap hero-stats">
    ${C.stats.map((s, i) => `<div class="stat" data-reveal style="--i:${i}">
      <p class="stat-num"><span data-count="${s.value}">${s.value}</span><i>${s.suffix}</i></p>
      <p class="stat-label">${e(s.label)}${s.note ? `<small>${e(s.note)}</small>` : ""}</p>
    </div>`).join("\n    ")}
    <a class="stat-link" href="#about" data-reveal style="--i:3">A little more about me ${ic("arrow-right")}</a>
  </div>
</section>`;

const stripItems = C.experience.map(x => `<span class="strip-item">${ic(x.icon)}${e(x.label)}</span>`).join("");
const stripSection = `<section class="strip" aria-label="Experience across">
  <div class="wrap strip-inner">
    <p class="strip-label">Experience across</p>
    <div class="marquee"><div class="marquee-track"><div class="marquee-set">${stripItems}</div><div class="marquee-set" aria-hidden="true">${stripItems}</div></div></div>
  </div>
</section>`;

const pillars = [
  ["file-pen", "Clinical documentation", "Scribing, clinical notes & EHR records"],
  ["heart-pulse", "Care management", "CCM, RPM & BHI coordination"],
  ["receipt", "Revenue cycle", "Medical billing & medical coding"],
  ["layout", "Practice management", "Scheduling, prior auths & daily admin"],
];

// Where each kind of support sits in a practice's patient-to-payment cycle (About section).
const journey = [
  ["calendar-check", "Scheduling & intake", "Appointments, reminders and patient calls", "virtual-medical-assistance"],
  ["clipboard-check", "Eligibility & prior auth", "Coverage checked, PA requests tracked", "prior-authorization"],
  ["file-pen", "Clinical documentation", "Encounter notes and EHR updates", "medical-scribing"],
  ["file-code", "Medical coding", "ICD-10-CM, CPT and HCPCS codes", "medical-coding"],
  ["send", "Claims & billing", "Claims prepared, submitted and tracked", "medical-billing"],
  ["trending-up", "Payments & AR", "Posting, denials and follow-up", "medical-billing"],
];
const journeyBlock = `<div class="journey" data-reveal>
      <div class="journey-head">
        <p class="eyebrow">Where I fit in your practice</p>
        <h3>From the first call <span class="accent">to the final payment.</span></h3>
        <p>Support at any point in your patient and revenue cycle: one step, a few of them, or all of them.</p>
      </div>
      <div class="journey-flow">
        <div class="journey-rail" aria-hidden="true"><span class="j-pulse"></span></div>
        <ol class="journey-track">
          ${journey.map(([icon, t, d, id], i) => `<li style="--i:${i}"><a href="service-${id}.html"><span class="j-icon">${ic(icon)}<i>${pad(i + 1)}</i></span><b>${t}</b><small>${d}</small></a></li>`).join("\n          ")}
        </ol>
      </div>
      <div class="journey-lane">
        <span class="tile-icon">${ic("heart-pulse")}</span>
        <p><b>Between visits:</b> CCM, RPM and BHI follow-ups keep patients on track every month.</p>
        <a href="service-care-management.html">Care management ${ic("arrow-right")}</a>
      </div>
    </div>`;
const ecg = `<svg class="ecg" viewBox="0 0 400 80" preserveAspectRatio="none" aria-hidden="true"><path class="ecg-base" d="M0 40H14l7-6 7 6h8l7-28 9 50 8-36 6 14H332l7-6 7 6h8l7-28 9 50 8-36 6 14H400"/><path class="ecg-pulse" pathLength="100" d="M0 40H14l7-6 7 6h8l7-28 9 50 8-36 6 14H332l7-6 7 6h8l7-28 9 50 8-36 6 14H400"/></svg>`;

const aboutSection = `<section class="section" id="about">
  <div class="wrap about-grid">
    <aside class="profile-card" data-reveal>
      <div class="profile-visual">${aboutPhoto ? `<img${aboutOwn ? ' class="about-photo"' : ""} src="assets/${aboutPhoto}" alt="${e(C.site.name)} at work" loading="lazy">` : monogram("profile-mono") + ecg}<span class="status-pill"><i></i>Open to new practices</span></div>
      <div class="profile-body">
        <p class="eyebrow">The person behind the support</p>
        <h3>${e(C.site.name)}</h3>
        <p class="muted">${e(C.site.title)}</p>
        <ul class="cred-list">
          <li>${ic("graduation")} Pharm-D degree</li>
          <li>${ic("shield")} HIPAA certified</li>
          <li>${ic("map-pin")} Pakistan-based · U.S.-focused</li>
        </ul>
        <div class="profile-actions">
          <a class="btn btn-sm" href="mailto:${C.site.email}">${ic("mail")} Email me</a>
          <a class="btn btn-sm btn-ghost" href="${C.site.whatsapp}" target="_blank" rel="noopener">${ic("whatsapp")} WhatsApp</a>
        </div>
      </div>
    </aside>
    <div class="about-copy">
      <p class="eyebrow" data-reveal>About me</p>
      <h2 data-reveal>Meet ${e(C.site.name)}. <span class="accent">Professional expertise. Personal commitment.</span></h2>
      <p class="lead" data-reveal>I’m a Pakistan-based freelance medical documentation specialist and healthcare virtual assistant supporting U.S. healthcare providers remotely.</p>
      <p data-reveal>My work covers clinical documentation, care management coordination, medical billing and coding, prior authorizations and the everyday administrative tasks that keep a practice running. A Pharm-D background gives me a working clinical vocabulary, and HIPAA certification shapes how I handle every piece of practice information.</p>
      <p data-reveal>On the management side, I keep schedules, authorizations, claims and follow-ups moving, with daily reporting so your team always knows what’s done and what needs attention.</p>
      <div class="pillars">
        ${pillars.map(([icon, t, d], i) => `<div class="pillar" data-reveal style="--i:${i}"><span class="tile-icon">${ic(icon)}</span><div><b>${t}</b><span>${d}</span></div><em class="pillar-num">${pad(i + 1)}</em></div>`).join("\n        ")}
      </div>
      <details class="disclosure" data-reveal>
        <summary>My background &amp; professional approach ${ic("chevron-down")}</summary>
        <div class="disclosure-body">
          <p>I bring <strong>4+ years of U.S. healthcare experience</strong> across onsite and remote workflows. As part of a supervised team, I have supported <strong>25+ practices at one time</strong> and worked hands-on with <strong>20+ healthcare software platforms</strong>, from EHRs to payer portals.</p>
          <ul class="check-list">
            <li>${ic("check")} I follow your protocols, templates and escalation rules, never my own shortcuts.</li>
            <li>${ic("check")} Clinical decisions stay with your providers; I document, coordinate and flag.</li>
            <li>${ic("check")} Every task is tracked, so you always know what’s done and what’s pending.</li>
          </ul>
        </div>
      </details>
    </div>
  </div>
  <div class="wrap">
    ${journeyBlock}
  </div>
</section>`;

const serviceCard = (s, i) => `<article class="service-card" data-cat="${s.category}" data-id="${s.id}" data-reveal style="--i:${i % 3}">
  <div class="sc-top"><span class="tile-icon">${ic(s.icon)}</span><span class="sc-num">${pad(i + 1)}</span></div>
  <p class="sc-cat">${e(catLabel(s.category))}</p>
  <h3><a href="service-${s.id}.html">${e(s.title)}</a></h3>
  <p class="sc-text">${e(s.summary)}</p>
  ${s.programs ? `<ul class="sc-tags" aria-label="Programs">${s.programs.map(p => `<li>${p.short}</li>`).join("")}</ul>` : ""}
  <div class="sc-foot">
    <button class="add-btn" type="button" data-add="${s.id}" aria-pressed="false"><span class="add-ic">${ic("plus", "i-plus")}${ic("check", "i-check")}</span><span class="add-lbl">Add to my plan</span></button>
    <a class="sc-more" href="service-${s.id}.html" aria-label="Details: ${e(s.title)}">Details ${ic("arrow-up-right")}</a>
  </div>
</article>`;

const servicesSection = `<section class="section band" id="services">
  <div class="wrap">
    <div class="section-head split">
      <div>
        <p class="eyebrow" data-reveal>Flexible support, not a one-size-fits-all package</p>
        <h2 data-reveal>Your Workflow. <span class="accent">My Support.</span></h2>
        <p class="lead" data-reveal>You don’t have to outsource everything. Choose individual services, a few selected tasks, or complete RCM support, and add them to your plan as you go.</p>
      </div>
      <div class="head-actions" data-reveal>
        <a class="btn btn-ghost" href="#plan">Build your own plan ${ic("arrow-right")}</a>
      </div>
    </div>
    <div class="filters" role="group" aria-label="Filter services" data-reveal>
      <button type="button" class="chip-btn" data-filter="all" aria-pressed="true">All services <span>${C.services.length}</span></button>
      ${C.categories.map(c => `<button type="button" class="chip-btn" data-filter="${c.id}" aria-pressed="false">${e(c.label)} <span>${C.services.filter(s => s.category === c.id).length}</span></button>`).join("\n      ")}
    </div>
    <div class="service-grid">
      ${C.services.map(serviceCard).join("\n      ")}
      <a class="plan-tile" href="#plan" data-reveal style="--i:2">
        <span class="tile-icon">${ic("sparkles")}</span>
        <p class="eyebrow">Not sure where to start?</p>
        <h3>Build a plan around your workflow.</h3>
        <p>Pick one service or several. I’ll shape the scope around your practice, with no automatic quotes.</p>
        <span class="plan-tile-go">Build my plan ${ic("arrow-up-right")}</span>
      </a>
    </div>
    <p class="section-note" data-reveal>${ic("sparkles")} Only the support you need. Clearly defined responsibilities. Direct communication with me.</p>
  </div>
</section>`;

const cycleSteps = [["message", "Outreach"], ["phone", "Follow-up"], ["file-pen", "Document"], ["shield", "Escalate"], ["bar-chart", "Report"]];
const cycleSvg = (() => {
  const cx = 210, cy = 210, r = 160;
  const nodes = cycleSteps.map(([icon, label], i) => {
    const a = (-90 + i * 72) * Math.PI / 180;
    const x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
    return `<div class="cycle-node" style="left:${(x / 420 * 100).toFixed(2)}%;top:${(y / 420 * 100).toFixed(2)}%;--i:${i}"><span>${ic(icon)}</span><b>${label}</b></div>`;
  }).join("");
  return `<div class="cycle" data-reveal aria-hidden="true">
    <svg viewBox="0 0 420 420"><circle class="cycle-track" cx="210" cy="210" r="160"/><circle class="cycle-arc" cx="210" cy="210" r="160" pathLength="100"/><circle class="cycle-inner" cx="210" cy="210" r="104"/></svg>
    <span class="cycle-dot"></span>
    <div class="cycle-center"><p class="eyebrow">Every month</p><b>Care rhythm</b><span>CCM · RPM · BHI</span></div>
    ${nodes}
  </div>`;
})();

const careService = C.services.find(s => s.programs);
const careSection = `<section class="section" id="care">
  <div class="wrap care-grid">
    <div>
      <p class="eyebrow" data-reveal>Care management coordination</p>
      <h2 data-reveal>Your patients, followed up <span class="accent">every single month.</span></h2>
      <p class="lead" data-reveal>Chronic care, remote monitoring and behavioral health programs only work when the follow-ups actually happen. I keep the monthly rhythm going, documented and escalated exactly the way your clinical team wants.</p>
      <div class="care-list">
        ${careService.programs.map((p, i) => `<a class="care-item" href="service-${careService.id}.html#${p.id}" data-reveal style="--i:${i}"><span class="tile-icon">${ic(p.icon)}</span><span><b>${e(p.title)}</b><small>${e(p.includes.slice(0, 3).join(" · "))}</small></span>${ic("arrow-up-right", "care-go")}</a>`).join("\n        ")}
      </div>
      <p class="fineprint" data-reveal>${ic("info")} Steps follow your clinical protocols. Clinical decisions always stay with your providers.</p>
    </div>
    ${cycleSvg}
  </div>
</section>`;

const approachImages = { review: "desk", payments: "reception", monthly: "primary-care" };
const approachSection = `<section class="section band" id="approach">
  <div class="wrap">
    <div class="section-head center">
      <p class="eyebrow" data-reveal>Support on your terms</p>
      <h2 data-reveal>A clearer start. <span class="accent">A flexible partnership.</span></h2>
      <p class="lead" data-reveal>Three ways I make support work around your practice, not the other way around.</p>
    </div>
    <div class="approach" data-tabs data-reveal>
      <div class="tabs" role="tablist" aria-label="My approach">
        ${C.approach.map((a, i) => `<button type="button" role="tab" id="ap-tab-${a.id}" aria-controls="ap-panel-${a.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}"><span class="tab-num">${pad(i + 1)}</span>${ic(a.icon)}<span>${e(a.tab)}</span></button>`).join("")}
        <span class="tab-ink" aria-hidden="true"></span>
      </div>
      ${C.approach.map((a, i) => `<div class="tab-panel" role="tabpanel" id="ap-panel-${a.id}" aria-labelledby="ap-tab-${a.id}" tabindex="0"${i ? " hidden" : ""}>
        <div class="ap-copy">
          <p class="eyebrow">${e(a.kicker)}</p>
          <h3>${e(a.title)}</h3>
          <p>${e(a.text)}</p>
          <ul class="check-list">${a.points.map(p => `<li>${ic("check")} ${e(p)}</li>`).join("")}</ul>
          <p class="fineprint">${ic("info")} ${e(a.fine)}</p>
          <a class="btn" href="#plan" ${a.id === "payments" ? 'data-goto-step="6"' : a.id === "review" ? 'data-prefill="review"' : ""}>${e(a.cta)} ${ic("arrow-up-right")}</a>
        </div>
        <figure class="ap-figure">
          <img src="assets/${approachImages[a.id]}.webp" alt="" loading="lazy">
          <figcaption>Illustrative healthcare setting · Not client premises or patient records</figcaption>
          <span class="ap-badge">${ic(a.icon)}${e(a.points[0])}</span>
        </figure>
      </div>`).join("\n      ")}
    </div>
  </div>
</section>`;

const week = [["Mon", 38], ["Tue", 44], ["Wed", 41], ["Thu", 47], ["Fri", 46]];
const maxWeek = 50;
const reportSection = `<section class="section" id="reporting">
  <div class="wrap report-grid">
    <div class="report-copy">
      <p class="eyebrow" data-reveal>Visibility, every working day</p>
      <h2 data-reveal>Clear reporting. <span class="accent">No guesswork.</span></h2>
      <p class="lead" data-reveal>End-of-day reports and task tracking are built into the support, so you always know what was completed, what’s pending and what needs your attention.</p>
      <ul class="check-list big" data-reveal>
        <li>${ic("check")} End-of-day summaries in your preferred format</li>
        <li>${ic("check")} Pending items tracked with a clear next step</li>
        <li>${ic("check")} Clinical questions escalated to your team, never guessed</li>
      </ul>
    </div>
    <figure class="dash" data-reveal aria-labelledby="dash-cap">
      <div class="dash-head"><span class="dash-dots"><i></i><i></i><i></i></span><b>End-of-day summary</b><span class="badge">Illustrative sample</span></div>
      <div class="kpis">
        <div class="kpi">${ic("check")}<span><b data-count="46">46</b><small>Tasks completed</small></span></div>
        <div class="kpi">${ic("phone")}<span><b data-count="18">18</b><small>Patient calls</small></span></div>
        <div class="kpi">${ic("clipboard-check")}<span><b data-count="12">12</b><small>PA requests tracked</small></span></div>
        <div class="kpi">${ic("send")}<span><b data-count="31">31</b><small>Claims submitted</small></span></div>
      </div>
      <div class="dash-body">
        <div class="chart-card">
          <p class="chart-title">Tasks completed this week</p>
          <div class="bars" role="img" aria-label="Bar chart, tasks completed per day: ${week.map(([d, v]) => `${d} ${v}`).join(", ")}">
            <div class="bars-grid"><span>50</span><span>25</span><span>0</span></div>
            ${week.map(([d, v], i) => `<div class="bar-col${i === week.length - 1 ? " is-last" : ""}" tabindex="0" style="--h:${(v / maxWeek * 100).toFixed(1)}%;--i:${i}" data-tip="${d}: ${v} tasks"><span class="bar"><em>${v}</em></span><small>${d}</small></div>`).join("")}
          </div>
        </div>
        <div class="chart-card">
          <p class="chart-title">Monthly program progress</p>
          ${[["CCM follow-ups", 72], ["RPM readings reviewed", 88], ["Charts updated", 95]].map(([l, v], i) => `<div class="meter" style="--v:${v}%;--i:${i}"><div class="meter-top"><span>${l}</span><b>${v}%</b></div><div class="meter-track"><span></span></div></div>`).join("")}
        </div>
      </div>
      <figcaption id="dash-cap">${ic("info")} Illustrative layout with sample figures, not client data. Reports follow your practice’s format.</figcaption>
    </figure>
  </div>
</section>`;

const processSection = `<section class="section band" id="process">
  <div class="wrap">
    <div class="section-head center">
      <p class="eyebrow" data-reveal>How working together works</p>
      <h2 data-reveal>Five simple steps. <span class="accent">Zero confusion.</span></h2>
    </div>
    <ol class="timeline" data-reveal>
      ${C.process.map((p, i) => `<li style="--i:${i}"><span class="tl-icon">${ic(p.icon)}<i>${pad(i + 1)}</i></span><b>${e(p.title)}</b><p>${e(p.text)}</p></li>`).join("\n      ")}
    </ol>
  </div>
</section>`;

const choice = ({ type, name, value, label, icon, sub }) => `<label class="choice${sub ? " has-sub" : ""}"><input type="${type}" name="${name}" value="${e(value)}"><span class="choice-ui">${icon ? `<span class="choice-icon">${ic(icon)}</span>` : ""}<span class="choice-text"><b>${e(label)}</b>${sub ? `<small>${e(sub)}</small>` : ""}</span><span class="choice-mark">${ic("check")}</span></span></label>`;

const stepsMeta = ["Specialty", "Collections", "Providers", "Situation", "Services", "Payment", "Details"];
const planSection = `<section class="section" id="plan">
  <div class="wrap">
    <div class="section-head center">
      <p class="eyebrow" data-reveal>Build your service plan</p>
      <h2 data-reveal>Tell me about your practice. <span class="accent">I’ll shape the support around it.</span></h2>
      <p class="lead" data-reveal>Seven quick steps. No automatic quotes, just a clear starting point for our first conversation.</p>
    </div>
    <div class="planner" data-reveal>
      <form class="wizard" id="planner" novalidate>
        <div class="wz-top">
          <ol class="wz-steps">${stepsMeta.map((s, i) => `<li data-step-dot="${i + 1}"${i === 0 ? ' class="is-current"' : ""}><button type="button" data-jump="${i + 1}" ${i ? "disabled" : ""}><span>${i + 1}</span><em>${s}</em></button></li>`).join("")}</ol>
          <div class="wz-bar" aria-hidden="true"><span></span></div>
        </div>

        <fieldset class="wz-panel" data-step="1">
          <legend><span class="wz-kicker">01 / Your practice</span>What type of practice do you operate?</legend>
          <p class="hint">Select all that apply.</p>
          <div class="choice-grid">${C.specialties.map(s => choice({ type: "checkbox", name: "practice", value: s.id, label: s.label, icon: s.icon })).join("")}</div>
        </fieldset>

        <fieldset class="wz-panel" data-step="2" hidden>
          <legend><span class="wz-kicker">02 / Practice size</span>What are your average monthly collections?</legend>
          <p class="hint">In U.S. dollars. A rough range is perfect.</p>
          <div class="choice-grid cols-3">${C.collections.map(v => choice({ type: "radio", name: "collections", value: v, label: v })).join("")}</div>
        </fieldset>

        <fieldset class="wz-panel" data-step="3" hidden>
          <legend><span class="wz-kicker">03 / Your team</span>How many providers are in your practice?</legend>
          <div class="choice-grid cols-3">${C.providers.map(v => choice({ type: "radio", name: "providers", value: v, label: v, icon: "users" })).join("")}</div>
        </fieldset>

        <fieldset class="wz-panel" data-step="4" hidden>
          <legend><span class="wz-kicker">04 / Where you are today</span>What’s your current billing and admin situation?</legend>
          <div class="choice-grid">${C.situations.map(v => choice({ type: "radio", name: "situation", value: v, label: v })).join("")}</div>
        </fieldset>

        <fieldset class="wz-panel" data-step="5" hidden>
          <legend><span class="wz-kicker">05 / Your service plan</span>What would you like me to handle?</legend>
          <p class="hint">Pick individual services, a few selected tasks, or everything. Your quote reflects only what you choose.</p>
          <div class="choice-grid">${C.services.map(s => choice({ type: "checkbox", name: "service", value: s.id, label: s.short, icon: s.icon, sub: catLabel(s.category) })).join("")}</div>
        </fieldset>

        <fieldset class="wz-panel" data-step="6" hidden>
          <legend><span class="wz-kicker">06 / Flexible arrangements</span>Which payment model works best for you?</legend>
          <p class="hint">My rates are affordable, negotiable, and based on the services and workload we agree on. No hidden charges outside the agreed terms.</p>
          <div class="choice-grid cols-2 pay-grid">${C.paymentModels.map(m => choice({ type: "radio", name: "payment", value: m.id, label: m.title, icon: m.icon, sub: m.text })).join("")}${choice({ type: "radio", name: "payment", value: "discuss", label: "Not sure yet", icon: "message", sub: "Let’s talk it through and choose together." })}</div>
        </fieldset>

        <fieldset class="wz-panel" data-step="7" hidden>
          <legend><span class="wz-kicker">07 / Let’s connect</span>Where should I send your plan?</legend>
          <div class="field-grid">
            <label class="field"><span>Your name *</span><input name="name" autocomplete="name" maxlength="100" required></label>
            <label class="field"><span>Work email *</span><input name="email" type="email" autocomplete="email" maxlength="254" required></label>
            <label class="field"><span>Practice / organization *</span><input name="organization" autocomplete="organization" maxlength="160" required></label>
            <label class="field"><span>Phone <em>(optional)</em></span><input name="phone" type="tel" autocomplete="tel" maxlength="40"></label>
            <div aria-hidden="true" style="position:absolute;left:-10000px;width:1px;height:1px;overflow:hidden"><label>Leave this empty <input name="website" tabindex="-1" autocomplete="off"></label></div>
            <label class="field full"><span>Anything else I should know? <em>(optional)</em></span><textarea name="message" rows="4" maxlength="3000" placeholder="Your current workflow, software you use, or where you need help most."></textarea></label>
          </div>
          <p class="fineprint">${ic("lock")} ${e(C.privacyNotice)}</p>
        </fieldset>

        <div class="wz-done" hidden tabindex="-1">
          <span class="done-icon">${ic("check")}</span>
          <h3>Thank you, your plan request is on its way.</h3>
          <p class="done-text">I’ll review your practice details and reply personally with next steps.</p>
          <p class="done-ref"></p>
          <div class="actions"><a class="btn" href="${C.site.whatsapp}" target="_blank" rel="noopener">${ic("whatsapp")} Message me on WhatsApp</a><button type="button" class="btn btn-ghost" data-restart>Start a new plan</button></div>
        </div>

        <p class="wz-error" role="alert"></p>
        <div class="wz-nav">
          <button type="button" class="btn btn-ghost" data-prev>${ic("arrow-left")} Back</button>
          <span class="wz-count">Step <b>1</b> of 7</span>
          <button type="button" class="btn" data-next>Continue ${ic("arrow-right")}</button>
          <button type="submit" class="btn" data-submit hidden>Send my plan request ${ic("send")}</button>
        </div>
      </form>

      <aside class="summary" aria-label="Your plan at a glance">
        <div class="summary-card">
          <p class="eyebrow">Your plan, at a glance</p>
          <dl class="sum-list">
            <div><dt>${ic("stethoscope")} Practice</dt><dd data-sum="practice">Not selected yet</dd></div>
            <div><dt>${ic("trending-up")} Monthly collections</dt><dd data-sum="collections">Not selected yet</dd></div>
            <div><dt>${ic("users")} Providers</dt><dd data-sum="providers">Not selected yet</dd></div>
            <div><dt>${ic("layers")} Current situation</dt><dd data-sum="situation">Not selected yet</dd></div>
            <div><dt>${ic("wallet")} Payment model</dt><dd data-sum="payment">Not selected yet</dd></div>
          </dl>
          <div class="sum-services">
            <p class="sum-head">Selected services <span class="sum-count">0</span></p>
            <ul class="sum-chips"></ul>
            <p class="sum-empty">Your selected services will appear here.</p>
          </div>
          <p class="sum-foot">${ic("sparkles")} Personalized scope. No automatic quotes.</p>
        </div>
      </aside>
    </div>
  </div>
</section>`;

const promisesSection = `<section class="section band" id="expect">
  <div class="wrap">
    <div class="section-head split">
      <div>
        <p class="eyebrow" data-reveal>What you can expect</p>
        <h2 data-reveal>Professional support built on <span class="accent">trust and transparency.</span></h2>
      </div>
      <p class="lead" data-reveal>A working relationship that puts clarity first, from the very first conversation.</p>
    </div>
    <div class="promise-grid">
      ${C.promises.map((p, i) => `<article class="promise" data-reveal style="--i:${i % 3}"><div class="promise-top"><span class="tile-icon">${ic(p.icon)}</span><span class="sc-num">${pad(i + 1)}</span></div><h3>${e(p.title)}</h3><p>${e(p.text)}</p></article>`).join("\n      ")}
      <article class="promise promise-cta" data-reveal style="--i:2"><p class="eyebrow">In writing</p><h3>Scope, payment terms, confidentiality and notice are documented in a written agreement.</h3><a class="btn btn-sm" href="#plan">Start my plan ${ic("arrow-up-right")}</a></article>
    </div>
  </div>
</section>`;

const sysTabs = [["software", "Healthcare software", "monitor"], ["portals", "Payer portals", "link"], ["payers", "Payers & plans", "building"]];
const experienceSection = `<section class="section" id="experience">
  <div class="wrap">
    <div class="section-head split">
      <div>
        <p class="eyebrow" data-reveal>Experience that informs my work</p>
        <h2 data-reveal>Onsite and remote <span class="accent">U.S. healthcare experience.</span></h2>
      </div>
      <p class="lead" data-reveal>My background includes documentation, care coordination, billing and administrative work in onsite and remote environments, including supporting multiple practice workflows as part of a supervised team.</p>
    </div>
    <div class="cred-grid">
      ${C.credentials.map((c, i) => `<article class="cred" data-reveal style="--i:${i}"><span class="tile-icon">${ic(c.icon)}</span><h3>${e(c.title)}</h3><p>${e(c.text)}</p></article>`).join("\n      ")}
    </div>
    <div class="settings-row" data-reveal>
      <p class="strip-label">Practice settings</p>
      <div class="settings-chips">${C.experience.map(x => `<span class="chip">${ic(x.icon)}${e(x.label)}</span>`).join("")}</div>
    </div>
    <div class="systems" data-tabs data-reveal>
      <div class="systems-head">
        <div>
          <p class="eyebrow">Familiar tools. Adaptable support.</p>
          <h3>Software &amp; healthcare systems</h3>
        </div>
        <div class="tabs pill-tabs" role="tablist" aria-label="Systems">
          ${sysTabs.map(([id, label, icon], i) => `<button type="button" role="tab" id="sys-tab-${id}" aria-controls="sys-panel-${id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${ic(icon)}<span>${label}</span><em>${C.systems[id].length}</em></button>`).join("")}
          <span class="tab-ink" aria-hidden="true"></span>
        </div>
      </div>
      ${sysTabs.map(([id], i) => `<div class="tab-panel" role="tabpanel" id="sys-panel-${id}" aria-labelledby="sys-tab-${id}" tabindex="0"${i ? " hidden" : ""}><ul class="sys-chips">${C.systems[id].map((n, k) => `<li style="--k:${k}"><span class="sys-dot"></span>${e(n)}</li>`).join("")}</ul></div>`).join("\n      ")}
      <p class="fineprint">${ic("info")} Experience varies by platform, payer, plan and workflow. Ask me about a specific system or payer. Names identify experience areas, not official endorsements or universal expertise.</p>
    </div>
  </div>
</section>`;

const faqSection = `<section class="section band" id="faq">
  <div class="wrap faq-grid">
    <div class="faq-side">
      <p class="eyebrow" data-reveal>A few things you may be wondering</p>
      <h2 data-reveal>Frequently asked <span class="accent">questions.</span></h2>
      <p class="lead" data-reveal>Clear expectations from our first conversation.</p>
      <div class="ask-card" data-reveal>
        <span class="tile-icon">${ic("help")}</span>
        <b>Have another question?</b>
        <p>Send a quick message. I reply personally.</p>
        <div class="actions"><a class="btn btn-sm" href="mailto:${C.site.email}">${ic("mail")} Email</a><a class="btn btn-sm btn-ghost" href="${C.site.whatsapp}" target="_blank" rel="noopener">${ic("whatsapp")} WhatsApp</a></div>
      </div>
    </div>
    <div class="faq-list">
      ${C.faqs.map((f, i) => `<details class="faq" data-reveal style="--i:${i % 4}"${i === 0 ? " open" : ""}><summary><span class="faq-num">${pad(i + 1)}</span><span class="faq-q">${e(f.q)}</span><span class="faq-toggle">${ic("plus")}</span></summary><div class="faq-a"><p>${e(f.a)}</p></div></details>`).join("\n      ")}
    </div>
  </div>
</section>`;

const contactSection = `<section class="cta-band" id="contact">
  <div class="cta-bg" aria-hidden="true"><span class="glow g1"></span><span class="glow g2"></span><span class="grid"></span></div>
  <div class="wrap cta-inner">
    <p class="eyebrow" data-reveal>Your next step</p>
    <h2 data-reveal>Let’s make room for <span class="accent">what you do best.</span></h2>
    <p class="lead" data-reveal>Flexible documentation, care coordination and RCM support, built around your practice.</p>
    <div class="actions center" data-reveal>
      <a class="btn btn-lg" href="#plan">Build Your Service Plan ${ic("arrow-up-right")}</a>
      <a class="btn btn-lg btn-ghost" href="mailto:${C.site.email}">Email Me Directly ${ic("mail")}</a>
    </div>
    <div class="contact-cards">
      <div class="contact-card" data-reveal style="--i:0">
        <span class="tile-icon">${ic("mail")}</span>
        <p>Email</p>
        <a href="mailto:${C.site.email}">${C.site.email}</a>
        <button type="button" class="copy-btn" data-copy="${C.site.email}">${ic("copy")} Copy</button>
      </div>
      <div class="contact-card" data-reveal style="--i:1">
        <span class="tile-icon">${ic("phone")}</span>
        <p>Call or text</p>
        <a href="tel:${C.site.phoneHref}">${e(C.site.phone)}</a>
        <button type="button" class="copy-btn" data-copy="${e(C.site.phone)}">${ic("copy")} Copy</button>
      </div>
      <div class="contact-card wa" data-reveal style="--i:2">
        <span class="tile-icon">${ic("whatsapp")}</span>
        <p>WhatsApp</p>
        <a href="${C.site.whatsapp}" target="_blank" rel="noopener">${e(C.site.phone)}</a>
        <a class="copy-btn" href="${C.site.whatsapp}" target="_blank" rel="noopener">${ic("message")} Start chat</a>
      </div>
    </div>
    <p class="alt-email" data-reveal>Alternate email: <a href="mailto:${C.site.altEmail}">${C.site.altEmail}</a></p>
    <p class="privacy-note" data-reveal>${ic("lock")} ${e(C.privacyNotice)}</p>
  </div>
</section>`;

const homeBody = [heroSection, stripSection, aboutSection, servicesSection, careSection, approachSection, reportSection, processSection, planSection, promisesSection, experienceSection, faqSection, contactSection].join("\n");

/* ---------- Service pages ---------- */
function servicePage(s, idx) {
  const related = [...C.services.filter(x => x.id !== s.id && x.category === s.category), ...C.services.filter(x => x.category !== s.category)].slice(0, 3);
  const cols = [
    ["layers", "What’s included", s.includes],
    ["clipboard-check", "What helps me start", s.needs],
    ["award", "What you receive", s.receives],
  ];
  const prev = C.services[(idx + C.services.length - 1) % C.services.length];
  const next = C.services[(idx + 1) % C.services.length];
  const body = `<section class="page-hero">
  <div class="hero-bg" aria-hidden="true"><span class="glow g1"></span><span class="grid"></span></div>
  <div class="wrap">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a>${ic("chevron-down", "crumb-sep")}<a href="index.html#services">Services</a>${ic("chevron-down", "crumb-sep")}<span aria-current="page">${e(s.short)}</span></nav>
    <div class="ph-grid">
      <div class="ph-copy">
        <span class="ph-icon hero-in" style="--d:0">${ic(s.icon)}</span>
        <p class="eyebrow hero-in" style="--d:1">${pad(idx + 1)} / ${e(catLabel(s.category))}</p>
        <h1 class="hero-in" style="--d:2">${e(s.title)}</h1>
        <p class="lead hero-in" style="--d:3">${e(s.summary)}</p>
        <div class="actions hero-in" style="--d:4">
          <button class="btn btn-lg add-btn solid" type="button" data-add="${s.id}" data-go="index.html#plan" aria-pressed="false"><span class="add-ic">${ic("plus", "i-plus")}${ic("check", "i-check")}</span><span class="add-lbl">Add to my plan</span></button>
          <a class="btn btn-lg btn-ghost" href="index.html#contact">Ask a question ${ic("arrow-right")}</a>
        </div>
      </div>
      <figure class="ph-figure hero-in" style="--d:3">
        <img src="assets/${s.image}.webp" alt="" fetchpriority="high">
        <figcaption>Illustrative healthcare setting · Not client premises</figcaption>
      </figure>
    </div>
  </div>
</section>
${s.programs ? `<section class="section band">
  <div class="wrap">
    <div class="section-head center"><p class="eyebrow" data-reveal>Three programs, one monthly rhythm</p><h2 data-reveal>Every program, <span class="accent">covered.</span></h2></div>
    <div class="program-grid">
      ${s.programs.map((p, i) => `<article class="program-card" id="${p.id}" data-reveal style="--i:${i}"><div class="promise-top"><span class="tile-icon">${ic(p.icon)}</span><span class="program-tag">${p.short}</span></div><h3>${e(p.title)}</h3><p>${e(p.text)}</p><ul class="check-list">${p.includes.map(x => `<li>${ic("check")} ${e(x)}</li>`).join("")}</ul></article>`).join("\n      ")}
    </div>
  </div>
</section>` : ""}
<section class="section">
  <div class="wrap">
    <div class="detail-grid">
      ${cols.map(([icon, t, list], i) => `<article class="detail-card" data-reveal style="--i:${i}"><span class="tile-icon">${ic(icon)}</span><h2>${t}</h2><ul class="check-list">${list.map(x => `<li>${ic("check")} ${e(x)}</li>`).join("")}</ul></article>`).join("\n      ")}
    </div>
    <p class="fineprint center" data-reveal>${ic("info")} Exact tasks, volume and turnaround are agreed in writing before work begins.</p>
  </div>
</section>
<section class="section band">
  <div class="wrap">
    <div class="section-head center"><p class="eyebrow" data-reveal>Getting started</p><h2 data-reveal>From first message to <span class="accent">steady support.</span></h2></div>
    <ol class="timeline four" data-reveal>
      ${[["message", "Conversation", "We talk through your workflow and where this service fits."], ["lock", "Scope & secure access", "We agree the tasks and set up access through your approved process."], ["file-text", "Written agreement", "Month-to-month by default, with pricing and notice in writing."], ["bar-chart", "Ongoing support", "Work is tracked and reported, with direct communication throughout."]].map(([icon, t, d], i) => `<li style="--i:${i}"><span class="tl-icon">${ic(icon)}<i>${pad(i + 1)}</i></span><b>${t}</b><p>${d}</p></li>`).join("\n      ")}
    </ol>
  </div>
</section>
<section class="section">
  <div class="wrap">
    <div class="section-head split"><div><p class="eyebrow" data-reveal>Pairs well with</p><h2 data-reveal>Related <span class="accent">services.</span></h2></div><a class="btn btn-ghost" href="index.html#services" data-reveal>All services ${ic("arrow-right")}</a></div>
    <div class="service-grid">${related.map(r => serviceCard(r, C.services.indexOf(r))).join("")}</div>
    <nav class="pager" aria-label="More services">
      <a href="service-${prev.id}.html">${ic("arrow-left")}<span><small>Previous</small>${e(prev.short)}</span></a>
      <a href="service-${next.id}.html"><span><small>Next</small>${e(next.short)}</span>${ic("arrow-right")}</a>
    </nav>
  </div>
</section>
${contactSection.replace(/href="#plan"/g, 'href="index.html#plan"')}`;
  return page({ title: `${s.title} | ${C.site.name}`, description: s.summary, body, path: `service-${s.id}.html` });
}

/* ---------- Privacy ---------- */
const privacyBody = `<section class="page-hero slim">
  <div class="hero-bg" aria-hidden="true"><span class="glow g1"></span><span class="grid"></span></div>
  <div class="wrap narrow">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a>${ic("chevron-down", "crumb-sep")}<span aria-current="page">Privacy notice</span></nav>
    <p class="eyebrow hero-in" style="--d:0">Privacy notice</p>
    <h1 class="hero-in" style="--d:1">How this website handles <span class="accent">your information.</span></h1>
  </div>
</section>
<section class="section">
  <div class="wrap narrow prose">
    <p class="callout">${ic("lock")} ${e(C.privacyNotice)}</p>
    <h2>What this website collects</h2>
    <p>When you send a service plan request, the website receives the details you choose to enter: your name, work email, practice or organization, an optional phone number, your plan selections and any message. These details are used only to respond to your inquiry and discuss possible support.</p>
    <h2>What not to send</h2>
    <p>This website is not a patient-records portal. Please do not include patient names, dates of birth, insurance IDs, clinical information or any other protected health information in the form, in email or in chat messages.</p>
    <h2>Sensitive information</h2>
    <p>If an engagement requires access to records or systems, that access is arranged separately through an appropriately secured process agreed with your practice, and documented in our written agreement.</p>
    <h2>Email, phone and WhatsApp</h2>
    <p>If you contact ${e(C.site.name)} by email, phone or WhatsApp, those messages are handled by the respective service provider under their own terms.</p>
    <h2>Questions</h2>
    <p>Email <a href="mailto:${C.site.email}">${C.site.email}</a> with any questions about this notice.</p>
  </div>
</section>`;

/* ---------- Write ---------- */
const pages = new Map();
pages.set("index.html", page({
  title: `${C.site.name} | Virtual Medical Assistant & RCM Support`,
  description: `${C.site.name}: freelance medical documentation, care management (CCM/RPM/BHI), medical billing and coding, prior authorization and virtual medical assistance for U.S. healthcare practices.`,
  home: true,
  path: "index.html",
  body: homeBody,
}));
C.services.forEach((s, i) => pages.set(`service-${s.id}.html`, servicePage(s, i)));
pages.set("privacy.html", page({ title: `Privacy notice | ${C.site.name}`, description: `How the ${C.site.name} website handles inquiry information.`, body: privacyBody, path: "privacy.html" }));

// Remove generated pages that no longer exist in content (old services, expertise pages, guides)
for (const f of readdirSync(siteDir)) {
  if (f.endsWith(".html") && !pages.has(f)) { unlinkSync(join(siteDir, f)); console.log("removed", f); }
}
for (const [f, html] of pages) writeFileSync(join(siteDir, f), html);
console.log(`Built ${pages.size} pages. Hero photo: ${photo || "none yet (add site/assets/muhammad-ans-hero.jpg)"}${lightPhoto ? `, light theme: ${lightPhoto}` : ""}. About photo: ${aboutOwn || "none (initials shown)"}.`);
