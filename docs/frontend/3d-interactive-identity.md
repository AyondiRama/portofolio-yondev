# DOKUMENTASI TEKNIS: AYONDEV 3D INTERACTIVE IDENTITY EXPERIENCE
**Ayondev Portofolio — Personal Portfolio & Modular CMS**  
*Tanggal: 24 November 2026*  
*Bahasa: Bahasa Indonesia*  
*Status: Production Ready*

---

## 1. Ringkasan Eksekutif & Tujuan Fitur

Fitur **AYONDEV 3D Interactive Identity** mengubah foto potret autentik (`ayondev.jpeg`) menjadi pengalaman identitas visual 3D interaktif pada beranda (*homepage hero section*) Ayondev Portofolio.

Tujuan utama dari arsitektur ini adalah:
1. **Preservasi Identitas Autentik**: Menggunakan berkas asli potret `ayondev.jpeg` tanpa distorsi proporsi wajah, modifikasi AI palsu, atau pemotongan proporsi anatomis.
2. **Pengalaman Visual Premium**: Menggabungkan estetika *software engineering* modern, palet gelap minimalis (*deep graphite & dark charcoal*), pencahayaan terarah responsif (*specular light follow*), dan mikro-interaksi elegan.
3. **Arsitektur Berjenjang (Progressive Enhancement)**: Mendukung rendering 3D berbasis WebGL (Three.js & React Three Fiber) pada perangkat desktop/laptop berkemampuan grafis, serta otomatis menyediakan fallback 2.5D CSS berkinerja tinggi untuk perangkat seluler, perangkat hemat daya, atau pengunjung dengan preferensi *reduced motion*.
4. **Aksesibilitas & Standar Mutu**: Mematuhi WCAG 2.1 (navigasi keyboard, atribut ARIA, `prefers-reduced-motion: reduce`) serta *zero runtime crash* berkat isolasi *WebGL Error Boundary*.

---

## 2. Aset Sumber Gambar (Authoritative Source Asset)

- **Berkas Sumber Asli**: `ayondev.jpeg` (Ukuran: 52.224 bytes, Dimensi: 960 × 1280 piksel, Rasio 3:4).
- **Lokasi Produksi**: `public/images/ayondev.jpeg` (Tersedia publik melalui web server).
- **Aturan Preservasi**:
  - Berkas asli di *root workspace* (`f:\yondev-portofolio\ayondev.jpeg`) tetap dipertahankan utuh dan tidak ditimpa (*non-destructive*).
  - Rasio aspek 3:4 dipertahankan secara matematis pada geometri Three.js (`args={[2.4, 3.2]}`) dan kontainer CSS fallback (`aspect-[3/4]`).
  - Atribut teks alternatif (*alt text*): `"Portrait of Muhammad Ayondi Ramadhan, AYONDEV"`.

---

## 3. Pustaka & Dependensi (Installed Packages)

| Pustaka | Versi | Peran & Tanggung Jawab |
|---|---|---|
| `three` | `^0.187.0` | Mesin rendering 3D, kalkulasi matriks transformasi, tekstur WebGL, dan pencahayaan. |
| `@types/three` | `^0.187.0` | Definisi tipe TypeScript untuk Three.js (strict typing). |
| `@react-three/fiber` | `^9.8.2` | Deklaratif React renderer untuk Three.js scenes di dalam ekosistem React 19. |
| `@react-three/drei` | `^10.7.9` | Utilitas loader tekstur teroptimasi (`useTexture`) dengan *mipmap* otomatis dan penanganan sRGB. |
| `motion` | `^14.14.0` | Utilitas kurva transisi animasi mikro dan easing fluid. |
| `lucide-react` | `^1.16.0` | Ikonografi SVG minimalis untuk identitas dan navigasi. |
| `tailwindcss` | `^4.0.0` | Tata letak responsif, palet warna, dan efek glassmorphism. |

---

## 4. Arsitektur Komponen & Struktur Direktori

