// The two emails behind the service plan form: the visitor's confirmation and the
// notification to Muhammad's inboxes. Email apps ignore most CSS, so this uses
// tables and inline styles only. All wording about services, next steps and
// credentials comes from content.mjs, so the emails match the website.

import { site, services, specialties, paymentModels, credentials, process as nextSteps } from "../content.mjs";

const serviceById = new Map(services.map(s => [s.id, s]));
const practiceNames = new Map(specialties.map(s => [s.id, s.label]));
const paymentNames = new Map([...paymentModels.map(m => [m.id, m.title]), ["discuss", "Not sure yet"]]);

const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const oneLine = v => String(v ?? "").replace(/[\r\n]+/g, " ").trim();
const plainEmail = v => /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(v); // safe to put in a mailto: link
const when = (date, timeZone) => date.toLocaleString("en-US", { timeZone, month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short" });

const C = { ink: "#0b111c", text: "#334155", muted: "#64748b", line: "#e6ebf1", teal: "#0f766e", glow: "#53d8d5", page: "#f3f6f9", panel: "#f8fafc", tint: "#e8f8f6" };
const FONT = "Arial,Helvetica,sans-serif";
const credentialLine = credentials.slice(0, 2).map(c => c.title.replace(/\s+Degree$/i, "")).join(" · "); // Pharm-D · HIPAA Certified

export function detailRows(v, { withServices = true } = {}) {
  const list = (ids, names) => ids.map(id => names.get(id)).filter(Boolean).join(", ") || "Not specified";
  const rows = [
    ["Name", v.name], ["Practice", v.organization], ["Email", v.email], ["Phone", v.phone || "Not given"],
    ["Practice type", list(v.practices, practiceNames)], ["Monthly collections", v.collections || "Not specified"],
    ["Providers", v.providers || "Not specified"], ["Current situation", v.situation || "Not specified"],
  ];
  if (withServices) rows.push(["Services", v.services.map(id => serviceById.get(id)?.title).filter(Boolean).join(", ")]);
  rows.push(["Payment model", paymentNames.get(v.payment) || "Not specified"], ["Notes", v.message || "None"]);
  return rows;
}

// ---- building blocks ----

const eyebrow = text => `<div style="margin:0 0 10px;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:${C.teal}">${esc(text)}</div>`;
const title = text => `<h1 style="margin:0 0 14px;font-size:24px;line-height:1.3;color:${C.ink}">${esc(text)}</h1>`;
const heading = text => `<h2 style="margin:30px 0 12px;font-size:16px;line-height:1.3;color:${C.ink}">${esc(text)}</h2>`;
const para = (html, style = "") => `<p style="margin:0 0 14px;font-size:15px;line-height:1.65;color:${C.text};${style}">${html}</p>`;
const nowrap = text => `<span style="white-space:nowrap">${esc(text)}</span>`;
const link = (href, label) => `<a href="${esc(href)}" style="color:${C.teal};text-decoration:none">${esc(label)}</a>`;

const button = (href, label, solid) => `<a href="${esc(href)}" style="display:inline-block;margin:0 8px 8px 0;padding:11px 20px;border-radius:8px;font-size:14px;font-weight:700;text-decoration:none;border:1px solid ${C.teal};${solid ? `background:${C.teal};color:#ffffff` : `background:#ffffff;color:${C.teal}`}">${esc(label)}</a>`;

const facts = items => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 4px;background:${C.panel};border:1px solid ${C.line};border-radius:10px"><tr>${items.map(([k, html]) =>
  `<td style="padding:14px 16px;vertical-align:top"><div style="font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:${C.muted}">${esc(k)}</div><div style="margin-top:5px;font-size:14px;font-weight:700;color:${C.ink}">${html}</div></td>`).join("")}</tr></table>`;

const detailsTable = rows => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-size:14px;line-height:1.5">${rows.map(([k, v]) =>
  `<tr><td style="width:36%;padding:10px 14px 10px 0;border-bottom:1px solid ${C.line};vertical-align:top;font-weight:700;color:${C.ink}">${esc(k)}</td><td style="padding:10px 0;border-bottom:1px solid ${C.line};vertical-align:top;color:${C.text};white-space:pre-wrap">${esc(v)}</td></tr>`).join("")}</table>`;

