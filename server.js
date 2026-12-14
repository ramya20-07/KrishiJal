'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const [maj, min] = process.versions.node.split('.').map(Number);
if (maj < 22 || (maj === 22 && min < 13)) {
  console.error(`\nKrishiJal needs Node.js 22.13 or newer. You have ${process.versions.node}.\nInstall the LTS version from https://nodejs.org and run again.\n`);
  process.exit(1);
}
const { DatabaseSync } = require('node:sqlite');
const { CROPS, METHODS, SOIL, compute, buildMessage } = require('./lib/advice');
const { getWeather, geocode, todayStr } = require('./lib/weather');

const PORT = process.env.PORT || 3000;
const PUB = path.join(__dirname, 'public');
fs.mkdirSync(path.join(__dirname, 'data'), { recursive: true });
const db = new DatabaseSync(path.join(__dirname, 'data', 'krishijal.db'));
db.exec(`
CREATE TABLE IF NOT EXISTS users(
  id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, phone TEXT NOT NULL UNIQUE, email TEXT NOT NULL,
  pass_hash TEXT NOT NULL, salt TEXT NOT NULL, village TEXT NOT NULL, district TEXT NOT NULL, lat REAL, lon REAL,
  crop TEXT NOT NULL, sowing_date TEXT NOT NULL, land_acres REAL NOT NULL, soil TEXT NOT NULL, method TEXT NOT NULL,
  flow_lph REAL, last_irrigation TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, user_id INTEGER NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS messages(
  id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, kind TEXT NOT NULL, day TEXT NOT NULL,
  decision TEXT NOT NULL, body TEXT NOT NULL, is_read INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
`);
const q = {
  userByPhone: db.prepare('SELECT * FROM users WHERE phone=?'),
  userById: db.prepare('SELECT * FROM users WHERE id=?'),
  session: db.prepare('SELECT user_id FROM sessions WHERE token=?'),
  addSession: db.prepare('INSERT INTO sessions(token,user_id) VALUES(?,?)'),
  delSession: db.prepare('DELETE FROM sessions WHERE token=?'),
  addMsg: db.prepare('INSERT INTO messages(user_id,kind,day,decision,body) VALUES(?,?,?,?,?)'),
  msgs: db.prepare('SELECT * FROM messages WHERE user_id=? ORDER BY id DESC LIMIT 50'),
  dailyToday: db.prepare("SELECT id FROM messages WHERE user_id=? AND kind='daily' AND day=?"),
  readMsg: db.prepare('UPDATE messages SET is_read=1 WHERE id=? AND user_id=?'),
  unread: db.prepare('SELECT COUNT(*) AS n FROM messages WHERE user_id=? AND is_read=0'),
};

// ---------- helpers ----------
const hash = (pw, salt) => crypto.scryptSync(pw, salt, 64).toString('hex');
const clean = (s) => String(s ?? '').trim();
const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s));
const pub = (u) => { const { pass_hash, salt, ...rest } = u; return rest; };

