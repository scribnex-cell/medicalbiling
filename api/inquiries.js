// Vercel serverless function behind the service plan form (POST /api/inquiries).
// It saves each request in Supabase, emails it to two inboxes and sends the
// visitor a confirmation.
//
// Set these in Vercel (Project Settings > Environment Variables), never in this repo:
//   SUPABASE_URL               https://<project-ref>.supabase.co
//   SUPABASE_SERVICE_ROLE_KEY  service_role (or secret) key: server-side only
//   ZOHO_EMAIL                 the mailbox that sends the emails, e.g. info@muhammadanss.com
//   ZOHO_APP_PASSWORD          an app password for that mailbox
//   CLIENT_EMAIL               a second inbox that also gets every request
//   SMTP_HOST                  optional; defaults to smtp.zoho.com. Copy it from your mail provider's SMTP settings.
//   SMTP_PORT                  optional; defaults to 587 (STARTTLS). Use 465 for SSL.
//
// The table is created by supabase/schema.sql.
//
// Setup check: open /api/inquiries?check in a browser. It tests the Supabase key
// and the Zoho login without saving a row or sending an email, and never shows
// the secrets themselves.

import nodemailer from "nodemailer";
import { site, services, specialties, collections, providers, situations, paymentModels } from "../content.mjs";

const TABLE = "service_plan_requests";
const serviceNames = new Map(services.map(s => [s.id, s.title]));
const practiceNames = new Map(specialties.map(s => [s.id, s.label]));
const paymentNames = new Map([...paymentModels.map(m => [m.id, m.title]), ["discuss", "Not sure yet"]]);
const choiceSets = { collections: new Set(collections), providers: new Set(providers), situation: new Set(situations), payment: new Set(paymentNames.keys()) };
const limits = { name: 100, email: 254, organization: 160, phone: 40, message: 3000, collections: 40, providers: 40, situation: 60, payment: 20 };

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const oneLine = v => String(v ?? "").replace(/[\r\n]+/g, " ").trim();

// Same rules as the local server (server.mjs).
function validate(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return { error: "Please check the form and retry." };
  const values = {};
  for (const [key, max] of Object.entries(limits)) {
    const v = payload[key] ?? "";
    if (typeof v !== "string" || v.length > max) return { error: `Please check the ${key} field.` };
    values[key] = v.trim();
  }
  const list = (v, allowed) => Array.isArray(v) && v.length <= allowed.size && v.every(x => typeof x === "string" && allowed.has(x)) ? [...new Set(v)] : null;
  values.practices = list(payload.practices ?? [], practiceNames);
  values.services = list(payload.services ?? [], serviceNames);
  if (!values.practices || !values.services) return { error: "Please check your practice and service selections." };
  for (const key of Object.keys(choiceSets)) if (values[key] && !choiceSets[key].has(values[key])) return { error: `Please check the ${key} field.` };
  if (!values.name || !values.organization || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email) || !/^[0-9a-f]{32}$/.test(payload.token) || !values.services.length) {
    return { error: "Please add your name, a valid work email, your practice name and at least one service." };
  }
  values.token = payload.token;
  return { values };
}

function rows(v) {
  const join = (ids, names) => ids.map(id => names.get(id)).join(", ") || "Not specified";
  return [
    ["Name", v.name], ["Practice", v.organization], ["Email", v.email], ["Phone", v.phone || "Not given"],
    ["Practice type", join(v.practices, practiceNames)], ["Monthly collections", v.collections || "Not specified"],
    ["Providers", v.providers || "Not specified"], ["Current situation", v.situation || "Not specified"],
    ["Services", join(v.services, serviceNames)], ["Payment model", paymentNames.get(v.payment) || "Not specified"],
    ["Notes", v.message || "None"],
  ];
}