const stepsList = items => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${items.map((s, i) =>
  `<tr><td style="width:30px;padding:0 12px 14px 0;vertical-align:top"><div style="width:28px;height:28px;border-radius:14px;background:${C.tint};color:${C.teal};font-size:13px;font-weight:700;line-height:28px;text-align:center">${i + 1}</div></td><td style="padding:4px 0 14px;vertical-align:top"><div style="font-size:14.5px;font-weight:700;color:${C.ink}">${esc(s.title)}</div><div style="margin-top:3px;font-size:14px;line-height:1.6;color:${C.text}">${esc(s.text)}</div></td></tr>`).join("")}</table>`;

const serviceCards = list => list.map(s =>
  `<div style="margin:0 0 10px;padding:12px 14px;border:1px solid ${C.line};border-left:3px solid ${C.glow};border-radius:8px"><div style="font-size:14.5px;font-weight:700;color:${C.ink}">${esc(s.title)}</div><div style="margin-top:4px;font-size:13.5px;line-height:1.6;color:${C.text}">${esc(s.summary)}</div></div>`).join("");

const callout = (html, tone = "calm") => {
  const t = tone === "warn" ? { bg: "#fff7e8", border: "#f5d9a8", color: "#7a4a06" } : tone === "ok" ? { bg: "#ecfdf5", border: "#b7ead4", color: "#14532d" } : { bg: C.tint, border: "#c3ebe6", color: C.ink };
  return `<div style="margin:14px 0 0;padding:13px 16px;background:${t.bg};border:1px solid ${t.border};border-radius:10px;font-size:13.5px;line-height:1.6;color:${t.color}">${html}</div>`;
};

function shell({ siteUrl, subject, preheader, body, footer }) {
  const host = siteUrl.replace(/^https?:\/\//, "");
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><title>${esc(subject)}</title></head>
<body style="margin:0;padding:0;background:${C.page}">
<div style="display:none;max-height:0;max-width:0;overflow:hidden;opacity:0;mso-hide:all">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.page}"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border:1px solid ${C.line};border-radius:14px;overflow:hidden;font-family:${FONT}">
  <tr><td style="background:${C.ink};padding:22px 28px">
    <table role="presentation" cellpadding="0" cellspacing="0"><tr>
      <td style="vertical-align:middle"><img src="${esc(siteUrl)}/assets/email-logo.png" width="44" height="44" alt="${esc(site.initials)}" style="display:block;border:0;border-radius:10px"></td>
      <td style="padding-left:14px;vertical-align:middle;font-family:${FONT}"><div style="font-size:17px;font-weight:700;color:#edf2f7">${esc(site.name)}</div><div style="margin-top:4px;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:${C.glow}">${esc(site.tagline)}</div></td>
    </tr></table>
  </td></tr>
  <tr><td style="height:3px;background:${C.glow};font-size:0;line-height:3px">&nbsp;</td></tr>
  <tr><td style="padding:32px 28px 28px;font-family:${FONT}">${body}</td></tr>
  <tr><td style="background:${C.panel};border-top:1px solid ${C.line};padding:18px 28px;font-family:${FONT};font-size:12px;line-height:1.6;color:${C.muted}">${footer}<br>© ${new Date().getFullYear()} ${esc(site.name)} · ${link(siteUrl, host)}</td></tr>
</table>
</td></tr></table>
</body></html>`;
}

const textRows = rows => rows.map(([k, v]) => `${k}: ${v}`).join("\n");

// ---- the visitor's confirmation ----

