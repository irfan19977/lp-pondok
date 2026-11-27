'use strict';
(() => {
  const page = document.body.dataset.auth;
  const account = 'admin@alfirqohannajiyah.sch.id';

  if (page === 'login' && Pondok.session()) {
    location.replace('dashboard.html');
    return;
  }

  const form = document.getElementById('auth-form');
  const feedback = document.getElementById('feedback');
  const message = (text, success = false) => {
    feedback.className = 'feedback' + (success ? ' success' : '');
    feedback.textContent = text;
  };

  document.querySelectorAll('[data-password]').forEach(button => {
    button.onclick = () => {
      const input = document.getElementById(button.dataset.password);
      input.type = input.type === 'password' ? 'text' : 'password';
      button.textContent = input.type === 'password' ? 'Lihat' : 'Tutup';
      button.setAttribute('aria-label', (input.type === 'password' ? 'Tampilkan' : 'Sembunyikan') + ' password');
    };
  });

  if (page === 'reset') {
    let reset;
    try { reset = JSON.parse(sessionStorage.getItem('pondok-reset')); } catch {}
    const token = new URLSearchParams(location.search).get('token');
    if (!reset || reset.token !== token || reset.expires < Date.now()) {
      form.hidden = true;
      document.getElementById('auth-invalid').hidden = false;
      return;
    }
  }

  form.onsubmit = async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    try {
      if (page === 'login') {
        const email = document.getElementById('email').value.trim().toLowerCase();
        const password = document.getElementById('password').value;
        let valid = password === 'Admin123!';
        const stored = localStorage.getItem('pondok-password-hash');
        if (stored) valid = await hash(password) === stored;
        if (email !== account || !valid) {
          message('Email atau password tidak sesuai. Periksa kembali akun Anda.');
          return;
        }
        const remember = document.getElementById('remember').checked;
        const session = JSON.stringify({ email, name: 'Administrator', expires: Date.now() + (remember ? 7 : 1) * 86400000 });
        localStorage.removeItem('pondok-session');
        sessionStorage.removeItem('pondok-session');
        (remember ? localStorage : sessionStorage).setItem('pondok-session', session);
        location.href = 'dashboard.html';
      } else if (page === 'forgot') {
        if (document.getElementById('email').value.trim().toLowerCase() !== account) {
          message('Email tersebut tidak terdaftar pada akun demo ini.');
          return;
        }
        const token = crypto.randomUUID();
        sessionStorage.setItem('pondok-reset', JSON.stringify({ token, expires: Date.now() + 15 * 60000 }));
        message('Tautan pemulihan demo berhasil dibuat. Berlaku selama 15 menit.', true);
        let link = form.querySelector('a[data-reset]');
        if (!link) {
          link = document.createElement('a');
          link.className = 'btn full secondary';
          link.style.marginTop = '12px';
          link.dataset.reset = '';
          link.textContent = 'Buka Konfirmasi Password →';
          form.append(link);
        }
        link.href = 'konfirmasi-password.html?token=' + encodeURIComponent(token);
      } else {
        const password = document.getElementById('password').value;
        if (password !== document.getElementById('confirmation').value) {
          message('Konfirmasi password belum cocok dengan password baru.');
          return;
        }
        localStorage.setItem('pondok-password-hash', await hash(password));
        sessionStorage.removeItem('pondok-reset');
        sessionStorage.removeItem('pondok-session');
        localStorage.removeItem('pondok-session');
        form.hidden = true;
        document.getElementById('auth-success').hidden = false;
      }
    } catch {
      message('Penyimpanan browser tidak tersedia. Buka halaman melalui server lokal dan coba lagi.');
    }
  };

  async function hash(value) {
    const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
    return Array.from(new Uint8Array(bytes), x => x.toString(16).padStart(2, '0')).join('');
  }
})();
