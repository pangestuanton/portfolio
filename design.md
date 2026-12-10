# Design System & UI Specification: Pangestu Anton Portfolio

> Dokumen spesifikasi desain resmi untuk website portofolio personal **Pangestu Anton Widodo** (`antonique.web.id`). Dokumen ini merangkum filosofi visual, sistem token desain (warna, tipografi, elevasi, layout), pustaka komponen, model interaksi dan gerak, serta panduan aksesibilitas.

---

## 1. Brand Identity & Design Philosophy

### 1.1 Konsep Utama: "Cupertino Precision & Engineering Functionalism"
Desain portofolio ini mengusung estetika minimalis modern berstandar tinggi yang terinspirasi oleh bahasa desain Apple (Human Interface Guidelines) yang dipadukan dengan fungsionalitas rekayasa perangkat lunak (*software engineering*). Karakteristik visual berfokus pada:
- **Clarity over Clutter**: Ruang negatif yang luas (*generous whitespace*), hirarki visual tegas, dan tipografi yang terkalibrasi dengan cermat.
- **Subtle Depth & Glassmorphism**: Penggunaan material kaca transparan (*frosted glass/backdrop-filter blur*) dengan saturasi warna tinggi untuk elemen mengambang.
- **Tactile Feedback**: Interaksi mikro yang responsif (efek tilt 3D berbasis kursor, penekanan tombol lembut, transisi halus).
- **Dual-Theme Fidelity**: Dukungan tema Gelap (Dark Mode) dan Terang (Light Mode) yang adaptif terhadap preferensi sistem OS pengguna dengan persistensi lokal.

### 1.2 Personality & Tone of Voice
- **Tone**: Profesional, tenang, percaya diri, teknis, dan rendah hati (*"Learning through real work"*).
- **Target Audiens**: Tech recruiter, sesama software engineer, kolaborator proyek, dan sivitas akademika.

---

## 2. Color System & Design Tokens

Sistem warna menggunakan CSS Custom Properties (`:root`) yang secara otomatis beradaptasi dengan atribut `data-theme="light"` dan `data-theme="dark"`.

### 2.1 Light Theme Palette
Dirancang untuk kondisi pencahayaan terang dengan kontras tajam berlatar belakang abu-abu netral Apple yang sejuk.

| Token CSS | Nilai Warna | Kegunaan / Semantic Role |
| :--- | :--- | :--- |
| `--page` | `#f5f5f7` | Latar belakang halaman utama (*Cool Neutral Gray*) |
| `--surface` | `rgba(255, 255, 255, 0.82)` | Latar belakang komponen mengambang transparan (Nav, Menu, Toast) |
| `--surface-solid` | `#ffffff` | Kartu konten, panel edukasi, modal dialog (Putih pekat) |
| `--surface-muted` | `#ececf0` | State hover, container badge, media placeholder |
| `--text` | `#1d1d1f` | Warna teks utama (*Deep Charcoal Black*) |
| `--text-soft` | `#6e6e73` | Warna teks sekunder, deskripsi, caption, label non-aktif |
| `--line` | `rgba(29, 29, 31, 0.11)` | Hairline border, divider antar section dan item |
| `--line-strong` | `rgba(29, 29, 31, 0.20)` | Border penekanan untuk secondary button |
| `--accent` | `#0071e3` | Warna aksen interaktif (Apple System Blue) |
| `--accent-hover` | `#0077ed` | State hover untuk tombol utama dan tautan aksen |
| `--button-text` | `#ffffff` | Warna teks di atas elemen berlatar belakang aksen |

### 2.2 Dark Theme Palette (`[data-theme='dark']`)
Menggunakan latar belakang hitam grafit pekat (*OLED-friendly*) dengan aksen biru elektrik bercahaya untuk keterbacaan optimal tanpa silau.

