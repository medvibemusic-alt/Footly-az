'use strict';
// Match centre: a date strip and fixtures grouped by competition. Data: API-Football.
window.Home = (() => {
  let offset = 0;
  const loc = () => ({ az: 'az-AZ', en: 'en-GB', tr: 'tr-TR' })[lang];
  const badge = t => `<span class="bd">${esc(t.name.slice(0, 2).toUpperCase())}${t.logo ? `<img src="${esc(t.logo)}" alt="" loading="lazy" onerror="this.remove()">` : ''}</span>`;
  const team = (t, goals) => `<span class="tm">${badge(t)}<span>${esc(t.name)}</span><b>${goals ?? ''}</b></span>`;
  function row(f) {
    const on = PLAY.includes(f.fixture.status.short);
    const when = f.fixture.status.short === 'NS' ? new Date(f.fixture.date).toLocaleTimeString(loc(), { hour: '2-digit', minute: '2-digit' }) : status(f);
    return `<button class="fx${on ? ' on' : ''}" data-m="${+f.fixture.id}"><span>${esc(when)}</span><span>${team(f.teams.home, f.goals.home)}${team(f.teams.away, f.goals.away)}</span></button>`;
  }
  function groups(data) {
    const map = new Map();
    data.filter(f => !q || (f.teams.home.name + f.teams.away.name).toLowerCase().includes(q))
      .sort((a, b) => rank(a) - rank(b) || a.fixture.timestamp - b.fixture.timestamp)
      .forEach(f => map.set(f.league.id, [...(map.get(f.league.id) || []), f]));
    return [...map.values()].map(list => `<div class="lgc"><h3>${esc([list[0].league.country, list[0].league.name].filter(Boolean).join(', '))}</h3>${list.sort((a, b) => a.fixture.timestamp - b.fixture.timestamp).map(row).join('')}</div>`).join('');
  }
  function render(m) {
    const strip = document.createElement('div');
    strip.className = 'days';
    strip.innerHTML = [-7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3].map(n => {
      const d = new Date(); d.setDate(d.getDate() + n);
      return `<button data-day="${n}" aria-pressed="${n === offset}">${esc(d.toLocaleDateString(loc(), { weekday: 'short' }))}<b>${d.getDate()}</b></button>`;
    }).join('');
    m.append(strip);
    strip.addEventListener('click', e => { const b = e.target.closest('[data-day]'); if (b) { offset = +b.dataset.day; window.render(); } });
    if (offset === 0) section(t('lm'), 'live', d => groups(d) || note(tx('none')));
    const d = new Date(); d.setDate(d.getDate() + offset);
    section(offset === 0 ? t('td') : d.toLocaleDateString(loc(), { day: 'numeric', month: 'long' }), fx(offset), offset === 0 ? d => groups(d.filter(f => !PLAY.includes(f.fixture.status.short))) : groups);
    strip.scrollLeft = strip.querySelector('[aria-pressed=true]').offsetLeft - strip.offsetLeft - 120;
  }
  return { render };
})();
window.render();
// Match statistics as paired bars, plus a link to Google for anything the provider lacks.
window.matchExtras = (() => {
  const NAMES = { 'Ball Possession': ['Topla oynama', 'Topa sahiblik'], 'Total Shots': ['Toplam şut', 'Ümumi zərbə'], 'Shots on Goal': ['İsabetli şut', 'Dəqiq zərbə'], 'Shots off Goal': ['İsabetsiz şut', 'Qeyri-dəqiq zərbə'], 'Blocked Shots': ['Bloklanan şut', 'Bloklanan zərbə'], 'Corner Kicks': ['Korner', 'Künc zərbəsi'], 'Fouls': ['Faul', 'Faul'], 'Offsides': ['Ofsayt', 'Ofsayd'], 'Yellow Cards': ['Sarı kart', 'Sarı vərəqə'], 'Red Cards': ['Kırmızı kart', 'Qırmızı vərəqə'], 'Goalkeeper Saves': ['Kurtarış', 'Qurtarış'], 'Total passes': ['Toplam pas', 'Ümumi ötürmə'], 'Passes %': ['Pas isabeti', 'Ötürmə dəqiqliyi'] };
  const label = k => lang === 'en' ? k : NAMES[k]?.[lang === 'tr' ? 0 : 1] || k;
  return {
    stats(st) {
      return st[0].statistics.map(a => {
        const b = st[1]?.statistics.find(x => x.type === a.type)?.value, x = parseFloat(a.value) || 0, y = parseFloat(b) || 0;
        return `<div class="stat"><div><b>${esc(a.value ?? '–')}</b><span>${esc(label(a.type))}</span><b>${esc(b ?? '–')}</b></div>${x + y ? `<i><em style="flex:${x}"></em><em style="flex:${y}"></em></i>` : ''}</div>`;
      }).join('');
    },
    google: f => `<a class="source-link" target="_blank" rel="noopener noreferrer" href="https://www.google.com/search?q=${encodeURIComponent(f.teams.home.name + ' ' + f.teams.away.name)}">${lang === 'en' ? 'Look it up on Google' : lang === 'az' ? 'Google-da bax' : 'Google’da bak'}</a>`
  };
})();