Komponen dirancang mengikuti prinsip *Single Responsibility Principle* (SRP) dan *Separation of Concerns*:

```text
resources/js/
├── components/
│   └── identity/
│       ├── index.ts                  # Clean barrel export
│       ├── InteractivePortrait.tsx    # Master container & WebGL Error Boundary
│       ├── PortraitScene.tsx          # R3F Canvas & Camera configuration
│       ├── PortraitMesh.tsx           # Multi-layer 3D card geometry & texture
│       ├── PortraitLighting.tsx       # Cursor-following dynamic 3D lighting
│       ├── PortraitFallback.tsx       # 2.5D CSS parallax fallback (zero WebGL)
│       ├── IdentityLabel.tsx          # Floating HUD verification chip
│       └── IdentityDetailPanel.tsx    # Accessible modal dialog on click
│
├── hooks/
│   ├── usePointerPosition.ts          # Fluid lerp pointer coordinate tracking (-1 s/d 1)
│   ├── useReducedMotion.ts            # Media query detector (prefers-reduced-motion)
│   └── useDeviceCapability.ts         # WebGL detection, touch/mobile inspection, DPR
│
├── types/
│   └── identity.ts                    # Strict TypeScript interfaces & props
│
└── lib/
    └── animation-config.ts            # Easing curves, tilt constraints, spring configs
```

### Tanggung Jawab Setiap Komponen:

1. **`InteractivePortrait.tsx`**  
   - Komponen orkestrator utama.
   - Menginspeksi kapabilitas perangkat (`useDeviceCapability`).
   - Mengisolasi scene dengan `WebGLErrorBoundary`. Bila inisialisasi WebGL gagal atau memicu pengecualian, sistem secara transparan mengalihkan rendering ke `PortraitFallback` tanpa merusak halaman.
   - Mengelola interaksi klik / keyboard (Enter/Spasi) untuk menampilkan `IdentityDetailPanel`.

2. **`PortraitScene.tsx`**  
   - Mengonfigurasi Three.js `<Canvas>` dengan kamera ortogonal/perspektif (`fov: 45`, `position: [0, 0, 4.2]`).
   - Membatasi *Device Pixel Ratio* (DPR) antara 1.0 hingga 2.0 untuk mencegah penurunan *frame rate* (FPS) pada layar Retina berkepadatan tinggi.
   - Mengaktifkan `alpha: true` dan `powerPreference: 'high-performance'`.

3. **`PortraitMesh.tsx`**  
   - Memuat tekstur autentik `ayondev.jpeg` dengan `useTexture` (sRGB color space, *linear filter*).
   - Menerapkan **5 Lapisan Kedalaman Relasional (Depth Layering)**:
     - *Layer 1 (Z: -0.04)*: Bezel belakang logam gelap (*dark graphite plate*).
     - *Layer 2 (Z: -0.015)*: Bingkai batas dalam dengan aksen warna indigo redup.
     - *Layer 3 (Z: 0.01)*: Permukaan utama foto potret dengan `MeshStandardMaterial` (roughness: 0.3, metalness: 0.1).
     - *Layer 4 (Z: 0.03)*: Lapisan pantulan kaca transparan tipis (`MeshPhysicalMaterial`, transmission: 0.9, opacity: 0.12).
     - *Layer 5 (Z: 0.05)*: Aksen sudut teknologis (*corner tech markers*) bernuansa perak/biru elektrik.
   - Menggunakan `THREE.MathUtils.damp` di dalam `useFrame` untuk interpolasi rotasi sumbu X dan Y dengan *fluid damping*.

4. **`PortraitLighting.tsx`**  
   - Cahaya *Ambient* lembut (`#f8fafc`, intensitas 1.1).
   - Cahaya utama terarah (*Key Directional Light*) dari kanan atas.
   - Cahaya titik interaktif (*Interactive Point Light*) yang bergerak selaras dengan posisi pointer kursor pengguna untuk menghasilkan kilau refleksi dinamis.
   - Cahaya tepi sejuk (*Rim Light*) dari kiri bawah bernuansa indigo (`#6366f1`) untuk memisahkan objek dari latar belakang gelap.