export function confirmationEmail({ v, reference, siteUrl, submittedAt }) {
  const name = oneLine(v.name).replace(/\.+$/, ""); // full name: the first word can be a title like "Dr."
  const chosen = v.services.map(id => serviceById.get(id)).filter(Boolean);
  const steps = nextSteps.slice(0, 3);
  const submitted = when(submittedAt, "America/New_York");
  const rows = detailRows(v, { withServices: false });
  const subject = oneLine(`Thank you for your service plan request (${reference})`);
  const privacy = "Please don’t include patient information (PHI) in email replies. If we work together, sensitive information is shared only through a secure process.";
  const contactLine = `${link(`mailto:${site.email}`, site.email)} · ${link(`tel:${site.phoneHref}`, site.phone)} · ${link(siteUrl, siteUrl.replace(/^https?:\/\//, ""))}`;

  const body = [
    eyebrow("Request received"),
    title(`Thank you, ${name}.`),
    para(`Thank you for considering me to support <b>${esc(v.organization)}</b>. I’ve received your service plan request and will personally review your practice details, then reply to you at <b>${esc(v.email)}</b>.`),
    facts([["Reference", nowrap(reference)], ["Submitted", esc(submitted)]]),
    heading("What happens next"),
    stepsList(steps),
    heading(chosen.length === 1 ? "The service you selected" : "The services you selected"),
    serviceCards(chosen),
    heading("Your request details"),
    detailsTable(rows),
    callout(`<b>Protecting patient privacy.</b> ${esc(privacy)}`),
    para("Questions before then? Just reply to this email, or message me on WhatsApp.", "margin-top:24px"),
    `<div>${button(`mailto:${site.email}?subject=${encodeURIComponent(`Re: ${subject}`)}`, "Reply by email", true)}${button(site.whatsapp, "Message me on WhatsApp", false)}</div>`,
    `<div style="margin-top:22px;padding-top:20px;border-top:1px solid ${C.line}">
      <div style="font-size:14px;color:${C.text}">Kind regards,</div>
      <div style="margin-top:6px;font-size:16px;font-weight:700;color:${C.ink}">${esc(site.name)}</div>
      <div style="margin-top:2px;font-size:13.5px;color:${C.text}">${esc(site.title)}</div>
      <div style="margin-top:4px;font-size:12.5px;font-weight:700;letter-spacing:.3px;color:${C.teal}">${esc(credentialLine)}</div>
      <div style="margin-top:8px;font-size:13px;line-height:1.6;color:${C.muted}">${contactLine}</div>
    </div>`,
  ].join("\n");

  const html = shell({
    siteUrl, subject,
    preheader: `I’ve received your request for ${oneLine(v.organization)} and will reply personally. Reference ${reference}.`,
    body,
    footer: `You’re receiving this email because a service plan request was submitted at ${esc(siteUrl.replace(/^https?:\/\//, ""))} with this address. If that wasn’t you, you can ignore it. ${esc(site.location)}.`,
  });

  const text = [
    `Thank you, ${name}.`,
    "",
    `Thank you for considering me to support ${v.organization}. I've received your service plan request and will personally review your practice details, then reply to you at ${v.email}.`,
    "",
    `Reference: ${reference}`,
    `Submitted: ${submitted}`,
    "",
    "WHAT HAPPENS NEXT",
    ...steps.map((s, i) => `${i + 1}. ${s.title}: ${s.text}`),
    "",
    chosen.length === 1 ? "THE SERVICE YOU SELECTED" : "THE SERVICES YOU SELECTED",
    ...chosen.map(s => `- ${s.title}: ${s.summary}`),
    "",
    "YOUR REQUEST DETAILS",
    textRows(rows),
    "",
    `Protecting patient privacy: ${privacy.replace(/’/g, "'")}`,
    "",
    `Questions before then? Just reply to this email, or message me on WhatsApp: ${site.whatsapp}`,
    "",
    "Kind regards,",
    site.name, site.title, credentialLine,
    `${site.email} · ${site.phone} · ${siteUrl}`,
  ].join("\n");

  return { subject, html, text };
}

// ---- the notification to Muhammad ----

export function notificationEmail({ v, reference, siteUrl, submittedAt, saved, confirmation }) {
  const name = oneLine(v.name);
  const received = when(submittedAt, "Asia/Karachi");
  const subject = oneLine(`New service plan request: ${v.organization} (${reference})`);
  const serviceTitles = v.services.map(id => serviceById.get(id)?.title).filter(Boolean).join(", ");
  const phoneHref = v.phone.replace(/[^\d+]/g, "");
  const confirmLine = confirmation.sent
    ? `A confirmation email was sent to ${v.email}.`
    : `The confirmation email to ${v.email} could not be sent (${confirmation.error}). Please reply to them directly.`;

  const buttons = [
    plainEmail(v.email) ? button(`mailto:${v.email}?subject=${encodeURIComponent(`Re: Your service plan request (${reference})`)}`, `Reply to ${name}`, true) : "",
    phoneHref.replace(/\D/g, "").length >= 7 ? button(`tel:${phoneHref}`, `Call ${oneLine(v.phone)}`, false) : "",
  ].join("");

  const body = [
    eyebrow("New request"),
    title("New service plan request"),
    para(`<b>${esc(name)}</b> from <b>${esc(v.organization)}</b> sent a service plan request from your website. Reply to this email to answer them directly.`),
    facts([["Reference", nowrap(reference)], ["Received", esc(received)]]),
    callout(`${saved ? "Saved in Supabase." : "This request was <b>not saved in Supabase</b>. Keep this email as the record."} ${esc(confirmLine)}`, saved && confirmation.sent ? "ok" : "warn"),
    buttons ? `<div style="margin-top:20px">${buttons}</div>` : "",
    heading("Request details"),
    detailsTable(detailRows(v)),
  ].join("\n");

  const html = shell({
    siteUrl, subject,
    preheader: `${name} · ${oneLine(v.organization)} · ${serviceTitles}`,
    body,
    footer: `Sent by the service plan form on ${esc(siteUrl.replace(/^https?:\/\//, ""))}. Replies go straight to the visitor.`,
  });

  const text = [
    `New service plan request ${reference}`,
    `Received: ${received}`,
    saved ? "Saved in Supabase." : "NOT saved in Supabase: keep this email as the record.",
    confirmLine,
    "",
    textRows(detailRows(v)),
    "",
    `Reply to this email to answer ${name} directly.`,
  ].join("\n");

  return { subject, html, text };
}