| Token CSS | Nilai Warna | Kegunaan / Semantic Role |
| :--- | :--- | :--- |
| `--page` | `#101012` | Latar belakang kanvas utama (*OLED Dark Slate*) |
| `--surface` | `rgba(34, 34, 38, 0.80)` | Material kaca gelap mengambang |
| `--surface-solid` | `#1c1c1f` | Kartu elevasi level 1 (Project panel, modal, kartu skill) |
| `--surface-muted` | `#28282c` | Container hover, tag chip latar gelap |
| `--text` | `#f5f5f7` | Teks judul dan konten utama (*Off-white*) |
| `--text-soft` | `#a1a1a6` | Teks sekunder dan metadata pendukung |
| `--line` | `rgba(255, 255, 255, 0.10)` | Hairline border tipis tembus cahaya |
| `--line-strong` | `rgba(255, 255, 255, 0.18)` | Garis batas elemen interaktif sekunder |
| `--accent` | `#2997ff` | Warna aksen elektrik untuk kontras gelap tinggi |
| `--accent-hover` | `#40a9ff` | State hover tombol pada tema gelap |
| `--button-text` | `#ffffff` | Warna teks kontras |

### 2.3 Status & Contextual Colors
- **Active / Available Dot**: `#32d74b` (Apple System Green) dengan halo bayangan `box-shadow: 0 0 0 3px rgba(50, 215, 75, 0.13)`.
- **Under Development / Warning**: `#ff9f0a` (Warm Amber).
- **Special Anchor Section (Contact)**: Bagian kontak sengaja menggunakan background statis gelap `#1d1d1f` dengan teks `#f5f5f7` dan aksen `#2997ff` pada semua mode tema sebagai penutup visual (*visual ground anchor*) yang kokoh di bagian bawah website.

---

## 3. Typography Hierarchy

Sistem tipografi memadukan font sans-serif modern yang sangat mudah dibaca dengan font monospace teknis untuk metadata, kode, dan tag.

### 3.1 Font Families
- **Primary Body & Headings**: `'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`
  - Karakter: Bersih, geometris seimbang, proporsi huruf besar terbuka, dirancang khusus untuk layar digital.
- **Monospace & Metadata**: `'IBM Plex Mono', 'SF Mono', Menlo, Consolas, monospace`
  - Karakter: Presisi rekayasa, tegas, memberikan kesan teknikal dan terstruktur pada timestamp, label kategori, dan tag.

### 3.2 Typography Scale & Style Guide

| Level / Token | Font Family | Size (Mobile → Desktop) | Weight | Line Height | Letter Spacing | Case | Kegunaan |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Hero Display (h1)** | Inter | `clamp(43px, 13vw, 76px)` | 700 (Bold) | `0.98` | `-0.055em` | Title Case | Nama utama di Hero Section |
| **Hero Role** | Inter | `clamp(20px, 6vw, 29px)` | 400 (Regular) | `1.2` | `-0.035em` | Sentence | Sub-judul profesi / status |
| **Section Title (h2)**| Inter | `clamp(32px, 9vw, 55px)` | 600–700 | `1.05` | `-0.050em` | Sentence | Judul utama tiap section |
| **Section Overline** | IBM Plex Mono | `10px` | 500 (Medium) | `1.2` | `+0.040em` | UPPERCASE | Label seksi (ABOUT, EXPERIENCE) |
| **Lead Paragraph** | Inter | `clamp(20px, 5.5vw, 28px)` | 400–500 | `1.35` | `-0.025em` | Sentence | Pernyataan pembuka / inti cerita |
| **Card Heading (h3)** | Inter | `28px` (desktop) / `22px` (mobile) | 600 (SemiBold) | `1.10` | `-0.040em` | Title Case | Judul pengalaman & project |
| **Body Regular** | Inter | `15px` (mobile) / `16px` (desktop) | 400 (Regular) | `1.65` | `normal` | Sentence | Paragraf penjelasan |
| **Role Subtitle** | Inter | `14px` – `15px` | 500 (Medium) | `1.4` | `normal` | Sentence | Jabatan / peran di organisasi |
| **Metadata Tag** | IBM Plex Mono | `9px` | 400 (Regular) | `1.2` | `normal` | Sentence | Badge keahlian & teknologi |
| **Timestamp / Meta** | IBM Plex Mono | `10px` | 400 (Regular) | `1.2` | `normal` | UPPERCASE | Periode waktu, kategori event |

---

## 4. Elevation, Shapes & Surfaces