5. **`PortraitFallback.tsx`**  
   - Fallback 2.5D CSS yang memanfaatkan `perspective(1000px)`, `rotateX()`, `rotateY()`, dan `scale3d()`.
   - Menggunakan gradien radial dinamis `radial-gradient` yang bergeser mengikuti koordinat kursor.
   - Diaktifkan secara otomatis pada perangkat seluler atau ketika preferensi *reduced motion* aktif.

6. **`IdentityLabel.tsx`**  
   - Label identitas melayang di bawah potret: `"AYONDEV // ARCHITECT • Verified Identity"`.
   - Dilengkapi indikator status hijau berdenyut (*pulsing LED*) yang menandakan status aktif dan ketersediaan arsitek.

7. **`IdentityDetailPanel.tsx`**  
   - Panel modal interaktif yang muncul saat pengunjung mengklik kartu potret.
   - Menampilkan detail profil lengkap: Nama resmi, spesialisasi rekayasa (Modular Monolith, PostgreSQL ACID, Security Engineering), status verifikasi kriptografis, tautan repositori, serta tombol navigasi langsung.

---

## 5. Tata Letak Hero Homepage (Hero Section Composition)

Hero section beranda diintegrasikan pada `resources/js/pages/Public/Home.tsx` dengan struktur visual 2-kolom responsif:

```text
+-----------------------------------------------------------------------------------+
|  AYONDEV [Logo Terminal]                 TENTANG  PROYEK  SERTIFIKAT  BLOG  KONTAK|
|-----------------------------------------------------------------------------------|
|                                                                                   |
|  [Tersedia untuk Konsultasi]                                                      |
|                                                     [ INTERACTIVE 3D PORTRAIT ]   |
|  SOFTWARE ENGINEER // MODULAR SYSTEMS ARCHITECT     +-------------------------+   |
|                                                     |                         |   |
|  Muhammad Ayondi Ramadhan [AYONDEV]                 |   Potret Asli Autentik  |   |
|                                                     |   Tilt 3D Responsif     |   |
|  Senior Software Architect dan Full-Stack           |   Specular Lighting     |   |
|  Engineer yang berfokus pada arsitektur Modular     |   Lapisan Kaca Kedalaman|   |
|  Monolith, ketepatan rekayasa, dan integritas data. |                         |   |
|                                                     +-------------------------+   |
|  [ JELAJAHI PROYEK ] [ HUBUNGI SAYA ] [ TENTANG ]    [ AYONDEV // ARCHITECT ]     |
|                                                                                   |
|  Tautan Resmi: GitHub (↗)  LinkedIn (↗)  Email (✉)                               |
|  Spesialisasi: PHP 8.5 / Laravel 13 | PostgreSQL 17 | React 19 | Three.js         |
+-----------------------------------------------------------------------------------+
```

### Tombol Interaktif & Fungsinya:
- **Jelajahi Proyek**: Navigasi ke rute katalog proyek `/projects`.
- **Hubungi Saya**: Navigasi ke rute formulir kontak `/contact`.
- **Tentang Saya**: Navigasi ke rute biografi dan riwayat karier `/about`.
- **Unduh CV**: Mengunduh berkas CV resmi jika terkonfigurasi pada profil CMS (`profile.resume_path`). Jika belum diunggah, tombol tidak menampilkan unduhan palsu.
- **Tautan Sosial Media**: Menghubungkan langsung ke akun GitHub resmi (`github.com/ayondev`), LinkedIn (`linkedin.com/in/ayondev`), dan email kontak langsung.

---

## 6. Aksesibilitas (Accessibility & Inclusivity)

