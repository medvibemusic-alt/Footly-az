'use strict';
// Transfer Center routes. Confirmed moves: Transfermarkt data via API.SH. Rumours: Sportmonks.
// Everything returned here is copied or parsed from those responses; missing fields stay null.

const TOKEN = () => process.env.SPORTMONKS_TOKEN;
const LEAGUES = ['GB1', 'ES1', 'IT1', 'L1', 'FR1', 'TR1', 'AZ1', 'SA1', 'PO1', 'NL1', 'MLS1'];
const MIN_FEES = [0, 1000000, 10000000, 25000000, 50000000];

const pad = n => String(n).padStart(2, '0');
// latest-transfers sends DD/MM/YYYY; player history sends YYYY-MM-DD.
function isoDate(v) {
  const s = String(v || '');
  if (/^\d{4}-\d\d-\d\d/.test(s)) return s.slice(0, 10);
  const m = s.match(/^(\d{1,2})[/.](\d{1,2})[/.](\d{4})$/);
  return m && +m[2] <= 12 && +m[1] <= 31 ? `${m[3]}-${pad(m[2])}-${pad(m[1])}` : null;
}

// Calendar approximation of the European windows: Jun-Sep summer, Dec-Feb winter.
function windowOf(date) {
  if (!date) return null;
  const y = +date.slice(0, 4), m = +date.slice(5, 7);
  if (m >= 6 && m <= 9) return 'summer-' + y;
  if (m === 12) return 'winter-' + (y + 1);
  if (m <= 2) return 'winter-' + y;
  return null;
}

function money(text) {
  const m = String(text || '').replace(/\s/g, '').match(/€([\d.]+)(bn|m|k|th\.)?/i);
  if (!m) return null;
  const unit = (m[2] || '').toLowerCase();
  return Math.round(+m[1] * (unit === 'bn' ? 1e9 : unit === 'm' ? 1e6 : unit ? 1e3 : 1));
}
function fee(raw) {
  const display = String((raw && typeof raw === 'object' ? raw.display : raw) || '').trim();
  const l = display.toLowerCase(), eur = money(display);
  let kind = 'unknown';
  if (l.includes('end of loan')) kind = 'loan-end';
  else if (l.includes('loan')) kind = 'loan';
  else if (l.includes('free')) kind = 'free';
  else if (eur !== null) kind = 'fee';
  else if (l === '?' || l === '-') kind = 'undisclosed';
  return { kind, eur, display: display || null };
}

const clubLogo = id => /^\d+$/.test(id || '') ? `https://img.a.transfermarkt.technology/wappen/head/${id}.png` : null;
const club = c => c ? { id: c.id || null, name: c.name || null, country: c.country || null, logo: c.logo || clubLogo(c.id) } : null;

function confirmed(x) {
  const date = isoDate(x.date);
  return {
    key: [x.player_id, date, x.from?.id, x.to?.id].join('|'),
    playerId: String(x.player_id), name: x.name, position: x.position || null, age: x.age ?? null,
    nationalities: x.nationalities || [], from: club(x.from), to: club(x.to), date, window: windowOf(date),
    fee: fee(x.fee), marketValue: x.market_value || null, photo: x.image || null, url: x.url || null
  };
}

function rumour(x) {
  const p = x.player || {}, from = x.fromteam || x.fromTeam, to = x.toteam || x.toTeam;
  const team = t => t ? { name: t.name || null, logo: t.image_path || null } : null;
  const date = isoDate(x.date);
  let url = null;
  try { const u = new URL(String(x.source_url).trim()); if (/^https?:$/.test(u.protocol)) url = u.href; } catch {}
  return {
    key: String(x.id), name: p.display_name || p.name || null, photo: p.image_path || null,
    from: team(from), to: team(to), date, window: windowOf(date),
    amount: x.amount ?? null, currency: x.currency || null,
    probability: x.probability || null, status: x.status?.name || null, type: x.type?.name || null,
    source: x.source_name || null, sourceUrl: url
  };
}

