import http from "node:http";
import { readFileSync, readdirSync, mkdirSync } from "node:fs";
import { resolve, join, extname } from "node:path";
import { fileURLToPath } from "node:url";
import { randomUUID, createHash } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { serviceIds as SERVICE_IDS, specialtyIds as SPECIALTY_IDS, collections, providers, situations, paymentModels } from "./content.mjs";

const directory = fileURLToPath(new URL(".", import.meta.url));
const site = join(directory, "site");
const storage = resolve(process.env.DATA_DIR || join(directory, "private"));
mkdirSync(storage, {recursive:true, mode:0o700});
const db = new DatabaseSync(join(storage, "inquiries.sqlite"));
db.exec(`PRAGMA journal_mode=WAL;
 CREATE TABLE IF NOT EXISTS inquiries (
   reference TEXT PRIMARY KEY, token TEXT UNIQUE NOT NULL, digest TEXT NOT NULL,
   received TEXT NOT NULL, name TEXT NOT NULL, email TEXT NOT NULL,
   organization TEXT NOT NULL, practice TEXT NOT NULL, service TEXT NOT NULL, message TEXT NOT NULL
 );`);
// Columns added for the service plan builder
const columns = new Set(db.prepare("PRAGMA table_info(inquiries)").all().map(c => c.name));
for (const [name, def] of [["phone","TEXT NOT NULL DEFAULT ''"],["details","TEXT NOT NULL DEFAULT '{}'"]]) {
  if (!columns.has(name)) db.exec(`ALTER TABLE inquiries ADD COLUMN ${name} ${def}`);
}
if (process.argv[2] === "inbox") {
  console.log(JSON.stringify(db.prepare("SELECT reference,received,name,email,phone,organization,practice,service,details,message FROM inquiries ORDER BY received DESC").all().map(r => ({...r, details: JSON.parse(r.details || "{}")})),null,2));
  db.close();
  process.exit(0);
}