### 4.1 Corner Radius Scale
Sistem radius sudut konsisten dan bergradasi proporsional:
- **`--radius-sm` (12px)**: Elemen kontrol kecil, input, kartu dialog kecil, tombol ikon (`.icon-button`).
- **`--radius-md` (20px)**: Kartu modular, panel edukasi, media wrapper pengalaman kerja, kartu skill.
- **`--radius-lg` (30px)**: Komponen utama (foto profil hero, kartu proyek unggulan, dialog modal, maintenance sheet).
- **Pill (100px)**: Tombol primer & sekunder, status chip, chip tag keahlian, navigasi arsip.
- **Circular (50%)**: Tombol melayang kembali ke atas (*Back-to-top*), status indicator dot.

### 4.2 Shadows & Depth
- **Soft Floating (`--shadow-sm`)**:
  - Light: `0 2px 12px rgba(0, 0, 0, 0.05)`
  - Dark: `0 2px 16px rgba(0, 0, 0, 0.20)`
  - Digunakan pada: Floating Navigation Shell, kartu skill, panel edukasi.
- **Deep Elevation (`--shadow-lg`)**:
  - Light: `0 24px 70px rgba(0, 0, 0, 0.12)`
  - Dark: `0 28px 80px rgba(0, 0, 0, 0.42)`
  - Digunakan pada: Foto hero utama, dialog modal aktif, mobile menu dropdown, toast alert.

### 4.3 Glassmorphism Material
Digunakan pada antarmuka mengambang di atas konten yang bergulir (*scrolling*):
```css
background: var(--surface);
backdrop-filter: blur(22px) saturate(160%);
-webkit-backdrop-filter: blur(22px) saturate(160%);
border: 1px solid var(--line);
```

---

## 5. Layout Grid & Spatial System

### 5.1 Container & Breakpoints
- **Container Max-Width**: `1120px` dengan auto margin (`margin-inline: auto`).
- **Horizontal Gutters**:
  - Layar Ponsel (`< 720px`): `16px` padding kiri/kanan (`width: min(100% - 32px, 1120px)`).
  - Tablet & Desktop (`≥ 720px`): `32px` padding kiri/kanan (`width: min(100% - 64px, 1120px)`).
- **Vertical Spacing Rhythm**:
  - Antar-seksi (Desktop `≥ 1024px`): `120px` padding atas & bawah.
  - Antar-seksi (Tablet/Ponsel `< 1024px`): `90px` padding atas & bawah.
  - Sub-elemen gap: Skala modular `4px`, `8px`, `12px`, `16px`, `24px`, `36px`, `48px`.

### 5.2 Responsive Layout Patterns
- **Hero Section**:
  - Mobile: 1 kolom bertumpuk vertikal (*hero-copy* di atas, *hero-photo* di bawah).
  - Desktop (`≥ 720px`): Grid 2 kolom asimetris: `minmax(0, 1.1fr) minmax(300px, 0.72fr)` dengan celah `7vw`.
- **About Section**:
  - Mobile: Tumpuk vertikal dengan celah `30px`.
  - Desktop (`≥ 720px`): Grid 2 kolom seimbang `1.1fr 0.8fr` dengan celah `10vw`.
- **Education Panel**:
  - Mobile: Kotak panel tunggal dengan daftar vertikal.
  - Desktop (`≥ 720px`): Split horizontal `1.2fr 1fr` dengan 3 kolom definisi data (IPK, Fokus, Status).
- **Experience Timeline**:
  - Mobile: 1 kolom berurutan (Media di atas tinggi `230px`, teks di bawah).
  - Desktop (`≥ 720px`): Grid 2 kolom sejajar `minmax(280px, 0.85fr) minmax(0, 1fr)` dengan media `310px`.
- **Skills Matrix**:
  - Mobile: 1 kolom penuh.
  - Tablet (`≥ 720px`): 2 kolom grid.
  - Desktop (`≥ 1024px`): 4 kolom simetris seimbang.
- **Featured Project (Aviona Sync)**:
  - Mobile: Kartu gambar bertumpuk di atas deskripsi detail.
  - Desktop (`≥ 720px`): Grid berdampingan `1.08fr 0.92fr` dengan tinggi gambar minimal `530px`.

