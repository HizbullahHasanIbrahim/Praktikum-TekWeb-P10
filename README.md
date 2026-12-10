# Portofolio Hizbullah Hasan Ibrahim

Portofolio web pribadi **Hizbullah Hasan Ibrahim**, mahasiswa S1 Sistem Informasi Universitas Ahmad Dahlan dan alumnus Rekayasa Perangkat Lunak SMK N 1 Bantul. Situs ini menampilkan profil, keahlian, statistik GitHub, proyek unggulan, dan informasi kontak dalam satu pengalaman halaman interaktif.

Dibangun dengan React 19 dan Vite 8, menggunakan CSS murni serta JavaScript/JSX tanpa library UI tambahan.


## Teknologi

- React 19
- React DOM 19
- Vite 8
- JavaScript (JSX)
- CSS murni
- ESLint 10
- View Transitions API dan Web Animations API
- Google Fonts: Figtree dan Inter

## Halaman

Aplikasi menggunakan hash navigation dengan lima halaman:

- `#home` — Beranda dan profil utama
- `#tentang` — Cerita perjalanan dan latar pendidikan
- `#keahlian` — Filter keahlian serta widget statistik GitHub
- `#proyek` — Etalase enam proyek dengan detail pada dialog modal
- `#kontak` — Informasi kontak, salin email, dan tautan sosial

## Fitur Utama

### Navigasi dan tampilan

- Navigasi SPA berbasis hash dan History API.
- Transisi halaman berbasis tirai gelombang (`WaveCurtain`).
- Dukungan `View Transitions API` pada perubahan tema dan transisi tertentu.
- Navigasi dengan tombol, tombol panah, serta roda mouse pada desktop.
- Pencahayaan pointer pada elemen hero dan kartu kontak.
- Indikator navbar aktif yang menyesuaikan ukuran dan halaman.
- Menu navigasi responsif untuk perangkat mobile.

### Tema

- Mode terang dan gelap.
- Preferensi tema tersimpan pada `localStorage`.
- Sinkronisasi tema dengan preferensi sistem.
- Sinkronisasi antar-tab melalui `storage` event.
- Semua animasi mematuhi `prefers-reduced-motion`.

### Tentang

- Cerita profil interaktif yang dibagi menjadi tiga tahapan.
- Animasi sorot kata berdasarkan progres gulir atau tombol panah.
- Informasi pendidikan dan enam keahlian inti.
- Navigasi sebelumnya dan berikutnya antar halaman.

### Keahlian

- Empat kategori filter:
  - Semua
  - Front-End & UI
  - Back-End & DB
  - Desain & Tools
- Daftar keahlian meliputi React, Next.js, TypeScript, Tailwind CSS, Three.js, Laravel, PHP, MySQL, Figma, dan Git.
- Widget GitHub untuk bahasa utama, ringkasan statistik, streak, dan aktivitas kontribusi.
- Widget otomatis mengikuti tema terang atau gelap dan memiliki fallback jika gagal dimuat.

### Proyek

- Etalase enam proyek:
  - RekaRuang
  - Note & Project Workspace
  - TaskFlow
  - Earth Live
  - Interactive 3D Solar System
  - Pixel Porto
- Gulir kartu horizontal, tombol sebelumnya/berikutnya, dan navigasi panah keyboard.
- Detail proyek pada elemen `<dialog>` dengan galeri tangkapan layar.
- Tautan langsung ke repository GitHub tiap proyek.

### Kontak dan aksesibilitas

- Tombol kirim email dan salin alamat email ke clipboard.
- Status keberhasilan atau kegagalan penyalinan email.
- Tautan WhatsApp, Instagram, dan GitHub.
- Skip link menuju konten utama.
- Focus management saat berpindah halaman.
- `aria-label`, `aria-current`, pembacaan judul dengan elemen SR-only, dan dukungan keyboard.

## Struktur Folder

```text
.
├── index.html
├── package.json
├── vite.config.js
├── eslint.config.js
├── public/
│   ├── favicon.svg
│   ├── fotoku/
│   │   ├── fotoku.png
│   │   └── fotoku.webp
│   └── projek/
│       ├── earth-live-globe/
│       ├── note-project-workspace/
│       ├── pixel-porto/
│       ├── rekaruang/
│       ├── task-flow/
│       └── tata-surya-3d/
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── App.css
    ├── index.css
    ├── Header.jsx
    ├── About.jsx
    ├── Skills.jsx
    ├── Projects.jsx
    ├── CursorFollower.jsx
    ├── WaveCurtain.jsx
    ├── RevealFooter.jsx
    ├── motionUtils.jsx
    └── profileData.js
```

## Menjalankan Proyek

Prasyarat:

- Node.js
- npm

```bash
# Instal dependensi
npm install

# Jalankan server pengembangan
npm run dev

# Jalankan pemeriksaan ESLint
npm run lint

# Buat build produksi
npm run build

# Pratinjau build produksi
npm run preview
```

## Konfigurasi

Informasi profil, keahlian, dan tautan sosial terpusat pada:

- `src/profileData.js`

Daftar proyek beserta gambar dan deskripsinya dikelola pada:

- `src/Projects.jsx`
