# Website Ma’had Al-Firqoh An-Najiyah

Rekonstruksi tampilan referensi menggunakan HTML, CSS, dan JavaScript murni. Foto, logo, font, dan stylesheet disimpan secara lokal di folder proyek.

## Menjalankan

Buka `index.html` langsung di browser, atau jalankan server lokal:

```sh
python3 -m http.server 8000
```

Lalu buka **http://localhost:8000**.

## Struktur

- `index.html` — markup halaman lengkap.
- `styles.css` — CSS biasa untuk komponen beranda, navigasi, modal, breakpoint responsif, dan font lokal.
- `custom.css` — penyempurnaan aksesibilitas dan interaksi.
- `script.js` — menu desktop/mobile, modal, filter, testimoni, dan formulir.
- `reference-data.js` — template menu dan dialog informasi.
- `assets/` — foto, logo, brosur, dan font.

## CSS tanpa framework

Seluruh tampilan memakai **CSS biasa**, tanpa Tailwind, CDN CSS framework, atau proses build. Class komponen `site-section-*`, `site-grid-*`, `site-heading-*`, `site-button-*`, dan `site-block-*` menggantikan utility class pada beranda dan template modal. Aturan responsif serta hover/focus ditulis langsung di `styles.css`.

- `public-shell.js`: komponen header/footer bersama, dengan class yang sama seperti beranda.
- `public-content.css` dan `public-shared.css`: tampilan halaman berita/karya dan penyelarasan komponen publik.
- `home-news.css`: kartu berita di beranda.
- `portal.css`: tampilan login dan dashboard pengelola.

Untuk mengubah tampilan, edit file CSS langsung lalu muat ulang browser. Tidak perlu menjalankan `npm install` atau compiler CSS.

## Penyesuaian sebelum publikasi

Nomor WhatsApp dapat diubah pada `SITE.whatsapp` di `script.js`. Nomor awal mengikuti contoh pada referensi. Formulir memvalidasi masukan lalu menyiapkan pesan WhatsApp; tidak menyimpan data di server. Portal pengelola perlu dihubungkan dengan backend/autentikasi resmi. Teks, biaya, alamat, dan tahun ajaran mengikuti referensi dan dapat diedit sesuai data ma’had.

## Berita, karya siswa, dan dashboard

Halaman tambahan:

- `berita.html` dan `detail-berita.html?id=…`: daftar, pencarian, filter kategori, dan detail berita publik.
- `karya.html` dan `detail-karya.html?id=…`: galeri karya siswa, filter kategori/jenis, dan detail karya.
- `login.html`: login pengelola.
- `lupa-password.html`: pemulihan password demo.
- `konfirmasi-password.html?token=…`: password baru dan konfirmasi password, diakses melalui alur pemulihan.
- `dashboard.html`: ringkasan statistik konten.
- `dashboard-kategori.html`: tambah, edit, dan hapus kategori karya.
- `dashboard-karya.html`: kelola karya gambar, artikel, atau tulisan.
- `dashboard-berita.html`: kelola berita dan status publikasinya.
- `dashboard-permission.html`: kelola permission.
- `dashboard-role.html`: kelola role dan permission yang dimiliki.
- `dashboard-user.html`: kelola akun pengguna dan role.

**Akun demo awal:**

```text
Email    : admin@alfirqohannajiyah.sch.id
Password : Admin123!
```

Konten yang berstatus **Dipublikasikan** muncul di halaman pengunjung. Konten **Draf** hanya muncul di dashboard. Statistik dihitung dari data konten, bukan angka kunjungan buatan. Kategori yang masih digunakan tidak dapat dihapus sebelum karya dipindahkan. Gambar dapat berupa URL atau unggahan JPG/PNG/WebP maksimal 1 MB.

`content-store.js` berisi contoh data awal. Pengelolaan konten disimpan di `localStorage` pada browser dan origin yang sama. Sesi login memakai `sessionStorage`, atau `localStorage` jika memilih Ingat saya. Menghapus data browser akan mereset konten dan akun demo. Gunakan server lokal agar semua halaman berbagi origin yang konsisten.

**Batasan versi frontend:** akun demo dan penjagaan halaman bukan autentikasi server. Alur lupa password membuat tautan lokal yang berlaku 15 menit, tanpa mengirim email. Konten belum dibagikan lintas perangkat. Untuk produksi, sambungkan login/reset password, upload, database konten, dan otorisasi admin ke backend.
