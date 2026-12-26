'use strict';
// Sign up, sign in and match comments.
window.Community = (() => {
  const T = {
    tr: { title: 'Yorumlar', account: 'Hesabım', login: 'Giriş yap', register: 'Hesap aç', name: 'Kullanıcı adı', password: 'Şifre (en az 8 karakter)', logout: 'Çıkış yap', write: 'Yorumunuzu yazın', send: 'Gönder', del: 'Sil', none: 'İlk yorumu siz yazın.', need: 'Yorum yazmak için giriş yapın veya hesap açın.',
      wrong: 'Kullanıcı adı veya şifre yanlış.', taken: 'Bu kullanıcı adı alınmış.', namee: 'Kullanıcı adı 3–20 harf, rakam veya alt çizgi olmalı.', pass: 'Şifre 8–100 karakter olmalı.', slow: 'Çok fazla deneme. Biraz sonra tekrar deneyin.', long: 'Yorum 1–500 karakter olmalı.', fail: 'İşlem yapılamadı. Tekrar deneyin.' },
    az: { title: 'Rəylər', account: 'Hesabım', login: 'Daxil ol', register: 'Hesab yarat', name: 'İstifadəçi adı', password: 'Şifrə (ən azı 8 simvol)', logout: 'Çıxış', write: 'Rəyinizi yazın', send: 'Göndər', del: 'Sil', none: 'İlk rəyi siz yazın.', need: 'Rəy yazmaq üçün daxil olun və ya hesab yaradın.',
      wrong: 'İstifadəçi adı və ya şifrə səhvdir.', taken: 'Bu istifadəçi adı tutulub.', namee: 'İstifadəçi adı 3–20 hərf, rəqəm və ya alt xətt olmalıdır.', pass: 'Şifrə 8–100 simvol olmalıdır.', slow: 'Çox cəhd edildi. Bir az sonra yenidən yoxlayın.', long: 'Rəy 1–500 simvol olmalıdır.', fail: 'Alınmadı. Yenidən cəhd edin.' },
    en: { title: 'Comments', account: 'My account', login: 'Sign in', register: 'Create account', name: 'Username', password: 'Password (8+ characters)', logout: 'Sign out', write: 'Write your comment', send: 'Post', del: 'Delete', none: 'Be the first to comment.', need: 'Sign in or create an account to comment.',
      wrong: 'Wrong username or password.', taken: 'That username is taken.', namee: 'Username must be 3–20 letters, digits or underscores.', pass: 'Password must be 8–100 characters.', slow: 'Too many attempts. Try again later.', long: 'Comments must be 1–500 characters.', fail: 'That did not work. Try again.' }
  };
  const x = k => T[lang][k];
  const message = key => x({ name: 'namee', password: 'pass', login: 'need' }[key] || key) || x('fail');
  async function call(path, data) {
    const r = await fetch('/api/' + path, data ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) } : undefined);
    const j = await r.json();
    if (!r.ok) throw Error(j.error);
    return j.data;
  }

  // match is null on the profile tab, where only the account box is shown.
  async function mount(box, match) {
    let user = null, list = [];
    const draw = () => {
      const account = user
        ? `<p class="who"><b>${esc(user.name)}</b><button class="act" data-c="logout">${x('logout')}</button></p>${match ? `<textarea maxlength="500" rows="3" placeholder="${x('write')}" aria-label="${x('write')}"></textarea><button class="act sel" data-c="post">${x('send')}</button>` : ''}`
        : `<p class="mu">${x('need')}</p><input data-f="name" maxlength="20" autocomplete="username" placeholder="${x('name')}" aria-label="${x('name')}"><input data-f="password" type="password" maxlength="100" autocomplete="current-password" placeholder="${x('password')}" aria-label="${x('password')}"><button class="act sel" data-c="login">${x('login')}</button> <button class="act" data-c="register">${x('register')}</button>`;
      box.innerHTML = `<h2>${x(match ? 'title' : 'account')}</h2>${account}<p class="err" role="alert"></p>${match ? list.map(c => `<div class="card"><small>${esc(c.name)}, ${new Date(c.at).toLocaleString(lang)}</small><p class="said">${esc(c.text)}</p>${c.mine ? `<button class="act" data-c="del" data-id="${esc(c.id)}">${x('del')}</button>` : ''}</div>`).join('') || `<p class="note">${x('none')}</p>` : ''}`;
    };
    const refresh = async () => { user = await call('auth/me'); if (match) list = await call('comments?match=' + match); draw(); };
    box.onclick = async e => {
      const b = e.target.closest('[data-c]');
      if (!b) return;
      const action = b.dataset.c, value = f => box.querySelector(`[data-f=${f}]`).value;
      b.disabled = true;
      try {
        if (action === 'login' || action === 'register') { await call('auth/' + action, { name: value('name'), password: value('password') }); await refresh(); }
        else if (action === 'logout') { await call('auth/logout', {}); await refresh(); }
        else {
          list = await call(action === 'del' ? 'comments/delete' : 'comments', { match: String(match), id: b.dataset.id, text: box.querySelector('textarea')?.value });
          draw();
        }
      } catch (err) { box.querySelector('.err').textContent = message(err.message); b.disabled = false; }
    };
    try { await refresh(); } catch { box.innerHTML = `<p class="note err">${x('fail')}</p>`; }
  }
  return { mount };
})();
