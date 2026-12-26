'use strict';
// Transfer Center UI. Uses $, esc, lang, open() from the main page script.
window.TransferCenter = (() => {
  const T = {
    en: { title:'Transfer Center', clubs:'Clubs', findClub:'Find a club', find:'Search', follow:'Follow', unfollow:'Unfollow', arrivals:'Arrivals', departures:'Departures', spent:'Spent', income:'Income', balance:'Balance', noClubs:'Search for a club and follow it. Its arrivals and departures appear here.', noMatch:'No club found.', news:'News', newsNote:'Press headlines from the last 3 days. A headline is not a confirmed transfer.', searchNews:'Search headlines', google:'Search on Google', noNews:'No headlines match.', intro:'Completed moves and press rumours are kept in separate lists, from separate data providers.', confirmed:'Confirmed', rumours:'Rumours', top:'Top fees',
      search:'Search player or club', window:'Transfer window', all:'All', summer:'Summer', winter:'Winter', outside:'Outside windows', league:'League', deal:'Deal type', fee:'Paid fee', free:'Free', loan:'Loan', loanEnd:'End of loan', undisclosed:'Undisclosed', unknown:'Not stated',
      pos:'Position', sort:'Sort by', newest:'Newest', highest:'Highest fee', name:'Player name', likelihood:'Likelihood', low:'Low', medium:'Medium', high:'High', reset:'Reset filters',
      loading:'Loading transfers…', none:'No loaded transfers match these filters. Reset them or load older records.', retry:'Try again', more:'Load older records', shown:'shown of', loaded:'loaded', covers:'dates', updated:'Updated',
      topNote:'Highest fees among loaded moves of €10M or more. This is not an all-time record list.', feeLabel:'Transfer fee', reported:'Reported fee', date:'Date', effective:'Takes effect', contract:'Contract until', showContract:'Contract and history', left:'left', years:'y', months:'mo', expired:'ended', na:'Not published',
      from:'From', to:'To', rumour:'Rumour', source:'Read source', noSource:'No source link supplied', reportedOn:'Reported', status:'Provider status', current:'Current contract', value:'Market value', history:'Transfer history', pending:'Pending, not completed', profile:'Transfermarkt profile',
      allPlayers:'Search all players for', notConfigured:'Rumours are not set up. Add SPORTMONKS_TOKEN on the server (needs the Sportmonks Transfer Rumours add-on). No sample rumours are shown.', note:'Windows are grouped by date: June to September is summer, December to February is winter. Exact dates differ by country.', stale:'Could not refresh. Showing earlier data.', noPlayers:'No players found.' },
    az: { title:'Transfer mərkəzi', clubs:'Klublar', findClub:'Klub tap', find:'Axtar', follow:'İzlə', unfollow:'İzləmədən çıx', arrivals:'Gələnlər', departures:'Gedənlər', spent:'Xərc', income:'Gəlir', balance:'Balans', noClubs:'Klub axtarın və izləyin. Gələn və gedən futbolçular burada görünəcək.', noMatch:'Klub tapılmadı.', news:'Gündəm', newsNote:'Son 3 günün mətbuat başlıqları. Başlıq təsdiqlənmiş transfer demək deyil.', searchNews:'Başlıqlarda axtar', google:'Google-da axtar', noNews:'Uyğun başlıq yoxdur.', intro:'Rəsmiləşmiş keçidlər və mətbuat şayiələri ayrı siyahılarda, ayrı mənbələrdən göstərilir.', confirmed:'Təsdiqlənmiş', rumours:'Şayiələr', top:'Ən bahalı',
      search:'Futbolçu və ya klub axtar', window:'Transfer pəncərəsi', all:'Hamısı', summer:'Yay', winter:'Qış', outside:'Pəncərədən kənar', league:'Liqa', deal:'Sövdələşmə növü', fee:'Ödənişli', free:'Azad agent', loan:'İcarə', loanEnd:'İcarənin sonu', undisclosed:'Açıqlanmayıb', unknown:'Göstərilməyib',
      pos:'Mövqe', sort:'Sıralama', newest:'Ən yeni', highest:'Ən yüksək məbləğ', name:'Futbolçu adı', likelihood:'Ehtimal', low:'Aşağı', medium:'Orta', high:'Yüksək', reset:'Filtrləri sıfırla',
      loading:'Transferlər yüklənir…', none:'Bu filtrlərə uyğun transfer yoxdur. Filtrləri sıfırlayın və ya köhnə qeydləri yükləyin.', retry:'Yenidən cəhd et', more:'Köhnə qeydləri yüklə', shown:'göstərilir, cəmi', loaded:'yüklənib', covers:'tarixlər', updated:'Yenilənib',
      topNote:'Yüklənmiş 10 milyon avro və yuxarı keçidlər arasında ən yüksək məbləğlər. Bu, bütün dövrlərin rekord siyahısı deyil.', feeLabel:'Transfer məbləği', reported:'Bildirilən məbləğ', date:'Tarix', effective:'Qüvvəyə minir', contract:'Müqavilə bitir', showContract:'Müqavilə və tarixçə', left:'qalıb', years:'il', months:'ay', expired:'bitib', na:'Dərc edilməyib',
      from:'Haradan', to:'Hara', rumour:'Şayiə', source:'Mənbəni oxu', noSource:'Mənbə linki verilməyib', reportedOn:'Xəbər tarixi', status:'Provayder statusu', current:'Hazırkı müqavilə', value:'Bazar dəyəri', history:'Transfer tarixçəsi', pending:'Gözləmədə, tamamlanmayıb', profile:'Transfermarkt profili',
      allPlayers:'Bütün futbolçularda axtar:', notConfigured:'Şayiələr qurulmayıb. Serverə SPORTMONKS_TOKEN əlavə edin (Sportmonks Transfer Rumours əlavəsi tələb olunur). Nümunə şayiə göstərilmir.', note:'Pəncərələr tarixə görə qruplaşdırılıb: iyun–sentyabr yay, dekabr–fevral qış. Dəqiq tarixlər ölkəyə görə fərqlənir.', stale:'Yeniləmək olmadı. Əvvəlki məlumat göstərilir.', noPlayers:'Futbolçu tapılmadı.' },
    tr: { title:'Transfer Merkezi', clubs:'Kulüpler', findClub:'Kulüp bul', find:'Ara', follow:'Takip et', unfollow:'Takipten çık', arrivals:'Gelenler', departures:'Gidenler', spent:'Harcama', income:'Gelir', balance:'Denge', noClubs:'Bir kulüp arayıp takip edin. Gelen ve giden oyuncular burada görünür.', noMatch:'Kulüp bulunamadı.', news:'Gündem', newsNote:'Son 3 günün basın başlıkları. Bir başlık, onaylanmış transfer demek değildir.', searchNews:'Başlıklarda ara', google:'Google’da ara', noNews:'Eşleşen başlık yok.', intro:'Resmileşen transferler ve basın söylentileri ayrı listelerde, ayrı kaynaklardan gösterilir.', confirmed:'Onaylanan', rumours:'Söylentiler', top:'En pahalı',
      search:'Oyuncu veya kulüp ara', window:'Transfer dönemi', all:'Tümü', summer:'Yaz', winter:'Kış', outside:'Dönem dışı', league:'Lig', deal:'Anlaşma türü', fee:'Bonservisli', free:'Bedelsiz', loan:'Kiralık', loanEnd:'Kiralık sonu', undisclosed:'Açıklanmadı', unknown:'Belirtilmemiş',
      pos:'Mevki', sort:'Sıralama', newest:'En yeni', highest:'En yüksek bedel', name:'Oyuncu adı', likelihood:'Olasılık', low:'Düşük', medium:'Orta', high:'Yüksek', reset:'Filtreleri sıfırla',
      loading:'Transferler yükleniyor…', none:'Bu filtrelere uyan transfer yok. Filtreleri sıfırlayın veya eski kayıtları yükleyin.', retry:'Tekrar dene', more:'Eski kayıtları yükle', shown:'gösteriliyor, toplam', loaded:'yüklendi', covers:'tarihler', updated:'Güncellendi',
      topNote:'Yüklenen 10 milyon avro ve üzeri transferler arasındaki en yüksek bedeller. Tüm zamanların rekor listesi değildir.', feeLabel:'Bonservis', reported:'Bildirilen bedel', date:'Tarih', effective:'Yürürlük', contract:'Sözleşme bitişi', showContract:'Sözleşme ve geçmiş', left:'kaldı', years:'yıl', months:'ay', expired:'bitti', na:'Yayınlanmadı',
      from:'Eski kulüp', to:'Yeni kulüp', rumour:'Söylenti', source:'Kaynağı oku', noSource:'Kaynak bağlantısı verilmedi', reportedOn:'Haber tarihi', status:'Sağlayıcı durumu', current:'Güncel sözleşme', value:'Piyasa değeri', history:'Transfer geçmişi', pending:'Beklemede, tamamlanmadı', profile:'Transfermarkt profili',
      allPlayers:'Tüm oyuncularda ara:', notConfigured:'Söylentiler kurulu değil. Sunucuya SPORTMONKS_TOKEN ekleyin (Sportmonks Transfer Rumours eklentisi gerekir). Örnek söylenti gösterilmez.', note:'Dönemler tarihe göre gruplanır: haziran–eylül yaz, aralık–şubat kış. Kesin tarihler ülkeye göre değişir.', stale:'Yenilenemedi. Önceki veri gösteriliyor.', noPlayers:'Oyuncu bulunamadı.' }
  };
  const x = k => (T[lang] || T.en)[k];
  const LEAGUES = [['GB1','Premier League'],['ES1','La Liga'],['IT1','Serie A'],['L1','Bundesliga'],['FR1','Ligue 1'],['TR1','Süper Lig'],['AZ1','Azərbaycan Premyer Liqası'],['SA1','Saudi Pro League'],['PO1','Liga Portugal'],['NL1','Eredivisie'],['MLS1','MLS']];
  const PAGES = { confirmed: 4, top: 8, rumours: 2 };
  const fresh = () => ({ q:'', window:'', deal:'', pos:'', prob:'', sort:'newest' });
  let view = 'confirmed', f = fresh(), league = '', root = null, seq = 0;
  const store = {}, pages = { ...PAGES };

  const locale = () => ({ az:'az-AZ', en:'en-GB', tr:'tr-TR' })[lang];
  const day = d => d ? new Date(d + 'T12:00:00').toLocaleDateString(locale(), { day:'numeric', month:'short', year:'numeric' }) : x('na');
  const today = () => new Date().toLocaleDateString('en-CA');
  const windowName = w => w ? x(w.split('-')[0]) + ' ' + w.split('-')[1] : x('outside');
  const fold = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').replace(/ə/gi, 'e').toLowerCase();
  const safe = u => /^https?:\/\//i.test(u || '') ? u : '';

  async function api(path) {
    let r, j;
    try { r = await fetch('/api/' + path, { signal: AbortSignal.timeout(60000) }); j = await r.json(); }
    catch { throw Error('Server unreachable.'); }
    if (!r.ok) throw Error(j.error);
    return j;
  }

  const photo = (src, name) => `<span class="tc-photo">${esc(String(name || '?').split(/\s+/).map(w => w[0]).slice(0, 2).join(''))}${safe(src) ? `<img src="${esc(src)}" alt="${esc(name)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}</span>`;
  const club = (c, label) => `<div class="tc-club">${safe(c?.logo) ? `<img src="${esc(c.logo)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}<span><small>${label}</small>${esc(c?.name || x('na'))}</span></div>`;
  const route = (a, b) => `<div class="tc-route">${club(a, x('from'))}<span aria-hidden="true">→</span>${club(b, x('to'))}</div>`;
  const feeText = fe => {
    const label = { free:x('free'), loan:x('loan'), 'loan-end':x('loanEnd'), undisclosed:x('undisclosed'), unknown:x('unknown') }[fe.kind];
    if (fe.kind === 'fee') return fe.display;
    return fe.kind === 'loan' && fe.eur ? `${label} ${fe.display.match(/€.*$/)?.[0] || ''}` : label;
  };
  function remaining(end) {
    if (!end) return '';
    const months = Math.floor((new Date(end) - Date.now()) / 2629800000);
    if (new Date(end) < Date.now()) return x('expired');
    return `${months >= 12 ? Math.floor(months / 12) + ' ' + x('years') + ' ' : ''}${months % 12} ${x('months')} ${x('left')}`;
  }

  const googleLink = name => `<a class="tc-btn" href="https://www.google.com/search?tbm=nws&q=${encodeURIComponent(name + ' transfer')}" target="_blank" rel="noopener noreferrer">${x('google')}</a>`;
  const newsCard = r => `<article class="tc-card">
      <a class="tc-headline" href="${esc(safe(r.url))}" target="_blank" rel="noopener noreferrer">${esc(r.title)}</a>
      <div class="tc-sub">${esc(r.site || '')}${r.seen ? ', ' + new Date(r.seen).toLocaleString(locale(), { dateStyle:'medium', timeStyle:'short' }) : ''}</div>
    </article>`;

  function confirmedCard(r, i) {
    const future = r.date > today();
    return `<article class="tc-card">
      <div class="tc-head">${photo(r.photo, r.name)}<div><div class="tc-name">${view === 'top' ? `<span class="tc-rank">${i + 1}.</span> ` : ''}${esc(r.name)}</div><div class="tc-sub">${esc([r.position, r.age, r.nationalities.join(', ')].filter(Boolean).join(', '))}</div></div><span class="tc-tag">✓ ${x('confirmed')}</span></div>
      ${route(r.from, r.to)}
      <div class="tc-facts"><div><div class="tc-sub">${x('feeLabel')}</div><div class="tc-fee">${esc(feeText(r.fee))}</div></div><div><div>${future ? x('effective') + ' ' : ''}${day(r.date)}</div><div class="tc-sub">${windowName(r.window)}</div>${r.contractUntil ? `<div>${x('contract')} ${day(r.contractUntil)}</div>` : ''}</div></div>
      <div class="tc-actions"><button class="tc-btn" data-tc-player="${esc(r.playerId)}">${x('showContract')}</button>${googleLink(r.name)}</div>
    </article>`;
  }
  function rumourCard(r) {
    let amount = x('na');
    if (r.amount > 0 && r.currency) { try { amount = new Intl.NumberFormat(locale(), { style:'currency', currency:r.currency, notation:'compact', maximumFractionDigits:2 }).format(r.amount); } catch { amount = r.amount + ' ' + r.currency; } }
    return `<article class="tc-card rumour">
      <div class="tc-head">${photo(r.photo, r.name)}<div><div class="tc-name">${esc(r.name)}</div><div class="tc-sub">${esc(r.type || '')}</div></div><span class="tc-tag">? ${x('rumour')}</span></div>
      ${route(r.from, r.to)}
      <div class="tc-facts"><div><div class="tc-sub">${x('reported')}</div><div class="tc-fee">${esc(amount)}</div></div><div><div>${x('reportedOn')} ${day(r.date)}</div><div>${x('likelihood')}: ${esc(r.probability ? x(r.probability.toLowerCase()) || r.probability : x('na'))}</div>${r.status ? `<div class="tc-sub">${x('status')}: ${esc(r.status)}</div>` : ''}</div></div>
      <div class="tc-sub">${esc(r.source || '')}</div>
      <div class="tc-actions">${r.sourceUrl ? `<a class="tc-btn" href="${esc(r.sourceUrl)}" target="_blank" rel="noopener noreferrer">${x('source')}</a>` : `<span class="tc-sub">${x('noSource')}</span>`}${googleLink(r.name)}</div>
    </article>`;
  }

  function filtered(items) {
    const q = fold(f.q);
    const rows = items.filter(r =>
      (!q || fold([r.name, r.from?.name, r.to?.name].join(' ')).includes(q)) &&
      (!f.window || (f.window === 'outside' ? !r.window : f.window.includes('-') ? r.window === f.window : r.window?.startsWith(f.window))) &&
      (view === 'rumours' ? !f.prob || r.probability === f.prob : (!f.deal || r.fee.kind === f.deal) && (!f.pos || r.position === f.pos)));
    const value = r => view === 'rumours' ? r.amount ?? -1 : r.fee.eur ?? -1;
    const sort = view === 'top' ? 'highest' : f.sort;
    rows.sort((a, b) => sort === 'highest' ? value(b) - value(a) : sort === 'name' ? String(a.name).localeCompare(b.name) : String(b.date).localeCompare(String(a.date)));
    // Top fees ranks money actually paid for permanent moves.
    return view === 'top' ? rows.filter(r => r.fee.kind === 'fee').slice(0, 25) : rows;
  }

  const options = (list, value) => list.map(([v, label]) => `<option value="${esc(v)}"${v === value ? ' selected' : ''}>${esc(label)}</option>`).join('');
  const select = (key, label, list, value) => `<label>${label}<select data-tc-filter="${key}">${options(list, value)}</select></label>`;

  function drawFilters(items) {
    if (view === 'news') return fill(`<label class="wide">${x('searchNews')}<input type="search" data-tc-filter="q" value="${esc(f.q)}" autocomplete="off"></label>`);
    const windows = [...new Set(items.map(r => r.window).filter(Boolean))].sort().reverse();
    if (f.window.includes('-') && !windows.includes(f.window)) windows.push(f.window);
    let html = `<label class="wide">${x('search')}<input type="search" data-tc-filter="q" value="${esc(f.q)}" autocomplete="off"></label>`;
    html += select('window', x('window'), [['', x('all')], ['summer', x('summer')], ['winter', x('winter')], ...windows.map(w => [w, windowName(w)]), ['outside', x('outside')]], f.window);
    if (view === 'rumours') html += select('prob', x('likelihood'), [['', x('all')], ['HIGH', x('high')], ['MEDIUM', x('medium')], ['LOW', x('low')]], f.prob);
    else {
      html += select('league', x('league'), [['', x('all')], ...LEAGUES], league);
      if (view === 'confirmed') html += select('deal', x('deal'), [['', x('all')], ['fee', x('fee')], ['free', x('free')], ['loan', x('loan')], ['loan-end', x('loanEnd')], ['undisclosed', x('undisclosed')]], f.deal);
      const positions = [...new Set([...items.map(r => r.position), f.pos].filter(Boolean))].sort();
      html += select('pos', x('pos'), [['', x('all')], ...positions.map(p => [p, p])], f.pos);
    }
    if (view !== 'top') html += select('sort', x('sort'), [['newest', x('newest')], ['highest', x('highest')], ['name', x('name')]], f.sort);
    html += `<label>&nbsp;<button class="tc-btn" style="display:block;width:100%;margin-top:4px" data-tc-reset>${x('reset')}</button></label>`;
    fill(html);
  }

  function fill(html) {
    const box = root.querySelector('.tc-filters');
    // Keep the cursor in place if data arrives while someone is typing.
    const active = box.contains(document.activeElement) ? document.activeElement : null;
    const key = active?.dataset.tcFilter, caret = active?.selectionStart;
    box.innerHTML = html;
    if (key) { const next = box.querySelector(`[data-tc-filter="${key}"]`); next?.focus(); if (key === 'q' && caret != null) next.setSelectionRange(caret, caret); }
  }

  function drawList() {
    const s = store[view === 'news' ? 'news-' + lang : view], out = root.querySelector('.tc-out');
    if (!s?.data) return;
    if (view === 'news') {
      const rows = s.data.items.filter(r => fold(r.title + ' ' + r.site).includes(fold(f.q)));
      out.innerHTML = `<p class="tc-status">${x('newsNote')}</p>${s.stale ? `<p class="tc-warn">${x('stale')} ${esc(s.stale)}</p>` : ''}
        <p class="tc-status" role="status">${x('updated')} ${new Date(s.updated).toLocaleString(locale())}.</p>
        <div class="tc-list">${rows.map(newsCard).join('')}</div>${rows.length ? '' : `<p class="note">${x('noNews')}</p>`}
        <p class="tc-status"><a class="source-link" href="https://www.gdeltproject.org/" target="_blank" rel="noopener noreferrer">GDELT Project</a></p>`;
      return;
    }
    const items = s.data.items, rows = filtered(items), dates = items.map(r => r.date).filter(Boolean).sort();
    const canMore = s.data.more && pages[view] < (view === 'rumours' ? 6 : 20);
    out.innerHTML = `${view === 'top' ? `<p class="tc-status">${x('topNote')}</p>` : ''}
      ${s.stale ? `<p class="tc-warn">${x('stale')} ${esc(s.stale)}</p>` : ''}
      <p class="tc-status" role="status">${rows.length} ${x('shown')} ${items.length} ${x('loaded')}${dates.length ? `, ${x('covers')} ${day(dates[0])} – ${day(dates.at(-1))}` : ''}. ${x('updated')} ${new Date(s.updated).toLocaleString(locale())}.</p>
      <div class="tc-list">${rows.map(view === 'rumours' ? rumourCard : confirmedCard).join('')}</div>
      ${rows.length ? '' : `<p class="note">${x('none')}</p>`}
      ${canMore ? `<button class="tc-btn tc-more" data-tc-more>${x('more')}</button>` : ''}
      ${view !== 'rumours' && f.q.trim().length >= 2 ? `<button class="tc-btn tc-more" data-tc-global>${x('allPlayers')} “${esc(f.q.trim())}”</button><div class="tc-global"></div>` : ''}
      <p class="tc-status">${x('note')} ${view === 'rumours' ? 'Sportmonks' : 'Transfermarkt / API.SH'}.</p>`;
  }

  let followed = [];
  try { followed = JSON.parse(localStorage.tcClubs || '[]'); } catch {}
  const isFollowed = id => followed.some(c => c.id === id);

  function clubRow(p) {
    return `<button class="tc-row" data-tc-player="${esc(p.playerId)}">${photo(p.photo, p.name)}<span><b>${esc(p.name)}</b><span class="tc-sub">${esc([p.position, p.other].filter(Boolean).join(', '))}</span></span><b class="tc-rank">${esc(feeText(p.fee))}</b></button>`;
  }
  async function clubBox(id, box) {
    box.innerHTML = `<p class="note">${x('loading')}</p>`;
    try {
      const j = await api('tc-club?id=' + encodeURIComponent(id)), c = j.data;
      box.innerHTML = `<div class="tc-head"><span></span><div><div class="tc-name">${esc(c.name)}</div><div class="tc-sub">${esc(c.season || '')}</div></div><button class="tc-btn" data-tc-follow="${esc(id)}" data-name="${esc(c.name)}">${x(isFollowed(id) ? 'unfollow' : 'follow')}</button></div>
        ${j.stale ? `<p class="tc-warn">${x('stale')} ${esc(j.stale)}</p>` : ''}
        <div class="tc-sub">${['spent', 'income', 'balance'].map(k => `${x(k)}: ${esc(c[k] || x('na'))}`).join(', ')}</div>
        ${['arrivals', 'departures'].map(k => `<details${k === 'arrivals' ? ' open' : ''}><summary>${x(k)} (${c[k].length})</summary>${c[k].map(clubRow).join('')}</details>`).join('')}`;
    } catch (e) { box.innerHTML = `<p class="note err">${esc(e.message)}</p>`; }
  }
  function clubs() {
    seq++;
    root.querySelector('.tc-filters').innerHTML = `<label class="wide">${x('findClub')}<input type="search" id="tc-club-q"></label><label>&nbsp;<button class="tc-btn" style="display:block;width:100%;margin-top:4px" data-tc-find>${x('find')}</button></label>`;
    root.querySelector('#tc-club-q').addEventListener('keydown', e => { if (e.key === 'Enter') findClubs(); });
    const out = root.querySelector('.tc-out');
    out.innerHTML = `<div class="tc-found"></div><div class="tc-list">${followed.map(() => '<article class="tc-card"></article>').join('')}</div>${followed.length ? '' : `<p class="note">${x('noClubs')}</p>`}`;
    out.querySelectorAll('article').forEach((box, i) => clubBox(followed[i].id, box));
  }
  async function findClubs() {
    const q = root.querySelector('#tc-club-q').value.trim(), found = root.querySelector('.tc-found');
    try {
      const j = await api('tc-clubs?q=' + encodeURIComponent(q));
      found.innerHTML = j.data.map(c => `<button class="tc-row" data-tc-club="${esc(c.id)}"><span></span><span><b>${esc(c.name)}</b><span class="tc-sub">${esc(c.country || '')}</span></span></button>`).join('') || `<p class="note">${x('noMatch')}</p>`;
    } catch (e) { found.innerHTML = `<p class="note err">${esc(e.message)}</p>`; }
  }

  async function load() {
    if (view === 'clubs') return clubs();
    const mine = ++seq, v = view, cacheKey = v === 'news' ? 'news-' + lang : v, out = root.querySelector('.tc-out');
    drawFilters(store[cacheKey]?.data.items || []);
    if (store[cacheKey]) drawList(); else out.innerHTML = `<p class="note" role="status">${x('loading')}</p>`;
    const query = v === 'news' ? `tc-news?lang=${lang}` : v === 'rumours' ? `tc-rumours?pages=${pages[v]}` : `tc-feed?pages=${pages[v]}&league=${league}${v === 'top' ? '&minFee=10000000' : ''}`;
    try {
      const j = await api(query);
      if (mine !== seq || !out.isConnected) return;
      store[cacheKey] = j; drawFilters(j.data.items); drawList();
    } catch (e) {
      if (mine !== seq || !out.isConnected) return;
      if (e.message === 'NOT_CONFIGURED') { out.innerHTML = `<p class="tc-warn">${x('notConfigured')}</p>`; return; }
      if (store[cacheKey]) { store[cacheKey].stale = e.message; drawList(); return; }
      out.innerHTML = `<p class="note err" role="alert">${esc(e.message)}</p><button class="tc-btn tc-more" data-tc-retry>${x('retry')}</button>`;
    }
  }

  function render(main) {
    main.innerHTML = `<section class="tc"><h1>${x('title')}</h1><p class="tc-intro">${x('intro')}</p>
      <div class="tc-tabs">${['confirmed','rumours','top','clubs','news'].map(v => `<button data-tc-view="${v}" aria-pressed="${v === view}">${x(v)}</button>`).join('')}</div>
      <div class="tc-filters"></div><div class="tc-out"></div></section>`;
    root = main.firstElementChild;
    root.addEventListener('input', onFilter);
    root.addEventListener('change', onFilter);
    load();
  }

  function onFilter(e) {
    const key = e.target.dataset.tcFilter;
    if (!key) return;
    if (key === 'league') {
      if (league === e.target.value) return;
      league = e.target.value; delete store.confirmed; delete store.top;
      pages.confirmed = PAGES.confirmed; pages.top = PAGES.top;
      return load();
    }
    if (f[key] === e.target.value) return; // a blur "change" must not redraw under the pointer
    f[key] = e.target.value; drawList();
  }

  async function showPlayer(id) {
    const box = open('<p class="note">…</p>');
    try {
      const j = await api('tc-player?id=' + encodeURIComponent(id)), p = j.data;
      if (!box.isConnected) return;
      box.innerHTML = `<div class="tc tc-detail">
        <div class="tc-head">${photo(p.photo, p.name)}<div><div class="tc-name">${esc(p.name)}</div><div class="tc-sub">${esc([p.position, p.age, p.club?.name].filter(Boolean).join(', '))}</div></div></div>
        ${j.stale ? `<p class="tc-warn">${x('stale')} ${esc(j.stale)}</p>` : ''}
        <div class="tc-card"><div class="tc-sub">${x('current')}</div><div class="tc-fee">${p.contractUntil ? x('contract') + ' ' + day(p.contractUntil) : x('na')}</div><div>${remaining(p.contractUntil)}</div><div class="tc-sub">${x('value')}: ${esc(p.marketValue || x('na'))}</div></div>
        <h2>${x('history')}</h2>
        ${p.transfers.map(t => `<div class="tc-card">${route(t.from, t.to)}<div class="tc-facts"><div><div class="tc-sub">${x('feeLabel')}</div><div class="tc-fee">${esc(feeText(t.fee))}</div></div><div><div>${day(t.date)}</div><div class="tc-sub">${windowName(windowOf(t.date))}</div>${t.contractUntil ? `<div>${x('contract')} ${day(t.contractUntil)}</div>` : ''}${t.pending ? `<div style="color:var(--amber)">${x('pending')}</div>` : ''}</div></div></div>`).join('') || `<p class="note">${x('na')}</p>`}
        ${safe(p.url) ? `<a class="source-link" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${x('profile')}</a>` : ''}</div>`;
    } catch (e) {
      if (box.isConnected) box.innerHTML = `<p class="note err">${esc(e.message)}</p><div class="note"><button class="tc-btn" data-tc-player="${esc(id)}">${x('retry')}</button></div>`;
    }
  }
  function windowOf(d) {
    if (!d) return null;
    const y = +d.slice(0, 4), m = +d.slice(5, 7);
    return m >= 6 && m <= 9 ? 'summer-' + y : m === 12 ? 'winter-' + (y + 1) : m <= 2 ? 'winter-' + y : null;
  }

  async function globalSearch(button) {
    const box = root.querySelector('.tc-global');
    button.disabled = true;
    try {
      const j = await api('tc-search?q=' + encodeURIComponent(f.q.trim()));
      box.innerHTML = `<div class="tc-list">${j.data.map(p => `<button class="tc-card" data-tc-player="${esc(p.id)}" style="text-align:left"><div class="tc-head">${photo(p.photo, p.name)}<div><div class="tc-name">${esc(p.name)}</div><div class="tc-sub">${esc([p.club, p.age].filter(Boolean).join(', '))}</div></div></div></button>`).join('')}</div>${j.data.length ? '' : `<p class="note">${x('noPlayers')}</p>`}`;
    } catch (e) { box.innerHTML = `<p class="note err">${esc(e.message)}</p>`; }
    button.disabled = false;
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if (d.tcPlayer) return showPlayer(d.tcPlayer);
    if (!root?.contains(b)) return;
    if ('tcFind' in d) return findClubs();
    if (d.tcClub) { const found = root.querySelector('.tc-found'); found.innerHTML = '<article class="tc-card"></article>'; return clubBox(d.tcClub, found.firstChild); }
    if (d.tcFollow) {
      followed = isFollowed(d.tcFollow) ? followed.filter(c => c.id !== d.tcFollow) : [...followed, { id: d.tcFollow, name: d.name }].slice(-6);
      try { localStorage.tcClubs = JSON.stringify(followed); } catch {}
      return clubs();
    }
    if (d.tcView) { view = d.tcView; f = fresh(); root.querySelectorAll('[data-tc-view]').forEach(n => n.setAttribute('aria-pressed', n === b)); return load(); }
    if ('tcReset' in d) { f = fresh(); if (league) { league = ''; delete store.confirmed; delete store.top; } return load(); }
    if ('tcMore' in d) { pages[view] += view === 'rumours' ? 1 : 4; b.disabled = true; return load(); }
    if ('tcRetry' in d) return load();
    if ('tcGlobal' in d) return globalSearch(b);
  });

  // Keep the news list current while it is on screen.
  setInterval(() => { if (view === 'news' && root?.isConnected && !document.hidden && !$('#dlg').open) load(); }, 120000);

  return { render };
})();
