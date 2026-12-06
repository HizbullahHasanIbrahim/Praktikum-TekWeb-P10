# Portofolio Web — Praktikum 10 (React + Vite)

Halaman profil dan portofolio pribadi **Hizbullah Hasan Ibrahim** yang dibangun menggunakan React (JavaScript `.jsx`) dan CSS murni di atas Vite tanpa library UI atau animasi eksternal. Aplikasi disusun sebagai empat tampilan penuh per halaman (`Beranda`, `Tentang`, `Proyek`, dan `Kontak`) dengan sinkronisasi hash URL, transisi antar-halaman memakai native View Transitions API, serta etalase enam proyek dengan gulir horizontal dan modal native `<dialog>`.

## Teknologi

- **React 19** (`react` & `react-dom` `^19.3.1`, murni JSX tanpa TypeScript)
- **Vite** (`^8.4.0`) + `@vitejs/plugin-react`
- **CSS murni** (`src/index.css` dan `src/App.css`) tanpa Tailwind CSS, GSAP, atau library komponen pihak ketiga
- **ESLint 10** (`eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`)
- **Tipografi:** Google Fonts (`Figtree` & `Inter`)

## Struktur Proyek

```text
.
├── index.html
├── eslint.config.js
├── package.json
├── vite.config.js
├── public/
│   ├── favicon.svg
│   ├── fotoku/
│   │   └── fotoku.jpeg
│   └── projek/
│       ├── earth-live-globe/cover.png
│       ├── note-project-workspace/{cover.png, content.png}
│       ├── pixel-porto/{cover.png, content-game.png, content-project.png}
│       ├── rekaruang/{cover.png, content.png}
│       ├── task-flow/{cover.png, content.png}
│       └── tata-surya-3d/cover.png
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── Header.jsx
    ├── About.jsx
    ├── Projects.jsx
    ├── motionUtils.jsx
    ├── index.css
    └── App.css
```

## Fitur Utama

### 1. Navigasi 4 Halaman & View Transitions ([`src/App.jsx`](src/App.jsx))
- Memisahkan konten ke empat tampilan (`home`, `tentang`, `proyek`, `kontak`) yang disinkronkan lewat `window.history.pushState`, `popstate`, dan `hashchange`.
- Setiap halaman mempertahankan landmark HTML5 utuh (satu `<header>` dan satu `<main id="main-content">`) serta memperbarui `document.title` dan pemindahan fokus saat berpindah halaman.
- Di viewport desktop (`>= 1024px`), guliran roda mouse (`wheel`) di atas maupun bawah memindahkan halaman berikutnya atau sebelumnya dengan cooldown `800ms` dan akumulator delta agar momentum trackpad tidak melompat dua halaman.
- Halaman `Kontak` menyediakan kartu penutup dengan tautan email langsung (`mailto:hasanjo365@gmail.com`), tombol salin email ke clipboard dengan status feedback, navigasi antar-halaman, dan tautan GitHub.

### 2. Navbar Adaptif & Split Hero ([`src/Header.jsx`](src/Header.jsx))
- Navbar melayang persisten (`.floating-nav-wrap`) otomatis berganti ke tampilan frosted glass berkontras gelap (`.is-scrolled`) saat berada di halaman berlatar terang (`Tentang`, `Proyek`, `Kontak`) maupun ketika halaman di-scroll.
- Menu mobile dapat dibuka/ditutup lewat tombol menu, tombol `Escape`, atau klik di luar area navigasi.
- Bagian `Beranda` menampilkan Split Hero berlatar biru dengan dua CTA (`Lihat Proyek` dan `GitHub`) serta bingkai foto potret `4 / 5` (`/fotoku/fotoku.jpeg`) beserta fallback inisial `HHI` jika gambar gagal dimuat.

### 3. Profil & Filter Keahlian ([`src/About.jsx`](src/About.jsx))
- Menampilkan ringkasan latar belakang pendidikan (S1 Sistem Informasi UAD dan RPL SMK N 1 Bantul) serta daftar 15 keahlian yang dapat disaring ke dalam 4 kategori (`Semua`, `Front-End & UI`, `Back-End & DB`, `Desain & Tools`).
- Perubahan kategori menggunakan View Transition terisolasi pada `.skills-list` (`data-vt-scope="skills"`), lengkap dengan pemulihan fokus otomatis ke tombol `Semua` saat filter di-reset.

### 4. Etalase Proyek Horizontal & Modal Detail ([`src/Projects.jsx`](src/Projects.jsx))
- Merender enam proyek dari array data (`RekaRuang`, `Note & Project Workspace`, `TaskFlow`, `Earth Live`, `Interactive 3D Solar System`, dan `Pixel Porto`).
- Mendukung tombol navigasi `Prev`/`Next`, panah keyboard (`ArrowLeft`/`ArrowRight`), serta gulir roda mouse halus berbasis `requestAnimationFrame` lerp di desktop yang otomatis menyambung ke halaman `Tentang` atau `Kontak` saat mencapai ujung strip kartu setelah jeda aman `280ms`.
- Detail proyek dibuka lewat elemen native `<dialog>` lengkap dengan galeri tangkapan layar yang di-preload dan di-decode terlebih dahulu sebelum menjalankan View Transition (`data-vt-scope="modal-gallery"`).

### 5. Aksesibilitas & Preferensi Gerak ([`src/motionUtils.jsx`](src/motionUtils.jsx), [`src/App.css`](src/App.css))
- Animasi judul `<h1>` per kata menggunakan struktur `.sr-only` untuk judul utuh agar pembaca layar tetap membacanya secara berkesinambungan.
- Seluruh animasi (`word-rise`, sapuan `.marker-highlight`, `.page-stagger`, dan View Transitions) menghormati `@media (prefers-reduced-motion: reduce)`.

## Perintah Pengembangan

Pastikan Node.js dan npm sudah terpasang, lalu jalankan perintah berikut dari root proyek:

```bash
# 1. Instal dependensi
npm install

# 2. Jalankan server pengembangan lokal (Vite)
npm run dev

# 3. Pemeriksaan statis ESLint
npm run lint

# 4. Build produksi ke folder dist/
npm run build

# 5. Pratinjau hasil build produksi
npm run preview
```