function validate(b, partial) {
  const e = {}, v = {};
  const need = (k) => !partial || b[k] !== undefined;
  if (need('name')) { v.name = clean(b.name); if (v.name.length < 2 || v.name.length > 60) e.name = 'Enter your name'; }
  if (need('phone')) { v.phone = clean(b.phone); if (!/^\d{10}$/.test(v.phone)) e.phone = 'Phone number must be exactly 10 digits'; }
  if (need('email')) { v.email = clean(b.email).toLowerCase(); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.email)) e.email = 'Enter a valid email address'; }
  if (need('password') && !partial) { if (clean(b.password).length < 6) e.password = 'Password must be at least 6 characters'; }
  if (need('village')) { v.village = clean(b.village); if (!v.village) e.village = 'Enter your village or town'; }
  if (need('district')) { v.district = clean(b.district); if (!v.district) e.district = 'Enter your district'; }
  if (need('crop')) { v.crop = clean(b.crop); if (!CROPS[v.crop]) e.crop = 'Choose a crop'; }
  if (need('land_acres')) { v.land_acres = Number(b.land_acres); if (!(v.land_acres >= 0.1 && v.land_acres <= 500)) e.land_acres = 'Land size must be between 0.1 and 500 acres'; }
  if (need('sowing_date')) {
    v.sowing_date = clean(b.sowing_date);
    if (!isDate(v.sowing_date) || v.sowing_date > todayStr()) e.sowing_date = 'Sowing date must be today or earlier';
    else if ((Date.parse(todayStr()) - Date.parse(v.sowing_date)) / 864e5 > 800) e.sowing_date = 'Sowing date is too old';
  }
  if (need('last_irrigation')) { v.last_irrigation = clean(b.last_irrigation); if (!isDate(v.last_irrigation) || v.last_irrigation > todayStr()) e.last_irrigation = 'Enter the date you last watered (today or earlier)'; }
  if (need('soil')) { v.soil = clean(b.soil) || 'unsure'; if (!(v.soil in SOIL)) e.soil = 'Choose a soil type'; }
  if (need('method')) { v.method = clean(b.method); if (!METHODS[v.method]) e.method = 'Choose your irrigation method'; }
  if (b.flow_lph !== undefined) {
    const f = clean(b.flow_lph);
    if (f === '') v.flow_lph = null;
    else { v.flow_lph = Number(f); if (!(v.flow_lph >= 100 && v.flow_lph <= 500000)) e.flow_lph = 'Flow must be between 100 and 500000 litres per hour'; }
  }
  if (b.lat !== undefined && b.lon !== undefined && b.lat !== null && b.lon !== null && b.lat !== '') {
    const la = Number(b.lat), lo = Number(b.lon);
    if (la >= 6 && la <= 38 && lo >= 68 && lo <= 98) { v.lat = la; v.lon = lo; }
  }
  if (v.land_acres && v.sowing_date && v.last_irrigation && v.last_irrigation < v.sowing_date) { /* allowed: pre-sowing irrigation */ }
  return { e, v };
}

async function locate(v) {
  for (const term of [`${v.village}, ${v.district}`, v.village, v.district]) {
    const r = await geocode(term);
    if (r.length) return { lat: r[0].lat, lon: r[0].lon };
  }
  return { lat: null, lon: null };
}

async function makeMessage(u, kind, scenario) {
  const wx = await getWeather(u.lat, u.lon, scenario);
  const a = compute(u, wx);
  const body = { ...buildMessage(u, a), source: wx.source, scenario: scenario || 'live' };
  q.addMsg.run(u.id, kind, todayStr(), a.decision, JSON.stringify(body));
  return a;
}
const listMsgs = (uid) => q.msgs.all(uid).map((m) => ({ id: m.id, kind: m.kind, day: m.day, decision: m.decision, read: !!m.is_read, created_at: m.created_at, body: JSON.parse(m.body) }));

// ---------- http ----------
const json = (res, code, obj, headers = {}) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', ...headers }); res.end(JSON.stringify(obj)); };
const readBody = (req) => new Promise((ok, no) => {
  let s = ''; req.on('data', (c) => { s += c; if (s.length > 1e5) { no(new Error('too large')); req.destroy(); } });
  req.on('end', () => { try { ok(s ? JSON.parse(s) : {}); } catch (e) { no(new Error('bad json')); } });
});
const cookie = (req, n) => (req.headers.cookie || '').split(';').map((c) => c.trim().split('=')).find(([k]) => k === n)?.[1];
const authUser = (req) => { const t = cookie(req, 'kj'); const s = t && q.session.get(t); return s ? q.userById.get(s.user_id) : null; };
const setCookie = (t, age) => ({ 'Set-Cookie': `kj=${t}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${age}` });
function startSession(res, user, code = 200) { const t = crypto.randomBytes(24).toString('hex'); q.addSession.run(t, user.id); json(res, code, { user: pub(user) }, setCookie(t, 2592000)); }

