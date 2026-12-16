# Pangestu Anton Widodo - Personal Portfolio

## Deskripsi

Website portfolio pribadi berbasis HTML, CSS, dan JavaScript untuk menampilkan profil, pendidikan, pengalaman, skill, project, dan kontak.

## Fitur

- Navigasi sticky dengan menu mobile
- Hero section dengan foto dan ringkasan singkat
- Daftar pengalaman dan arsip sekolah
- Section stack teknologi dan AI serta project
- Email dan tautan LinkedIn, GitHub, dan Instagram
- Modal case study project

## Struktur File

- `index.html` - struktur utama halaman (portofolio, pengalaman, kontak)
- `css/` - folder file stylesheet (`tokens.css`, `styles.css`, `interactions.css`)
- `js/` - skrip browser (`config.js`, `stack-config.js`, `stack.js`, `script.js`, `workspace/`)
- `src/` - batas fitur TypeScript (`features/`)
- `assets/` - gambar dan aset pendukung
- `love/` - halaman galeri momen (`/love`)
- `schedule/` - pratinjau semester, ilustrasi belajar, dan arsip jadwal
- `scripts/build-public.mjs` - daftar file publik dan proses penyalinan ke `dist/`
- `tsconfig.json` + `tsconfig.browser.json` - pemeriksaan tipe strict untuk scope server dan browser
- `robots.txt` - instruksi crawl untuk search engine
- `sitemap.xml` - daftar URL untuk Google
- `site.webmanifest` - konfigurasi web app manifest

## SEO untuk Google

File berikut sudah disiapkan agar website lebih mudah diindeks oleh Google:

- `robots.txt`
- `sitemap.xml`
- metadata Open Graph di `index.html`

### Langkah sebelum deploy

1. Pastikan semua URL sudah memakai `https://antonique.web.id/`.
2. Pastikan website sudah bisa diakses publik via HTTPS.
3. Jangan unggah folder sumber ke hosting statis; sajikan hanya isi `dist/`.
4. Buka Google Search Console.
5. Tambahkan properti domain atau URL prefix website.
6. Verifikasi kepemilikan domain.
7. Submit `https://antonique.web.id/sitemap.xml` pada menu Sitemaps.
8. Tunggu Google crawl ulang halaman.

### Hal yang perlu dicek

- `robots.txt` dapat diakses di `https://antonique.web.id/robots.txt`
- `sitemap.xml` dapat diakses di `https://antonique.web.id/sitemap.xml`
- tag `<title>` dan `<meta name="description">` sudah relevan
- gambar utama punya `alt` text
- struktur heading dari `h1` ke `h2` konsisten

## Cara Menjalankan

Gunakan Node.js 24. Untuk pengembangan lokal jalankan `npm run dev` — server statis tanpa dependensi yang menyajikan `http://127.0.0.1:4173` langsung dari sumber, tetapi hanya path yang ada di allowlist publik (`scripts/public-files.mjs`), jadi berkas internal seperti `docs/`, `tests/`, `scripts/`, dan arsip `schedule/*.ts` tetap 404. Halaman `/love` dan `/schedule` bisa dibuka di `/love` dan `/schedule`. Ubah kode lalu muat ulang browser; tidak perlu build. Port bisa diganti lewat `PORT`.

Untuk mencoba hasil produksi, jalankan `node scripts/build-public.mjs` dengan direktori `dist/` kosong atau belum ada (atau `node scripts/build-public.mjs --force` untuk menimpa), lalu sajikan `dist/` dengan `python3 -m http.server 4173 --bind 127.0.0.1 --directory dist`.

## Interaksi JavaScript

`js/script.js` menangani tema lintas halaman dan tab, mengikuti tema sistem sampai pengguna memilih tema sendiri, navigasi aktif, menu mobile dengan Escape, indikator progres scroll, reveal saat elemen terlihat, serta animasi masuk kartu dan modal. Foto profil dan orbit mendapat efek miring ringan mengikuti kursor pada perangkat dengan pointer presisi. Smooth scroll, reveal, hover, dan animasi orbit sebelumnya dipertahankan. Efek menghormati `prefers-reduced-motion`; konten tetap terlihat ketika JavaScript tidak berjalan. `css/interactions.css` memakai token warna yang sudah ada di tiap halaman.

Event scroll digabung dalam satu listener pasif dengan `requestAnimationFrame`. Posisi bagian navigasi dihitung ulang ketika layout berubah, dan SVG yang sudah dirender tidak dibuat ulang. Galeri `/love` memakai kontrol tema yang sama, mengembalikan fokus setelah modal ditutup, membatasi waktu tunggu data, serta menyediakan fallback dan tombol coba lagi.

## Jadwal perkuliahan

`/schedule` menampilkan pratinjau Semester Genap dan ilustrasi belajar 3D. Arsip Semester Gasal tetap berada di `schedule/data.ts`. Logika jadwal, perhitungan waktu bersama, benturan, dan zona waktu Asia/Jakarta di `schedule/app.mjs` dan `schedule/utils.ts` tetap tersedia di repositori. Berkas arsip tidak disajikan melalui situs.

Dalam arsip, hari memakai angka 1 (Senin) sampai 7 (Minggu), waktu `HH:mm` dalam WIB, `null` untuk ruangan yang belum tersedia, dan array `courses` untuk sesi gabungan. **Waktu bersama** menggabungkan sesi yang bertumpang tindih sebelum mencari jeda bersama minimal 30 menit pada pukul 07.00–21.00 WIB. **Intip jeda seminggu** mengambil jeda terpanjang setiap hari. Perhitungan hanya memakai jadwal kuliah kedua kampus. Pengujian ada di `tests/schedule.test.mjs`.

## Pemeriksaan

```sh
npm install
npm run dev       # server lokal di http://127.0.0.1:4173 (hanya file publik)
npm run verify    # pemeriksaan tipe strict + eslint + 16 test Node
npm run build     # node scripts/build-public.mjs (butuh dist/ kosong atau belum ada)
npm run build -- --force   # build ulang menimpa dist/
```

`npm run verify` menjalankan `tsc -p tsconfig.json`, `tsc -p tsconfig.browser.json`, `eslint .`, dan `node --test`.

## Design & Pembuatan

- Desain dasar website ini berasal dari Google Stitch.
- Implementasi dan generasi aset/penyesuaian dilakukan menggunakan Google Antigravity melalui MCP.

## Catatan

- Seluruh halaman bersifat statis dan publik; `/love` dan `/schedule` diberi `noindex` agar tidak diindeks mesin pencari.
- Konten profil, portofolio, dan CV dipertahankan sesuai data yang sudah ada.

## Teknologi

- HTML5
- CSS3
- JavaScript
- TypeScript (server dan logika domain, mode strict)
- Node.js 24 (type stripping untuk modul `.ts`)
- Google Fonts
- Lucide