1. **Dukungan `prefers-reduced-motion: reduce`**:
   - Terdeteksi secara *real-time* via hook `useReducedMotion`.
   - Menghentikan rotasi 3D dan loop rendering dinamis.
   - Menampilkan potret elegan statis dengan kontras optimal dan semua tombol tetap dapat dioperasikan secara penuh.
2. **Navigasi Keyboard**:
   - Potret memiliki atribut `role="button"`, `tabIndex={0}`, dan `aria-haspopup="dialog"`.
   - Pengguna tunanetra atau pengguna navigasi keyboard dapat menekan tombol `Enter` atau `Spasi` untuk membuka panel modal identitas.
   - Menekan tombol `Escape` akan menutup panel modal seketika.
3. **Deskripsi Semantik Teks Alternatif**:
   - Tag gambar memiliki `alt="Portrait of Muhammad Ayondi Ramadhan, AYONDEV"` yang mendeskripsikan subjek secara akurat.

---

## 7. Optimasi Kinerja (Performance Engineering)

1. **Texture Handling**: Tekstur sRGB dimuat dengan filter linier dan pembuatan mipmap otomatis, mencegah artefak *aliasing* saat kartu berputar.
2. **Device Pixel Ratio Clamping**: DPR dibatasi maksimal `2.0` (`dpr={[1, Math.min(dpr, 2)]}`) guna mencegah *over-rendering* pada perangkat dengan layar sangat tinggi (seperti ponsel flagship atau layar 4K).
3. **Damping Berbasis Delta Waktu**: Interpolasi pergerakan menggunakan `MathUtils.damp(current, target, lambda, delta)` yang konsisten pada layar 60Hz, 120Hz, maupun 144Hz.
4. **Alokasi Memori Efisien**: Tidak ada pembuatan geometri atau material baru di dalam loop `useFrame`. Semua objek instansiasi dilakukan pada saat inisialisasi komponen.
5. **Pemisahan Bundle**: Ukuran gzipped JavaScript halaman aplikasi terkompilasi sebesar `436 kB`, memenuhi standar *fast loading* di jaringan seluler.

---

## 8. Verifikasi & Pengujian Mutu (Quality Assurance)

| Jenis Pengujian | Alat | Hasil | Keterangan |
|---|---|---|---|
| **TypeScript Compilation** | `npm run typecheck` (`tsc --noEmit`) | **Lolos (0 error)** | Seluruh komponen, hook, dan properti ter-type secara ketat (*strict mode*). |
| **Vite Frontend Build** | `npm run build` | **Lolos (1.64 detik)** | Aset CSS (`83.4 kB`) dan JS bundle terkompilasi tanpa kegagalan. |
| **Code Formatting Style** | `vendor/bin/pint` | **Lolos (passed)** | Kepatuhan terhadap standar PSR-12 dan konvensi Laravel Pint. |
| **HTTP Response Check** | `Invoke-WebRequest` | **HTTP 200 OK** | Endpoint beranda (`/`) dan berkas potret (`/images/ayondev.jpeg`) merespons HTTP 200. |
| **Automated Feature Tests** | `vendor/bin/pest` | **Lolos (3 passed, 18 assertions)** | Pengujian `InteractiveIdentityHeroTest` memvalidasi pengiriman props profil dan keberadaan berkas gambar autentik. |

---

## 9. Batasan yang Diketahui (Known Limitations) & Rekomendasi Masa Depan

1. **Rekonstruksi Geometri Wajah 3D Penuh**: Karena sumber adalah foto 2D tunggal, implementasi saat ini adalah kartu berlapis 2.5D/3D dengan pencahayaan dinamis. Tidak disarankan membuat model kepala 3D poligon acak yang dapat merusak akurasi wajah.
2. **Eksplorasi Mendatang**:
   - Jika di masa mendatang dibuat *depth map* monokrom terkalibrasi tinggi, shader *displacement map* kustom dapat diterapkan untuk memberikan efek kontur mikro pada permukaan kartu.
   - Integrasi WebGL context restore listener jika perangkat pengunjung mengalami *context loss* akibat penghematan baterai agresif.
