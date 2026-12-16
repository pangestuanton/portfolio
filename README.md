# Pangestu Anton Widodo - Personal Portfolio

Portofolio pribadi [antonique.web.id](https://antonique.web.id/) dibangun dengan React 19, TypeScript, dan Vite. Situs memuat profil, pendidikan, pengalaman, stack teknologi, proyek, kontak, galeri momen, dan pratinjau jadwal perkuliahan.

## Halaman

- `/` berisi portofolio, workspace voxel 3D interaktif, pengalaman, teknologi, proyek, dan kontak.
- `/love` berisi galeri momen dengan ringkasan arsip, dialog foto, tautan Drive, serta penanganan data gagal atau kosong.
- `/schedule` berisi pratinjau Semester Genap, orbit foto, dan ilustrasi ruang belajar voxel 3D.

Semua halaman bersifat publik. `/love` dan `/schedule` memakai `noindex, nofollow` melalui metadata dan header Vercel. Pengaturan tersebut bukan autentikasi atau pembatasan akses.

## Menjalankan proyek

Gunakan Node.js 24 dan npm.

```sh
npm install
npm run dev
```

Buka URL yang ditampilkan Vite. Perubahan pada komponen, TypeScript, atau CSS tersedia melalui hot module replacement.

```sh
npm run typecheck
npm run lint
npm test
npm run build
npm run preview
```

`npm run verify` menjalankan typecheck, oxlint, Vitest, dan build produksi secara berurutan. `npm run build` menghasilkan `dist/` yang siap disajikan oleh hosting statis.

## Struktur proyek

```text
index.html                    # Metadata awal dan bootstrap tema
src/
  main.tsx                    # React root dan CSS utama
  App.tsx                     # ThemeProvider dan React Router
  components/                 # Reveal, progres scroll, heading, dan navigasi
  config/                     # Konfigurasi situs dan maintenance mode
  features/
    landing/                  # Komponen dan data portofolio
    love/                     # Galeri dan validasi moments.json
    schedule/                 # Halaman Genap, data dan logika jadwal
  lib/                        # Tema, metadata, dan utilitas animasi
  scenes/
    workspace/                # Workspace 3D, karakter, dan interaksi
    study/                    # Ruang belajar 3D
    scene-camera.ts           # Framing kamera ortografis
    scene-lifecycle.ts        # Lazy loading dan siklus renderer
    material-maps.ts          # Material bersama
    voxel.ts                  # Pembangun voxel
  styles/                     # Token, layout, interaksi, dan CSS per halaman
public/
  assets/                     # Foto dan logo
  love/moments.json           # Data galeri publik
  robots.txt                  # Kebijakan crawler
  sitemap.xml                 # URL portofolio utama
  site.webmanifest            # Web app manifest
tests/                        # Vitest, Testing Library, dan build tests
vite.config.ts                # Vite dan Vitest
tsconfig.json                 # TypeScript strict untuk aplikasi
tsconfig.node.json            # TypeScript strict untuk config dan tes
vercel.json                   # Build, SPA rewrites, dan security headers
```

## Interaksi dan aksesibilitas

Tema menggunakan `portfolio-theme` di `localStorage`, mengikuti preferensi sistem sebelum pengguna memilih tema, dan disinkronkan antar-tab. Skrip awal di `index.html` menentukan tema sebelum React dirender.

Navigasi mendukung menu mobile, Escape, fokus keyboard, penanda bagian aktif, dan progres scroll. Animasi reveal, tilt foto, pixel art, dan diorama mengikuti `prefers-reduced-motion`.

Scene Three.js dimuat ketika mendekati viewport. Renderer berhenti saat scene tidak terlihat atau tab tidak aktif, serta dibersihkan ketika halaman dilepas. Browser yang tidak mendukung WebGL mendapatkan pesan pengganti. Seret untuk memutar scene dan gunakan Alt + scroll untuk zoom.

Galeri membaca `public/love/moments.json`, memvalidasi setiap entri, membatasi waktu tunggu delapan detik, serta menyediakan tombol coba lagi. Dialog foto mendukung keyboard dan mengembalikan fokus ke kartu ketika ditutup.

## Data jadwal

Halaman publik saat ini menampilkan pesan **Semester Genap segera hadir**. Data Semester Gasal dan fungsi perhitungan tetap tersedia di `src/features/schedule/data.ts` dan `src/features/schedule/utils.ts` untuk pengujian dan pengembangan berikutnya. Keduanya tidak diimpor oleh halaman publik.

Hari menggunakan angka 1 (Senin) sampai 7 (Minggu), waktu `HH:mm` dalam WIB, `null` untuk ruang yang belum tersedia, dan array `courses` untuk sesi gabungan. Fungsi `sharedBreaks` menggabungkan sesi yang bertumpang tindih sebelum mencari jeda bersama minimal 30 menit pada pukul 07.00 sampai 21.00 WIB.

## Build dan deployment

Vite membundel TypeScript, CSS, React, Lucide, dan Three.js. Isi `public/` disalin ke `dist/` tanpa transformasi. Jangan menaruh kredensial, berkas internal, atau data privat di `public/` maupun kode klien.

Vercel menjalankan `npm run build` dan menyajikan `dist/`. Akses langsung ke `/love`, `/love/`, `/schedule`, dan `/schedule/` ditulis ulang ke `/index.html`. Konfigurasi juga menetapkan `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, dan `X-Robots-Tag` pada halaman yang tidak diindeks.

Sebelum rilis, jalankan `npm run verify`, periksa ketiga rute melalui `npm run preview`, dan pastikan `robots.txt`, `sitemap.xml`, manifest, serta metadata kanonis menggunakan domain produksi. Hosting selain Vercel membutuhkan aturan fallback SPA dan header yang setara.

## Desain

Desain dasar berasal dari Google Stitch. Implementasi awal dan penyesuaian aset dilakukan melalui Google Antigravity dengan MCP. Migrasi React mempertahankan konten, aset, tata letak, serta karakter visual workspace dan ruang belajar.