---

## 6. Component Specifications

### 6.1 Floating Navigation Bar (`.site-header` / `.nav-shell`)
- **Penempatan**: `position: fixed; inset: 0 0 auto; z-index: 50`.
- **Lebar Maksimal**: `900px` dengan margin tengah otomatis.
- **Bentuk**: Kapsul melayang dengan padding `6px 8px 6px 18px`, radius `18px`, dan efek glassmorphism.
- **Interaksi Scroll**:
  - Otomatis bersembunyi saat pengguna menggulir ke bawah (`transform: translateY(calc(-100% - 12px))`).
  - Muncul kembali dengan mulus saat pengguna menggulir ke atas.
- **Aksi Cepat**: Brand nama di kiri, tautan halaman di tengah (desktop), toggle tema (Dark/Light) dan burger menu di kanan.

### 6.2 Status Chip (`.status-chip`)
- **Visual**: Pill kecil rounded-full dengan teks monospaced `11px`, border tipis, dan dot hijau aktif.
- **Pemberian Sinyal**: Menunjukkan ketersediaan kolaborasi profesional (*"Open to collaboration"*).
- **Animasi Dot**: Dot 6x6px dengan cincin glow semi-transparan `box-shadow: 0 0 0 3px rgba(50, 215, 75, .13)`.

### 6.3 Action Buttons
- **Primary Button (`.primary-button`)**:
  - Bentuk: Rounded full (`100px`), tinggi `46px`, padding horizontal `17px`.
  - Warna: Latar belakang `--accent` dengan teks putih `--button-text`.
  - Hover: Background `--accent-hover`, terangkat `-1px` dengan bayangan ringan.
  - Ikon: Disertai panah penunjuk arah (`arrow-down`, `arrow-up-right`).
- **Secondary Button (`.secondary-button`)**:
  - Bentuk: Identik dengan tombol primer.
  - Warna: Latar belakang `--surface`, teks `--text`, garis tepi tipis `--line-strong`.
  - Hover: Background `--surface-muted`, elevasi `-1px`.

### 6.4 Hero Avatar & 3D Tilt Card
- **Foto Profil**: Gambar dengan rasio vertikal elegan, radius `--radius-lg` (30px), filter grayscale lembut (`grayscale(0.85)`).
- **Efek Interaktif (`[data-tilt]`)**:
  - Berfungsi pada mouse pointer desktop (`(hover: hover) and (pointer: fine)`).
  - Menghitung orientasi kursor relatif terhadap pusat elemen dan menerapkan rotasi halus:
    `transform: perspective(1000px) rotateX(var(--tilt-x)) rotateY(var(--tilt-y));`
  - Transisi waktu singkat `0.12s` saat aktif, kembali mulus `0.35s` saat kursor keluar.

### 6.5 Experience Card & Media Placeholder
- **Media Showcase**: Container sudut `--radius-md` (20px), rasio terkontrol, dengan efek pembesaran gambar (`scale(1.05)`) dan peningkatan saturasi saat di-hover.
- **Fallback Placeholder**: Gradien netral dinamis `linear-gradient(145deg, var(--surface-solid), var(--surface-muted))` jika gambar sedang dimuat atau tidak tersedia.
- **Tag List**: Deretan chip horizontal dengan font mono `9px`, batas `1px solid var(--line)`, dan radius kapsul `100px`.

### 6.6 Skill Feature Tiles
- **Format**: Grid kartu persegi panjang dengan radius `--radius-md` (20px).
- **Elemen**: Ikon Lucide vektor di bagian atas dengan warna aksen `--accent`, judul tebal `18px`, dan deskripsi ringkas teknologi.

### 6.7 Featured Project Panel (Case Study Showcase)
- **Komposisi**: Panel komprehensif dua kolom dengan gambar preview interaktif di sisi kiri dan detail arsitektur di sisi kanan.
- **Struktur Data**: Menampilkan identitas proyek (*Aviona Sync*), ringkasan masalah (*Problem*), kontribusi teknis (*Contribution*), badge teknologi, tautan demo langsung, dan tombol pemicu modal teknis.