const assets = new Map();
const types = {".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"text/javascript; charset=utf-8",".webp":"image/webp",".svg":"image/svg+xml",".jpg":"image/jpeg",".jpeg":"image/jpeg",".png":"image/png",".avif":"image/avif",".ico":"image/x-icon",".woff2":"font/woff2"};
for (const folder of ["","assets/"]) {
  for (const entry of readdirSync(join(site,folder), {withFileTypes:true})) {
    if (entry.isFile() && types[extname(entry.name)]) assets.set("/"+folder+entry.name,join(site,folder,entry.name));
  }
}
const serviceIds = new Set(SERVICE_IDS);
const practiceIds = new Set(SPECIALTY_IDS);
const choiceSets = {collections:new Set(collections), providers:new Set(providers), situation:new Set(situations), payment:new Set([...paymentModels.map(m => m.id),"discuss"])};
function respond(res, status, object) {
  res.writeHead(status, {"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"});
  res.end(JSON.stringify(object));
}

const recent = new Map();
setInterval(() => {
  for (const [ip, window] of recent) if (window.until <= Date.now()) recent.delete(ip);
}, 60000).unref();

async function submit(req, res) {
  if (req.headers.origin && req.headers.origin !== "http://"+req.headers.host && req.headers.origin !== "https://"+req.headers.host) return respond(res,403,{error:"Please send the inquiry from this website."});
  if (req.headers["content-type"]?.split(";")[0] !== "application/json") return respond(res,415,{error:"Use the website inquiry form."});
  const sizeLimit = 18000;
  if (Number(req.headers["content-length"]) > sizeLimit) return respond(res,413,{error:"Please shorten your message."});
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > sizeLimit) return respond(res,413,{error:"Please shorten your message."});
    chunks.push(chunk);
  }
  let payload;
  try { payload = JSON.parse(Buffer.concat(chunks)); } catch { return respond(res,400,{error:"Please check the form and retry."}); }
  const limits = {name:100,email:254,organization:160,phone:40,message:3000,collections:40,providers:40,situation:60,payment:20};
  const values = {};
  for (const [key,max] of Object.entries(limits)) {
    const v = payload?.[key] ?? "";
    if (typeof v !== "string" || v.length > max) return respond(res,422,{error:"Please check the "+key+" field."});
    values[key] = v.trim();
  }
  const list = (v, allowed) => Array.isArray(v) && v.length <= allowed.size && v.every(x => typeof x === "string" && allowed.has(x)) ? [...new Set(v)] : null;
  const practices = list(payload?.practices ?? [], practiceIds);
  const services = list(payload?.services ?? [], serviceIds);
  if (!practices || !services) return respond(res,422,{error:"Please check your practice and service selections."});
  for (const key of Object.keys(choiceSets)) if (values[key] && !choiceSets[key].has(values[key])) return respond(res,422,{error:"Please check the "+key+" field."});
  const {name,email,organization,phone,message} = values;
  if (!name || !organization || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^[0-9a-f]{32}$/.test(payload.token) || !services.length) {
    return respond(res,422,{error:"Please add your name, a valid work email, your practice name and at least one service."});
  }
  const practice = practices.join(","), service = services.join(",");
  const details = JSON.stringify({collections:values.collections, providers:values.providers, situation:values.situation, payment:values.payment});
  values.practices = practice; values.services = service;
  const digest = createHash("sha256").update(JSON.stringify(values)).digest("hex");
  const existing = db.prepare("SELECT reference,digest FROM inquiries WHERE token=?").get(payload.token);
  if (existing) return existing.digest === digest ? respond(res,200,{reference:existing.reference}) : respond(res,409,{error:"Please edit the message and submit again."});
  const ip = req.socket.remoteAddress;
  let window = recent.get(ip);
  if (!window || window.until <= Date.now()) {
    window = {until:Date.now()+60000, count:0};
    recent.set(ip,window);
  }
  if (window.count >= 10) return respond(res,429,{error:"Please wait a minute before sending another inquiry."});
  const ref = "MA-"+randomUUID().slice(0,13).toUpperCase();
  db.prepare("INSERT INTO inquiries (reference,token,digest,received,name,email,organization,practice,service,message,phone,details) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)").run(ref,payload.token,digest,new Date().toISOString(),name,email,organization,practice,service,message,phone,details);
  window.count++;
  respond(res,201,{reference:ref});
}

const server = http.createServer(async (req,res) => {
  try {
    res.setHeader("X-Content-Type-Options","nosniff");
    res.setHeader("Referrer-Policy","same-origin");
    const path = new URL(req.url,"http://localhost").pathname;
    if (path === "/api/inquiries" && req.method === "POST") return await submit(req,res);
    if (!["HEAD","GET"].includes(req.method)) return respond(res,405,{error:"Method unavailable."});
    const file = assets.get(path === "/" ? "/index.html" : path);
    if (!file) {
      res.writeHead(404, {"Content-Type":"text/html; charset=utf-8"});
      return res.end('<!doctype html><meta name="viewport" content="width=device-width"><title>Page not found | Muhammad Ans</title><link rel="stylesheet" href="/assets/site.css"><main class="bound space"><h1>Page not found.</h1><p class="muted" style="margin:16px 0 28px">The page may have moved.</p><a class="textlink" href="/">Return to the homepage →</a></main>');
    }
    res.writeHead(200,{"Content-Type":types[extname(file)],"Cache-Control":"no-cache"});
    res.end(req.method === "HEAD" ? undefined : readFileSync(file));
  } catch {
    if (!res.headersSent) respond(res,500,{error:"The inquiry could not be processed. Please try again."});
    else res.end();
  }
});
const port = Number(process.env.PORT || 4327);
const host = process.env.HOST || "127.0.0.1";
server.listen(port,host,()=>console.log("Muhammad Ans website listening at http://"+host+":"+server.address().port));

