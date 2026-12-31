# Pangestu Anton Widodo

[Portofolio](https://antonique.web.id/) · [GitHub](https://github.com/pangestuanton) · [LinkedIn](https://www.linkedin.com/in/pangestuanton)

Saya mahasiswa Teknik Informatika di Institut Teknologi Sumatera (ITERA). Saya mengembangkan aplikasi web dan alat otomasi. Di [antonique.web.id](https://antonique.web.id/), saya membagikan perjalanan kuliah, pengalaman berorganisasi, dan proyek yang saya kerjakan.

## Pengalaman dan prestasi pilihan

| Periode | Kegiatan | Kontribusi dan pencapaian |
| --- | --- | --- |
| Jul–Agu 2026 | PPLK ITERA 2026 | Sebagai staf front-end Divisi IMTEK, saya membangun antarmuka situs acara dan menyesuaikan tata letaknya untuk ponsel. |
| Des 2025–Jan 2026 | Expo GENSIP 2026 | Sebagai ketua pelaksana, saya menyusun rencana acara, membagi tugas tim, dan memimpin program promosi kampus. |
| Jul 2024 | Olimpiade Sains Nasional | Saya meraih juara dua bidang Informatika di Kabupaten Tanggamus dan lolos ke tingkat Provinsi Lampung. |

## Jelajahi portofolio

Halaman utama dibuka dengan diorama ruang kerja 3D interaktif bergaya voxel. Situs ini mendukung tema terang dan gelap serta mengikuti preferensi pengurangan animasi di perangkat pengunjung.

Ikon aktif di bilah navigasi bawah mengikuti bagian yang sedang dibaca. Pilih salah satu ikon untuk langsung menuju bagian tersebut, atau pilih Home untuk kembali ke atas dan mengganti tema.

Halaman utama memuat Lenis secara terpisah untuk memperhalus guliran roda mouse di desktop. Layar sentuh, keyboard, dan tautan bagian tetap menggunakan navigasi bawaan browser. Saat pengurangan gerak aktif, halaman melewati animasi masuk, transisi tema, dan pemuatan Lenis.

| Bagian | Isi |
| --- | --- |
| [Tentang saya](https://antonique.web.id/#about) | Profil dan minat |
| [Pendidikan](https://antonique.web.id/#education) | Riwayat pendidikan |
| [Pengalaman](https://antonique.web.id/#experience) | Kegiatan organisasi, kepanitiaan, dan kompetisi |
| [Keahlian](https://antonique.web.id/#skills) | Bahasa pemrograman dan alat yang saya gunakan |
| [CV](https://antonique.web.id/resume) | Pratinjau responsif dan [unduhan PDF](https://antonique.web.id/resume.pdf) |
| [Proyek](https://antonique.web.id/#projects) | [404: Logic Not Found](https://www.tiktok.com/@404_logic_not) dan repositori GitHub |

Dua kartu proyek diatur di [content.ts](src/features/landing/content.ts). Untuk mengganti ikon pratinjau kanal TikTok, simpan gambar 16:9 di `public/assets/projects/404-logic.webp` lalu tambahkan `cover: '/assets/projects/404-logic.webp'` pada entri kanal. Daftar repositori di bawah kedua kartu memakai data proyek yang sama dengan CV.

## Tech stack situs

| Kebutuhan | Teknologi |
| --- | --- |
| Antarmuka dan navigasi | React 19, TypeScript, React Router 7 |
| Tampilan dan interaksi | CSS, Lucide React, Lenis, Web Animations API, View Transitions API |
| Diorama 3D | Three.js |
| Build dan hosting | Vite 8, Vercel |
| CV | LaTeX, pdfLaTeX, GitHub Actions |
| Pengujian dan pemeriksaan kode | Vitest, React Testing Library, jsdom, Oxlint |

## Memperbarui CV

Edit data publik di [portfolio.ts](src/data/portfolio.ts) dan tata letak di [template.tex](cv/template.tex). Jalankan `npm run cv` untuk menghasilkan `dist/resume.pdf`. Build situs juga mengompilasi CV secara otomatis. [Panduan CV](docs/resume.md) menjelaskan pemasangan pdfLaTeX dan pemeriksaan teks PDF.

## Kontak

Saya terbuka untuk kolaborasi pengembangan web dan kesempatan belajar bersama. Hubungi saya melalui [LinkedIn](https://www.linkedin.com/in/pangestuanton) atau [email](mailto:pangestuanton44@gmail.com).

## Hak cipta

© 2026 Pangestu Anton Widodo. Hak cipta dilindungi.