function layout({ siteUrl, title, intro, table, outro }) {
  const tr = table.map(([k, val]) => `<tr><td style="padding:10px 0;border-bottom:1px solid #e6ebf1;font-weight:600;color:#0b111c;width:38%;vertical-align:top">${esc(k)}</td><td style="padding:10px 0;border-bottom:1px solid #e6ebf1;color:#334155;white-space:pre-wrap">${esc(val)}</td></tr>`).join("");
  return `<div style="background:#f3f6f9;padding:24px 12px;font-family:Arial,Helvetica,sans-serif">
  <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e6ebf1">
    <div style="background:#0b111c;padding:22px 28px">
      <table role="presentation" cellpadding="0" cellspacing="0"><tr>
        <td><img src="${esc(siteUrl)}/assets/email-logo.png" width="44" height="44" alt="" style="display:block;border-radius:10px"></td>
        <td style="padding-left:14px;color:#edf2f7;font-size:17px;font-weight:700">${esc(site.name)}<div style="color:#53d8d5;font-size:11px;letter-spacing:2px;font-weight:600;text-transform:uppercase;margin-top:4px">${esc(site.tagline)}</div></td>
      </tr></table>
    </div>
    <div style="padding:28px">
      <h2 style="margin:0 0 12px;color:#0b111c;font-size:21px">${esc(title)}</h2>
      ${intro}
      <table role="presentation" style="width:100%;border-collapse:collapse;margin-top:18px;font-size:14.5px">${tr}</table>
      ${outro}
    </div>
    <div style="background:#f8fafc;padding:14px 28px;font-size:12px;color:#64748b">${esc(site.name)} · <a href="${esc(siteUrl)}" style="color:#0f766e">${esc(siteUrl.replace(/^https?:\/\//, ""))}</a> · Please don’t send patient information by email.</div>
  </div>
</div>`;
}

