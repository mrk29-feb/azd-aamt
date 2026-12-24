/* Gerbang kata sandi untuk semua halaman studio. Satu kali masuk berlaku di semua halaman pada perangkat yang sama.
   Data studio tidak disentuh: lupa atau ganti kata sandi tidak menghapus apa pun. Mengganti: buka ganti-sandi.html.
   Yang diingat perangkat adalah hasil turunan, bukan kata sandinya (awalan rahasia_ tidak ikut Cadangan semua). */
(function () {
  'use strict';
  const S = window.KTT_SANDI || {}, INGAT = 'rahasia_gerbang', akar = document.documentElement;
  if (!S.hash) return;
  const gaya = document.createElement('style');
  gaya.textContent = 'html.terkunci body{overflow:hidden!important}html.terkunci body>*:not(#gerbang),html.terkunci body>*:not(#gerbang) *{visibility:hidden!important}#gerbang{position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:16px;background:#3A222E;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}#gerbang form{width:min(380px,100%);background:#FFF8EE;color:#2E1F28;border-radius:18px;padding:24px;box-sizing:border-box}#gerbang h1{font-size:22px;line-height:1.25;margin:0 0 6px}#gerbang p{margin:0 0 14px;font-size:14.5px;line-height:1.5;color:#6A5A62}#gerbang input[type=password]{width:100%;box-sizing:border-box;font-size:17px;padding:12px;border:2px solid #C9B8A6;border-radius:10px;background:#fff;color:#2E1F28}#gerbang label{display:flex;gap:8px;align-items:center;margin:12px 0;font-size:14.5px}#gerbang button{width:100%;font-size:16px;font-weight:700;padding:12px;border:0;border-radius:10px;background:#2F7A7C;color:#fff;cursor:pointer}#gerbang .salah{color:#B4322A;font-size:14px;min-height:20px;margin:6px 0 0}';
  akar.appendChild(gaya); akar.classList.add('terkunci');
  const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''), byte = s => new Uint8Array(s.match(/../g).map(x => parseInt(x, 16)));
  const cocok = async t => /^[0-9a-f]{64}$/.test(t || '') && hex(await crypto.subtle.digest('SHA-256', byte(t))) === S.hash;
  const turunan = async s => { const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(s), 'PBKDF2', false, ['deriveBits']); return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: byte(S.garam), iterations: 210000 }, k, 256)); };
  const baca = () => { try { return localStorage.getItem(INGAT) || sessionStorage.getItem(INGAT); } catch (e) { return null; } };
  const buka = () => { akar.classList.remove('terkunci'); const g = document.getElementById('gerbang'); if (g) g.remove(); window.dispatchEvent(new Event('resize')); };
  function pasang() {
    const g = document.createElement('div'); g.id = 'gerbang';
    g.innerHTML = '<form><h1>Kos Tanggal Tua Studio</h1><p>Masukkan kata sandi untuk membuka semua studio.</p><input type="text" name="username" value="studio" autocomplete="username" hidden><input type="password" id="gerbangSandi" aria-label="Kata sandi" autocomplete="current-password" required><label><input type="checkbox" id="gerbangIngat" checked> Ingat di perangkat ini</label><button type="submit">Buka</button><div class="salah" role="alert"></div></form>';
    document.body.appendChild(g); const inp = g.querySelector('#gerbangSandi'), btn = g.querySelector('button'), sl = g.querySelector('.salah'); inp.focus();
    g.addEventListener('keydown', e => e.stopPropagation());
    g.querySelector('form').addEventListener('submit', async e => {
      e.preventDefault(); btn.disabled = true; btn.textContent = 'Memeriksa...'; sl.textContent = '';
      try { const t = await turunan(inp.value); if (await cocok(t)) { try { (g.querySelector('#gerbangIngat').checked ? localStorage : sessionStorage).setItem(INGAT, t); } catch (x) { /* abaikan */ } buka(); return; } sl.textContent = 'Kata sandi salah. Periksa huruf besar dan kecilnya.'; inp.select(); }
      catch (x) { sl.textContent = 'Pemeriksaan gagal: ' + x.message; }
      btn.disabled = false; btn.textContent = 'Buka';
    });
  }
  const siap = f => (document.body && document.readyState !== 'loading' ? f() : document.addEventListener('DOMContentLoaded', f));
  cocok(baca()).then(ok => (ok ? buka() : siap(pasang))).catch(() => siap(pasang));
  window.KTT_KELUAR = () => { try { localStorage.removeItem(INGAT); sessionStorage.removeItem(INGAT); } catch (e) { /* abaikan */ } location.reload(); };
})();
