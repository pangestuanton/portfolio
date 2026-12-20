# CV portofolio

## Satu sumber data

Edit [src/data/portfolio.ts](../src/data/portfolio.ts). Data ini tampil di situs publik dan PDF, jadi gunakan hanya informasi yang boleh dibagikan.

| Bagian | Sumber |
| --- | --- |
| Nama, ringkasan, lokasi, dan kontak | `profile` |
| Pendidikan | `education`, pendidikan terbaru di urutan pertama |
| Kemampuan teknis | `technicalSkills`, dikelompokkan untuk CV dan ditampilkan sebagai daftar logo di situs |
| Proyek dan tautan repositori | `projects` |
| Organisasi dan prestasi | `experienceEntries`, dengan kategori `Achievement` khusus prestasi |

Halaman utama menggunakan urutan entri di berkas data. CV memisahkan prestasi dan pengalaman organisasi. Urutkan berdasarkan tanggal mulai terbaru. Tanggal tidak dihitung otomatis.

## Menjalankan secara lokal

Gunakan Node.js 22.12 atau lebih baru. Workflow memakai Node.js 24. Pasang pdfLaTeX dan font untuk membuat PDF. Poppler menyediakan `pdftotext`, `pdffonts`, dan `pdfinfo` untuk memeriksa hasilnya. Pada Ubuntu jalankan perintah berikut.

```sh
sudo apt-get install texlive-latex-base texlive-latex-recommended texlive-fonts-recommended poppler-utils
npm ci
npm run cv
npm run cv:check
npm run dev
```

Di halaman utama, tombol **Download CV** berada di sebelah **View projects**. Tautan **Resume** membuka `/resume`, pratinjau HTML yang mengikuti ukuran layar dan tema situs. Pilih **Open PDF** untuk melihat tata letak cetak sebenarnya. Kedua tombol unduh mengambil `/resume.pdf`.

## Mengubah PDF

Edit [cv/template.tex](../cv/template.tex) untuk mengubah margin, tipografi, atau urutan bagian. [Generator](../cv/generate.ts) mengubah teks menjadi argumen LaTeX, mengompilasi templat dengan shell escape nonaktif, lalu membersihkan direktori sementara. Jika menambah bidang baru, sesuaikan juga pratinjau HTML dan pemeriksaan PDF.

Mengikuti [panduan Jobstreet](https://id.jobstreet.com/id/career-advice/article/font-untuk-cv-ats-friendly), templat memakai satu keluarga huruf, isi 10 pt, judul 14 pt, nama 16 pt, dan margin satu inci. Paket `helvet` memakai Nimbus Sans yang kompatibel dengan Helvetica. Teks disusun satu kolom dengan pemetaan Unicode. Tidak ada teks dalam gambar atau informasi kontak di header cetak.

`npm run cv:check` mencocokkan teks yang diekstrak dengan data sumber, memeriksa urutan bagian dan memastikan font tertanam dengan pemetaan Unicode. Pemeriksaan ini tidak memprediksi skor seleksi perusahaan. Saat menambah entri, periksa pemisahan halaman melalui **Open PDF**.

## Build dan GitHub Actions

- `npm run cv` menghasilkan `dist/resume.pdf` saja. Saat server pengembangan berjalan, Vite membuat PDF saat diminta. Setiap `npm run build` mengompilasi ulang PDF sebelum menghasilkan situs statis. Kegagalan kompilasi menghentikan build.
- [GitHub Actions](../.github/workflows/resume.yml) memeriksa CV saat push, pull request, atau pemicu manual. Workflow memverifikasi situs, memeriksa kembali PDF final, lalu menyimpan isi `dist/` sebagai artefak. Workflow hanya memiliki akses baca ke repositori dan tidak menerbitkan situs.
- Build Git Vercel dapat berjalan terpisah dari GitHub Actions. [Skrip Vercel](../cv/vercel-build.sh) menggunakan pdfLaTeX lokal bila tersedia atau mengunduh TinyTeX versi tetap ke direktori sementara dan memverifikasi SHA-256. Vercel membangun dari revisi yang sama tanpa bergantung pada PDF di cabang lain. Respons PDF meminta validasi ulang cache.
- Direktori `dist/` diabaikan Git. Jangan pindahkan sumber LaTeX, data mentah, atau log ke `public/`.