// Values pasted into Vercel can carry spaces, quotes or a copied path. Tidy them.
const clean = v => String(v ?? "").trim().replace(/^(["'])(.*)\1$/s, "$2").trim();
const REQUIRED = ["SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY", "ZOHO_EMAIL", "ZOHO_APP_PASSWORD", "CLIENT_EMAIL"];
const missingSettings = () => REQUIRED.filter(k => !clean(process.env[k]));

// Accepts https://<ref>.supabase.co with or without /rest/v1/, or the dashboard address of the project.
function supabaseBase(raw) {
  const v = clean(raw);
  const dash = v.match(/supabase\.com\/dashboard\/project\/([a-z0-9]+)/i);
  if (dash) return `https://${dash[1]}.supabase.co`;
  try { return new URL(/^https?:\/\//i.test(v) ? v : `https://${v}`).origin; } catch { return v; }
}

function config() {
  const e = process.env;
  const smtpPort = Number(clean(e.SMTP_PORT)) || 587;
  return {
    supabaseUrl: supabaseBase(e.SUPABASE_URL), supabaseKey: clean(e.SUPABASE_SERVICE_ROLE_KEY),
    zohoEmail: clean(e.ZOHO_EMAIL), zohoPassword: String(e.ZOHO_APP_PASSWORD ?? "").trim(),
    clientEmail: clean(e.CLIENT_EMAIL), smtpHost: clean(e.SMTP_HOST), smtpPort,
  };
}

// New secret keys (sb_secret_...) go only in the apikey header, as Supabase asks.
// Legacy service_role keys are JWTs and also need the Bearer header to act as service_role.
function supabaseHeaders(key) {
  const headers = { apikey: key };
  if (!key.startsWith("sb_")) headers.Authorization = `Bearer ${key}`;
  return headers;
}

async function saveRow(c, row) {
  const res = await fetch(`${c.supabaseUrl}/rest/v1/${TABLE}`, {
    method: "POST",
    headers: { ...supabaseHeaders(c.supabaseKey), "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify(row),
    signal: AbortSignal.timeout(8000),
  });
  if (res.status === 409) return "duplicate";
  if (!res.ok) throw new Error(`Supabase insert failed (${res.status}): ${(await res.text()).slice(0, 300)}`);
  return "saved";
}

const transport = (c, host) => nodemailer.createTransport({
  host, port: c.smtpPort, secure: c.smtpPort === 465,
  auth: { user: c.zohoEmail, pass: c.zohoPassword },
  connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 10000,
});

// ---- setup check (GET /api/inquiries?check): reports what works, never the secrets ----

function describeKey(key, base) {
  if (key.startsWith("sb_secret_")) return { right: true, kind: "secret key (right type)" };
  if (key.startsWith("sb_publishable_")) return { right: false, kind: "publishable key (wrong type: use the secret key)" };
  try {
    const claims = JSON.parse(Buffer.from(key.split(".")[1], "base64url").toString());
    const host = new URL(base).hostname;
    if (claims.ref && host.endsWith(".supabase.co") && claims.ref !== host.split(".")[0]) {
      return { right: false, kind: `${claims.role} key from a different Supabase project than SUPABASE_URL` };
    }
    return claims.role === "service_role"
      ? { right: true, kind: "service_role key (right type)" }
      : { right: false, kind: `${claims.role} key (wrong type: use the service_role key)` };
  } catch {
    return { right: false, kind: "not a Supabase API key" };
  }
}

async function checkSupabase(c) {
  const key = describeKey(c.supabaseKey, c.supabaseUrl);
  try {
    const r = await fetch(`${c.supabaseUrl}/rest/v1/${TABLE}?select=id&limit=0`, { headers: supabaseHeaders(c.supabaseKey), signal: AbortSignal.timeout(8000) });
    if (r.ok) return { ok: true, key: key.kind, detail: "Connected. The table is ready." };
    const body = await r.json().catch(() => ({}));
    const fix = r.status === 404 || body.code === "PGRST205" || body.code === "42P01" ? "The table is missing: run supabase/schema.sql in the SQL Editor."
      : body.code === "42501" && key.right ? "The key is right but can't use the table: run the grant line at the end of supabase/schema.sql."
      : r.status === 401 || r.status === 403 ? "The key was refused: copy the secret (or service_role) key from this same project."
      : "";
    return { ok: false, key: key.kind, detail: `Supabase answered ${r.status}${body.message ? ` (${String(body.message).slice(0, 160)})` : ""}. ${fix}`.trim() };
  } catch (err) {
    return { ok: false, key: key.kind, detail: `Couldn't reach Supabase (${err.message}). SUPABASE_URL should look like https://<project>.supabase.co` };
  }
}

// Zoho has one SMTP server per data centre, and paid domain mailboxes use the
// smtppro one. Without SMTP_HOST, try them all.
const ZOHO_HOSTS = ["smtp.zoho.com", "smtppro.zoho.com", "smtp.zoho.in", "smtppro.zoho.in", "smtp.zoho.eu", "smtppro.zoho.eu"];

async function checkEmail(c) {
  const hosts = c.smtpHost ? [c.smtpHost] : ZOHO_HOSTS;
  const tries = await Promise.all(hosts.map(host => transport(c, host).verify().then(
    () => ({ host }),
    err => ({ host, error: String(err.message || err).slice(0, 160) }),
  )));
  const works = tries.find(t => !t.error);
  if (works) {
    const hint = c.smtpHost || works.host === "smtp.zoho.com" ? "" : ` Add SMTP_HOST = ${works.host} in Vercel, then redeploy.`;
    return { ok: true, detail: `Zoho accepted the login on ${works.host}.${hint}` };
  }
  return {
    ok: false,
    detail: "Zoho refused the login. Make a new app password while signed in to ZOHO_EMAIL's own Zoho account, paste it into ZOHO_APP_PASSWORD without spaces, then redeploy. If a correct password is still refused, the mailbox's Zoho plan may not allow sending from other apps.",
    tried: Object.fromEntries(tries.map(t => [t.host, t.error])),
  };
}

export default async function handler(req, res) {
  if (req.method === "GET" && new URL(req.url || "/", "http://localhost").searchParams.has("check")) {
    const c = config();
    const [supabase, email] = await Promise.all([
      c.supabaseUrl && c.supabaseKey ? checkSupabase(c) : { ok: false, detail: "Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel." },
      c.zohoEmail && c.zohoPassword ? checkEmail(c) : { ok: false, detail: "Add ZOHO_EMAIL and ZOHO_APP_PASSWORD in Vercel." },
    ]);
    const missing = missingSettings();
    return send(res, 200, { ready: !missing.length && supabase.ok && email.ok, missing, supabase, email });
  }
  if (req.method !== "POST") return send(res, 405, { error: "Use the website form to send a request." });

  const host = String(req.headers["x-forwarded-host"] || req.headers.host || "").split(",")[0].trim();
  const origin = req.headers.origin;
  if (origin && origin !== `https://${host}` && origin !== `http://${host}`) return send(res, 403, { error: "Please send the request from this website." });
  if (String(req.headers["content-type"] || "").split(";")[0].trim() !== "application/json") return send(res, 415, { error: "Use the website form to send a request." });

  let payload = req.body;
  try { if (typeof payload === "string" || Buffer.isBuffer(payload)) payload = JSON.parse(String(payload)); } catch { return send(res, 400, { error: "Please check the form and retry." }); }
  if (JSON.stringify(payload ?? {}).length > 18000) return send(res, 413, { error: "Please shorten your message." });

  // Hidden "website" field: people never see it, bots fill it in. Pretend it worked.
  if (payload && typeof payload.website === "string" && payload.website.trim()) {
    return send(res, 200, { reference: "MA-" + Math.random().toString(16).slice(2, 12).toUpperCase() });
  }

  const { values: v, error } = validate(payload);
  if (error) return send(res, 422, { error });

  const missing = missingSettings();
  if (missing.length) {
    console.error(`Form is not configured. Missing in Vercel: ${missing.join(", ")}`);
    return send(res, 503, { error: "The form is not available right now." });
  }
  const c = config();

  // The token is random per form fill, so a double click or retry maps to the same reference.
  const reference = "MA-" + v.token.slice(0, 10).toUpperCase();
  const siteUrl = `${host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https"}://${host}`;

  let saved = false;
  try {
    const result = await saveRow(c, {
      reference, token: v.token, name: v.name, email: v.email, phone: v.phone, organization: v.organization,
      practices: v.practices, services: v.services, collections: v.collections, providers: v.providers,
      situation: v.situation, payment: v.payment, message: v.message, site: host,
    });
    if (result === "duplicate") return send(res, 200, { reference });
    saved = true;
  } catch (err) {
    console.error(err.message);
  }

  const transporter = transport(c, c.smtpHost || "smtp.zoho.com");
  const from = { name: site.name, address: c.zohoEmail };
  const table = rows(v);
  const text = table.map(([k, val]) => `${k}: ${val}`).join("\n");
  const greetName = oneLine(v.name).replace(/\.+$/, ""); // full name: the first word can be a title like "Dr."

  const notify = transporter.sendMail({
    from,
    to: [...new Set([c.clientEmail, c.zohoEmail].flatMap(a => a.split(",")).map(a => a.trim()).filter(Boolean))],
    replyTo: { name: oneLine(v.name), address: v.email },
    subject: oneLine(`New service plan request: ${v.organization} (${reference})`),
    text: `New service plan request ${reference}\n\n${text}\n\nReply to this email to answer ${v.name} directly.`,
    html: layout({
      siteUrl, title: "New service plan request",
      intro: `<p style="margin:0;color:#475569;font-size:15px;line-height:1.6">Reference <b>${esc(reference)}</b>${saved ? "" : " · <b style=\"color:#b45309\">not saved in Supabase, keep this email</b>"}. Reply to this email to answer ${esc(v.name)} directly.</p>`,
      table, outro: "",
    }),
  });

  const confirm = transporter.sendMail({
    from,
    to: { name: oneLine(v.name), address: v.email },
    subject: oneLine(`I received your service plan request (${reference})`),
    text: `Hi ${greetName},\n\nThank you for your service plan request. I'll review your practice details and reply personally with next steps, usually within one business day.\n\n${text}\n\nPlease don't send patient information by email.\n\n${site.name}\n${site.title}\n${siteUrl}`,
    html: layout({
      siteUrl, title: `Thank you, ${greetName}.`,
      intro: `<p style="margin:0;color:#475569;font-size:15px;line-height:1.6">I’ve received your service plan request. I’ll review your practice details and reply personally with next steps, usually within one business day. Here’s what you sent:</p>`,
      table,
      outro: `<p style="margin:22px 0 0;color:#475569;font-size:15px;line-height:1.6">If anything changes, just reply to this email.<br><br><b style="color:#0b111c">${esc(site.name)}</b><br>${esc(site.title)}</p>`,
    }),
  });

  const [notified, confirmed] = await Promise.allSettled([notify, confirm]);
  if (notified.status === "rejected") console.error("Notification email failed:", notified.reason?.message);
  if (confirmed.status === "rejected") console.error("Confirmation email failed:", confirmed.reason?.message);

  if (!saved && notified.status === "rejected") return send(res, 503, { error: "The form could not be sent right now." });
  return send(res, 200, { reference });
}