async function api(req, res, url) {
  const p = url.pathname, m = req.method;
  if (p === '/api/geocode' && m === 'GET') return json(res, 200, { results: await geocode(clean(url.searchParams.get('q'))) });
  if (p === '/api/signup' && m === 'POST') {
    const b = await readBody(req), { e, v } = validate(b, false);
    if (Object.keys(e).length) return json(res, 400, { errors: e });
    if (q.userByPhone.get(v.phone)) return json(res, 409, { errors: { phone: 'This phone number is already registered. Please sign in.' } });
    const loc = v.lat != null ? { lat: v.lat, lon: v.lon } : await locate(v);
    const salt = crypto.randomBytes(16).toString('hex');
    db.prepare(`INSERT INTO users(name,phone,email,pass_hash,salt,village,district,lat,lon,crop,sowing_date,land_acres,soil,method,flow_lph,last_irrigation)
      VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(v.name, v.phone, v.email, hash(clean(b.password), salt), salt, v.village, v.district, loc.lat, loc.lon,
      v.crop, v.sowing_date, v.land_acres, v.soil, v.method, v.flow_lph ?? null, v.last_irrigation);
    const u = q.userByPhone.get(v.phone);
    await makeMessage(u, 'daily');
    return startSession(res, u, 201);
  }
  if (p === '/api/login' && m === 'POST') {
    const b = await readBody(req), u = q.userByPhone.get(clean(b.phone));
    if (!u || hash(clean(b.password), u.salt) !== u.pass_hash) return json(res, 401, { error: 'Phone number or password is incorrect' });
    return startSession(res, u);
  }
  if (p === '/api/logout' && m === 'POST') { const t = cookie(req, 'kj'); if (t) q.delSession.run(t); return json(res, 200, { ok: true }, setCookie('', 0)); }

  const u = authUser(req);
  if (!u) return json(res, 401, { error: 'Please sign in' });
  if (p === '/api/me' && m === 'GET') return json(res, 200, { user: pub(u), unread: q.unread.get(u.id).n });
  if (p === '/api/me' && m === 'PUT') {
    const b = await readBody(req), { e, v } = validate(b, true);
    if (Object.keys(e).length) return json(res, 400, { errors: e });
    if (v.phone && v.phone !== u.phone && q.userByPhone.get(v.phone)) return json(res, 409, { errors: { phone: 'This phone number is already registered' } });
    delete v.password;
    if ((v.village && v.village !== u.village) || (v.district && v.district !== u.district)) Object.assign(v, v.lat != null ? {} : await locate({ village: v.village || u.village, district: v.district || u.district }));
    const keys = Object.keys(v); if (!keys.length) return json(res, 200, { user: pub(u) });
    db.prepare(`UPDATE users SET ${keys.map((k) => k + '=?').join(',')} WHERE id=?`).run(...keys.map((k) => v[k]), u.id);
    return json(res, 200, { user: pub(q.userById.get(u.id)) });
  }
  if (p === '/api/dashboard' && m === 'GET') {
    const wx = await getWeather(u.lat, u.lon, null), a = compute(u, wx);
    return json(res, 200, { advice: a, message: buildMessage(u, a), source: wx.source, today: todayStr() });
  }
  if (p === '/api/irrigated' && m === 'POST') { db.prepare('UPDATE users SET last_irrigation=? WHERE id=?').run(todayStr(), u.id); return json(res, 200, { user: pub(q.userById.get(u.id)) }); }
  if (p === '/api/messages' && m === 'GET') {
    if (!q.dailyToday.get(u.id, todayStr())) await makeMessage(u, 'daily');
    return json(res, 200, { messages: listMsgs(u.id), unread: q.unread.get(u.id).n });
  }
  if (p === '/api/messages/demo' && m === 'POST') {
    const b = await readBody(req), sc = ['live', 'hot', 'rain', 'dry'].includes(b.scenario) ? b.scenario : 'live';
    await makeMessage(u, 'demo', sc);
    return json(res, 200, { messages: listMsgs(u.id), unread: q.unread.get(u.id).n });
  }
  const mm = p.match(/^\/api\/messages\/(\d+)\/read$/);
  if (mm && m === 'POST') { q.readMsg.run(Number(mm[1]), u.id); return json(res, 200, { unread: q.unread.get(u.id).n }); }
  return json(res, 404, { error: 'Not found' });
}

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };
http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname.startsWith('/api/')) return await api(req, res, url);
    let f = path.normalize(path.join(PUB, url.pathname === '/' ? 'index.html' : url.pathname));
    if (!f.startsWith(PUB) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(PUB, 'index.html');
    res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(res);
  } catch (err) {
    console.error(err);
    if (!res.headersSent) json(res, 500, { error: 'Something went wrong. Please try again.' });
  }
}).listen(PORT, () => console.log(`\nKrishiJal is running.\nOpen http://localhost:${PORT} in your browser.\n(Press Ctrl+C to stop)\n`));
