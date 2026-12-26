'use strict';
// Accounts, sessions and match comments. No external packages. Stored in DATA_DIR/community.json.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const DIR = process.env.DATA_DIR || path.join(__dirname, 'data'), FILE = path.join(DIR, 'community.json');
const ADMINS = (process.env.ADMINS || '').toLowerCase().split(',').map(s => s.trim()).filter(Boolean);
const MONTH = 30 * 86400000;
let db = { users: [], sessions: [], comments: [] };
// A damaged file must stop the server: starting empty would overwrite every account.
if (fs.existsSync(FILE)) db = JSON.parse(fs.readFileSync(FILE, 'utf8'));
function save() {
  fs.mkdirSync(DIR, { recursive: true });
  fs.writeFileSync(FILE + '.tmp', JSON.stringify(db), { mode: 0o600 });
  fs.renameSync(FILE + '.tmp', FILE);
}
const scrypt = (pw, salt) => new Promise((ok, no) => crypto.scrypt(pw, salt, 64, (e, k) => e ? no(e) : ok(k)));
const sha = v => crypto.createHash('sha256').update(v).digest('hex');
const fail = (code, key) => Object.assign(Error(key), { code });

const hits = new Map();
setInterval(() => hits.clear(), 600000).unref();
function limit(key, max) {
  const n = (hits.get(key) || 0) + 1;
  hits.set(key, n);
  if (n > max) throw fail(429, 'slow');
}
const body = req => new Promise((ok, no) => {
  // Requiring JSON stops other websites from posting with a plain form.
  if (!String(req.headers['content-type']).startsWith('application/json')) return no(fail(415, 'bad'));
  let s = '';
  req.on('data', d => { s += d; if (s.length > 4000) { no(fail(413, 'long')); req.destroy(); } });
  req.on('end', () => { try { ok(JSON.parse(s) || {}); } catch { no(fail(400, 'bad')); } });
});

async function route(req, res, u) {
  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress).split(',').pop().trim();
  const token = String(req.headers.cookie || '').match(/(?:^|; )fs=([a-f0-9]{64})/)?.[1];
  const session = token && db.sessions.find(s => s.id === sha(token) && s.until > Date.now());
  const user = session && db.users.find(x => x.name === session.name);
  const me = () => user ? { name: user.name } : null;
  const cookie = (v, age) => res.setHeader('Set-Cookie', `fs=${v}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : ''}`);
  const route = req.method + ' ' + u.pathname;

  if (route === 'GET /api/auth/me') return me();
  if (route === 'POST /api/auth/register' || route === 'POST /api/auth/login') {
    limit('auth:' + ip, 15);
    const b = await body(req), name = String(b.name || '').trim(), pw = String(b.password || '');
    const same = () => db.users.find(x => x.name.toLowerCase() === name.toLowerCase());
    let account;
    if (u.pathname.endsWith('register')) {
      if (!/^[\p{L}\p{N}_]{3,20}$/u.test(name)) throw fail(400, 'name');
      if (pw.length < 8 || pw.length > 100) throw fail(400, 'password');
      const salt = crypto.randomBytes(16).toString('hex'), hash = (await scrypt(pw, salt)).toString('hex');
      if (same()) throw fail(409, 'taken');
      db.users.push(account = { name, salt, hash });
    } else {
      account = same();
      const key = await scrypt(pw.slice(0, 100), account?.salt || 'none');
      if (!account || !crypto.timingSafeEqual(key, Buffer.from(account.hash, 'hex'))) throw fail(401, 'wrong');
    }
    const fresh = crypto.randomBytes(32).toString('hex');
    db.sessions = db.sessions.filter(s => s.until > Date.now());
    db.sessions.push({ id: sha(fresh), name: account.name, until: Date.now() + MONTH });
    save(); cookie(fresh, MONTH / 1000);
    return { name: account.name };
  }
  if (route === 'POST /api/auth/logout') {
    await body(req);
    db.sessions = db.sessions.filter(s => s !== session); save(); cookie('', 0);
    return null;
  }
  const admin = user && ADMINS.includes(user.name.toLowerCase());
  const list = match => db.comments.filter(c => c.match === match).slice(-100).reverse()
    .map(c => ({ id: c.id, name: c.name, text: c.text, at: c.at, mine: !!user && (admin || c.name === user.name) }));
  if (route === 'GET /api/comments') return list(u.searchParams.get('match'));
  if (route === 'POST /api/comments' || route === 'POST /api/comments/delete') {
    const b = await body(req), match = String(b.match || '');
    if (!user) throw fail(401, 'login');
    if (!/^\d{1,12}$/.test(match)) throw fail(400, 'bad');
    if (u.pathname.endsWith('delete')) db.comments = db.comments.filter(c => !(c.id === b.id && (admin || c.name === user.name)));
    else {
      const text = String(b.text || '').trim();
      if (!text || text.length > 500) throw fail(400, 'long');
      limit('post:' + user.name, 10);
      db.comments.push({ id: crypto.randomUUID(), match, name: user.name, text, at: Date.now() });
    }
    save();
    return list(match);
  }
  throw fail(404, 'bad');
}

module.exports = async (req, res, u) => {
  const send = (code, o) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }); res.end(JSON.stringify(o)); };
  try { send(200, { data: await route(req, res, u) }); }
  catch (e) { if (typeof e.code !== 'number') console.error(e.message); send(typeof e.code === 'number' ? e.code : 500, { error: typeof e.code === 'number' ? e.message : 'server' }); }
};