### 6.8 Native Accessible Modal Dialog (`<dialog class="project-dialog">`)
- **Implementasi**: Menggunakan elemen standar HTML5 `<dialog>`.
- **Backdrop**: `rgba(0, 0, 0, 0.55)` dengan filter kabur latar `backdrop-filter: blur(8px)`.
- **Header Modal**: Bar judul dengan font mono dan tombol tutup silang (`X`) mandiri.
- **Grid Arsitektur**: 4 modul teknis internal (Authentication, Synchronization, Notification, Storage) dalam format kartu terstruktur.
- **Kontrol Keyboard**: Terbuka dan tertutup dengan tombol `Escape`, fokus dikunci dalam dialog saat terbuka.

### 6.9 Reading Progress Bar & Back to Top
- **Reading Progress**: Garis aksen ultra-tipis `2px` di bagian paling atas viewport yang mengindikasikan persentase gulir halaman secara real-time.
- **Back to Top Button**: Tombol lingkaran mengambang di kanan bawah yang muncul otomatis ketika pengguna telah menggulir melebihi 400px.

---

## 7. Motion & Interaction Design Principles

### 7.1 Filosofi Gerak: Intentional, Smooth, & Lightweight
Animasi tidak dibuat berlebihan, melainkan berfungsi sebagai pemandu fokus visual dan umpan balik atas tindakan pengguna.

- **Scroll Reveal (`.reveal`)**:
  - Elemen konten memiliki class `.reveal`.
  - Saat mendekati viewport (terdeteksi via `IntersectionObserver`), elemen diangkat lembut dari `translateY(14px)` ke posisi normal dengan opasitas dari `0` ke `1` selama `0.55s ease`.
- **Event Throttling & Performance**:
  - Seluruh pendengar event scroll digabungkan dalam satu listener pasif dengan penjadwalan `requestAnimationFrame`.
- **Button Micro-Press**:
  - Efek saat ditekan aktif: `transform: scale(0.94)` untuk memberikan sensasi tombol fisik.

### 7.2 Accessibility & Reduced Motion (`prefers-reduced-motion`)
Untuk pengguna yang mengaktifkan preferensi pengurangan gerak di sistem operasi mereka:
- Seluruh animasi transisi dipersingkat menjadi `0.01ms`.
- Efek tilt 3D dinonaktifkan sepenuhnya.
- Semua elemen `.reveal` langsung tampil penuh tanpa jeda translasi vertikal.
- Pengguliran (*scroll-behavior*) beralih ke mode `auto` instan.

---

## 8. Multi-Page Architecture & Extensions

Sistem desain ini diterapkan secara konsisten di seluruh halaman yang ada dalam ekosistem portofolio:
1. **Halaman Utama (`index.html`)**: Etalase utama profil, pendidikan, pengalaman terbaru, keahlian, proyek unggulan, dan kontak.
2. **Arsip Pengalaman (`experience-archive.html`)**: Halaman arsip riwayat organisasi dan prestasi tingkat sekolah menengah, mempertahankan navigasi kembali berbentuk pill dengan token gaya yang serasi.
3. **Koleksi Galeri (`/love`)**: Mengadopsi sistem token warna, font, dan modal dialog yang sama untuk integritas visual.
4. **Jadwal Kampus (`/schedule`)**: Memanfaatkan token dasar `--page`, `--surface`, `--accent`, dan font yang sama untuk menyajikan data jadwal perkuliahan terstruktur.

---

## 9. Technology Stack & Design Tools

- **Fondasi Tampilan**: Semantic HTML5, Pure Modern CSS (CSS Custom Properties, Grid, Flexbox, Clamp fluid calculation).
- **Tipografi Web**: Google Fonts (Inter & IBM Plex Mono via preconnect CDN).
- **Ikonografi**: [Lucide Icons](https://lucide.dev/) (Vektor SVG bersih, stroke-width `1.8px`).
- **Desain Asal & Integrasi**: Google Stitch & Google Antigravity.
- **Standar Kode**: Zero-runtime framework overhead, vanilla JavaScript modular, performa Google Lighthouse 95+ untuk aksesibilitas dan performa.