module.exports = ({ tm, peek }) => {
  const smCache = new Map();
  async function rumourPage(page) {
    const old = smCache.get(page);
    if (old && Date.now() - old.at < 1800000) return old;
    if (old?.pending) return old.pending;
    const url = 'https://api.sportmonks.com/v3/football/transfer-rumours?include=player;fromTeam;toTeam;status;type&order=desc&per_page=50&page=' + page;
    const job = (async () => {
      try {
        const r = await fetch(url, { headers: { Authorization: TOKEN() }, signal: AbortSignal.timeout(15000) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok || !Array.isArray(j.data)) throw Error(j.message || 'Rumour provider error (HTTP ' + r.status + ').');
        const value = { data: j.data, more: !!j.pagination?.has_more, at: Date.now() };
        smCache.set(page, value);
        return value;
      } catch (e) {
        if (old?.data) { smCache.set(page, old); return { ...old, stale: e.message }; }
        smCache.delete(page);
        throw e;
      }
    })();
    smCache.set(page, { ...old, at: old?.at || 0, pending: job });
    return job;
  }

  // Live headlines from the GDELT Project (no key). GDELT asks for at most one request every 5 seconds.
  const NEWS = {
    en: 'transfer (football OR soccer) sourcelang:english',
    tr: 'transfer (futbol OR futbolcu) sourcelang:turkish',
    az: 'transfer (futbol OR futbolçu) sourcelang:azerbaijani'
  };
  const newsCache = {};
  let queue = Promise.resolve(), last = 0;
  function news(language) {
    const c = newsCache[language] ||= { at: 0 };
    if (c.data && Date.now() - c.at < 600000) return Promise.resolve(c);
    return c.p ||= (queue = queue.catch(() => {}).then(async () => {
      try {
        await new Promise(done => setTimeout(done, Math.max(0, last + 5500 - Date.now())));
        last = Date.now();
        const url = 'https://api.gdeltproject.org/api/v2/doc/doc?' + new URLSearchParams({ query: NEWS[language], mode: 'artlist', format: 'json', maxrecords: '50', timespan: '3d', sort: 'datedesc' });
        const r = await fetch(url, { signal: AbortSignal.timeout(20000) });
        const j = await r.json().catch(() => null);
        if (!r.ok || !j) throw Error(r.status === 429 ? 'The news source is busy. Try again in a minute.' : 'The news source is unavailable.');
        const seen = new Set(), items = [];
        for (const a of j.articles || []) {
          const title = String(a.title || '').trim(), key = title.toLowerCase();
          if (!title || seen.has(key) || !/^https?:\/\//i.test(a.url)) continue;
          seen.add(key);
          const t = String(a.seendate || '').match(/^(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)(\d\d)Z$/);
          items.push({ title, url: a.url, site: a.domain || null, seen: t ? `${t[1]}-${t[2]}-${t[3]}T${t[4]}:${t[5]}:${t[6]}Z` : null });
        }
        Object.assign(c, { data: items, at: Date.now() });
        return { data: items, at: c.at };
      } catch (e) {
        if (e.name === 'TimeoutError' || e.name === 'TypeError') e = Error('The news source did not respond.');
        if (c.data) return { data: c.data, at: c.at, stale: e.message };
        throw e;
      } finally { c.p = null; }
    }));
  }

  const count = (s, max) => Math.min(max, Math.max(1, parseInt(s.get('pages') || '1', 10) || 1));

  return {
    'tc-feed': async s => {
      const pages = count(s, 20), league = s.get('league') || '', min = +(s.get('minFee') || 0);
      if (league && !LEAGUES.includes(league)) throw Error('Unknown league.');
      if (!MIN_FEES.includes(min)) throw Error('Unsupported minimum fee.');
      const params = {};
      if (league) params.competition_id = league;
      if (min) params.min_fee = min;
      const items = new Map();
      let page = 1, loaded = 0, oldest = Infinity, stale, more = true;
      while (more && loaded < pages) {
        let r;
        try { r = await tm('latest-transfers', { ...params, page }, 21600); }
        catch (e) { if (!loaded) throw e; stale = e.message; break; }
        if (!Array.isArray(r.data.transfers)) throw Error('Unexpected response from the transfer provider.');
        for (const x of r.data.transfers) { const row = confirmed(x); items.set(row.key, row); }
        loaded++; oldest = Math.min(oldest, r.at); stale = r.stale || stale;
        more = !!r.data.next_page; page = r.data.next_page;
      }
      // Attach contract dates already in the cache; this costs no extra credits.
      for (const row of items.values()) {
        const d = peek('player', { player_id: row.playerId });
        const t = d?.transfers?.find(t => t.date === row.date && String(t.to?.id) === String(row.to?.id));
        if (t?.contract_until) row.contractUntil = t.contract_until;
      }
      return { data: { items: [...items.values()], pages: loaded, more }, at: oldest, stale };
    },

    'tc-player': async s => {
      const id = s.get('id') || '';
      if (!/^\d{1,9}$/.test(id)) throw Error('Invalid id');
      const r = await tm('player', { player_id: id }, 21600), p = r.data;
      const current = p.clubs?.find(c => c.type === 'current') || p.clubs?.[0];
      return {
        at: r.at, stale: r.stale,
        data: {
          id, name: p.name, photo: p.image || null, url: p.url || null, age: p.age ?? null, position: p.position || null,
          club: club(current?.club), contractUntil: p.contract_until || null, lastRenewal: p.last_contract_renewal || null,
          marketValue: p.market_value?.display || null,
          transfers: (p.transfers || []).map(t => ({
            date: isoDate(t.date), season: t.season || null, pending: !!t.pending, from: club(t.from), to: club(t.to),
            fee: fee(t.fee), contractUntil: t.contract_until || null
          })).sort((a, b) => String(b.date).localeCompare(String(a.date)))
        }
      };
    },

    'tc-search': async s => {
      const q = (s.get('q') || '').trim();
      if (q.length < 2 || q.length > 60) throw Error('Enter at least 2 characters.');
      const r = await tm('search', { q }, 21600);
      return {
        at: r.at, stale: r.stale,
        data: (r.data.players || []).map(p => ({ id: String(p.player_id), name: p.name, photo: p.image || null, club: p.club?.name || null, age: p.age ?? null }))
      };
    },

    'tc-news': async s => {
      const language = s.get('lang') || 'en';
      if (!Object.hasOwn(NEWS, language)) throw Error('Unsupported language.');
      const r = await news(language);
      return { data: { items: r.data }, at: r.at, stale: r.stale };
    },

    'tc-clubs': async s => {
      const q = (s.get('q') || '').trim();
      if (q.length < 2 || q.length > 60) throw Error('Enter at least 2 characters.');
      const r = await tm('search', { q }, 21600);
      return { at: r.at, stale: r.stale, data: (r.data.clubs || []).map(c => ({ id: String(c.club_id), name: c.name, country: c.country || null })) };
    },

    'tc-club': async s => {
      const id = s.get('id') || '';
      if (!/^\d{1,9}$/.test(id)) throw Error('Invalid id');
      const r = await tm('club/transfers', { club_id: id }, 21600), d = r.data;
      const list = a => (a || []).map(p => ({ playerId: String(p.player_id), name: p.name, position: p.position || null, photo: p.image || null, other: p.club?.name || null, fee: fee(p.loan && !/loan/i.test(p.fee) ? 'loan transfer' : p.fee) }));
      return { at: r.at, stale: r.stale, data: { id, name: d.club, season: d.season_label || null, arrivals: list(d.arrivals), departures: list(d.departures), spent: d.expenditure || null, income: d.income || null, balance: d.balance || null } };
    },

    'tc-rumours': async s => {
      if (!TOKEN()) throw Error('NOT_CONFIGURED');
      const pages = count(s, 6), items = [];
      let oldest = Infinity, stale, more = true, loaded = 0;
      while (more && loaded < pages) {
        let r;
        try { r = await rumourPage(loaded + 1); }
        catch (e) { if (!loaded) throw e; stale = e.message; break; }
        items.push(...r.data.map(rumour).filter(x => x.name));
        loaded++; oldest = Math.min(oldest, r.at); more = r.more; stale = r.stale || stale;
      }
      return { data: { items, pages: loaded, more }, at: oldest, stale };
    }
  };
};
Object.assign(module.exports, { isoDate, windowOf, money, fee, LEAGUES });
