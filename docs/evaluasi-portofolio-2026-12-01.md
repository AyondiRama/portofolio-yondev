# Evaluasi Portofolio AYONDEV

Tanggal: 1 Desember 2026

## Ringkasan

Portofolio ini punya fondasi yang kuat untuk memperkenalkan Muhammad Ayondi Ramadhan sebagai kandidat junior di bidang pengembangan perangkat lunak. Materi tentang pendidikan, magang, riset, pengabdian masyarakat, kompetisi, dan proyek memberi recruiter beberapa alasan untuk melanjutkan membaca.

Namun, tampilannya belum sepenuhnya ditopang bukti proyek dan jalur kontak yang dapat diandalkan. Audit awal menemukan formulir kontak mengaku berhasil padahal pesan tidak dikirim; source kini sudah diarahkan untuk mengirim email, tetapi belum diuji dengan transport produksi. Daftar repositori GitHub publik kini ditampilkan terpisah di halaman Proyek, tetapi proyek studi kasus tetap perlu ditautkan ke repositori spesifik dan diberi bukti kontribusi. Jadi, situs ini berpotensi membuat HR tertarik melihat lebih lanjut, tetapi belum cukup untuk meyakinkan mereka hanya dari situs ini.

Penilaian ini berasal dari source code, data seeder, dan berkas build lokal. Database aktif dan situs produksi tidak diperiksa, sehingga konten yang terlihat di deployment mungkin berbeda.

## Jika saya menjadi recruiter

Saya akan tertarik untuk membuka profil dan proyek lebih lanjut karena ada kombinasi pengalaman magang, kuliah Rekayasa Perangkat Lunak, riset, kompetisi, serta proyek nyata. Saya belum akan menilai kemampuan teknis hanya dari banyaknya halaman, sertifikat, atau animasi. Saya akan mencari tiga hal: kontribusi pribadi yang jelas, bukti proyek yang bisa dilihat, dan cara menghubungi kandidat.

Headline yang luas dan minim tautan proyek spesifik masih membuat kemampuan utama sulit dipastikan. Formulir kontak sudah diperbaiki di source, namun email aktif belum diverifikasi. Untuk jasa freelance, calon klien juga perlu melihat ruang lingkup layanan, hasil yang bisa diserahkan, dan proses memulai kerja.

## Yang sudah menjadi modal baik

- Beranda menyediakan tautan ke proyek, profil, CV, GitHub, LinkedIn, dan email langsung. Halaman proyek mendukung studi kasus, peran, teknologi, demo, repositori, serta galeri.
- Riwayat pendidikan, pengalaman, riset, pengabdian masyarakat, magang, dan penghargaan memberi cerita yang lebih kuat daripada sekadar daftar skill.
- Pengelompokan arsip sertifikat kini membedakan pengabdian masyarakat dengan proyek nyata, magang, kejuaraan, organisasi, pelatihan, serta webinar dan konferensi. Ini membantu pemindaian, tetapi arsip sertifikat sebaiknya tetap menjadi bukti pendukung, bukan isi utama beranda.
- Implementasi mencakup dua bahasa, metadata SEO, sitemap, skip link, label formulir, breakpoint responsif, dukungan reduced motion, serta kontrol untuk menjeda animasi.
- Thumbnail foto berjumlah 44 dengan total sekitar 1,9 MB, sedangkan 47 file original sekitar 25,9 MB. Pemisahan ini membantu selama daftar memakai thumbnail dan file besar baru dimuat saat diperlukan.
- Ada kontrol keamanan yang baik di beberapa bagian: pembatasan percobaan login dan formulir, izin terpisah untuk rute CMS, CSP, serta arsip sertifikat privat yang memerlukan secret tersendiri.

## Temuan dan prioritas

### P0 — Formulir kontak (perbaikan source diterapkan; verifikasi tertunda)

Pada saat audit, `app/Http/Controllers/Public/PublicController.php` hanya mencatat metadata ke audit log lalu menampilkan status sukses; isi pesan tidak dikirim. Setelah audit, controller menggunakan `PortfolioContactInquiry` untuk meneruskan isi pesan ke email kontak yang dikonfigurasi dan menampilkan error jika tujuan atau transport email tidak tersedia. Tes yang ada (`tests/Feature/PwaAndSecurityTest.php:82-96`) hanya memeriksa status sukses dan audit log; perubahan ini belum diverifikasi oleh tes atau email di server.

Sebelum perubahan, orang dapat mengirim lamaran atau permintaan jasa tanpa pesannya sampai. Konfigurasikan transport pengiriman produksi dan verifikasi alur email ujung ke ujung sebelum mengandalkan formulir untuk lamaran atau prospek jasa.

### P1 — Cabut sesi saat akun dinonaktifkan

`app/Http/Controllers/Auth/AuthController.php:42` memeriksa `is_active` saat login. Namun, `app/Http/Controllers/Admin/UserController.php:58-81` hanya mengubah nilai di database, sedangkan `app/Http/Middleware/EnsurePasswordVersionIsCurrent.php:15-36` tidak memeriksa status aktif pada permintaan berikutnya. Rute admin menggunakan middleware tersebut di `routes/web.php:60`.

Akun yang sudah masuk sebelumnya tetap bisa mengakses bagian CMS yang diizinkan sampai sesinya berakhir walaupun sudah dinonaktifkan. Pemeriksaan `is_active` dan invalidasi sesi pada permintaan admin berikutnya telah ditambahkan setelah evaluasi ini; perilaku tersebut masih perlu diverifikasi di runtime.

### P1 — Selaraskan versi Inertia server dan client

`composer.lock` memasang adapter Laravel Inertia 3.7.0, sedangkan `package.json` menetapkan `@inertiajs/react` pada major 2.0.3. Panduan resmi upgrade Inertia v3 meminta adapter React v3 dan mencatat perubahan protokol. Ini merupakan ketidaksesuaian versi yang perlu dibereskan dan diuji untuk navigasi, formulir, flash message, history, serta kunjungan penuh. [Panduan upgrade resmi Inertia v3](https://github.com/inertiajs/inertia-django/blob/main/docs/guide/upgrading-to-v3.md)

Build yang berhasil tidak membuktikan kecocokan perilaku di browser. Project rules melarang perubahan dependensi tanpa persetujuan; audit ini tidak mengubah `package.json` atau lockfile.

### P1 — Tinjau temuan dependensi `cross-spawn`

`package-lock.json` memuat `cross-spawn` 7.0.6. Pemeriksaan npm sebelumnya pada workspace ini menandai versi tersebut, dan [advisori GitHub GHSA-ghv9-86vm-4v8m](https://github.com/advisories/GHSA-ghv9-86vm-4v8m) menyebut rentang `>=7.0.0, <7.1.0` terdampak pada Windows ketika argumen yang tidak tepercaya diteruskan ke batch file melalui `cmd.exe`; versi perbaikannya 7.1.0.

Ini bukan bukti bahwa situs web yang sudah ter-deploy memiliki jalur remote code execution. Risiko yang terlihat dari sumber adalah rantai dependensi alat pengembangan/build di Windows, dengan syarat pemanggilan batch file dan input yang terpengaruh. Perbarui versi transitif dan lockfile setelah persetujuan, lalu jalankan audit dependensi dalam pipeline yang aman.

### P1 — Lengkapi bukti untuk studi kasus dan klaim hasil

Pada data awal `database/seeders/PortfolioContentSeeder.php`, 5 dari 6 proyek belum memiliki tautan demo dan 5 dari 6 belum memiliki repositori spesifik; satu tautan repositori mengarah ke profil GitHub umum. Daftar 27 repositori publik sekarang tersedia sebagai direktori terpisah, tetapi belum dipasangkan otomatis ke proyek studi kasus. Halaman studi kasus sudah dapat menampilkan tautan tersebut (`resources/js/pages/Public/Projects/Show.tsx:85-101`), tetapi recruiter tetap perlu bukti untuk menilai hasil pekerjaan.

Data seeder juga memuat angka seperti efisiensi 90%, kepuasan 4,9/5, lebih dari 500 pengunjung, kenaikan minat 45%, serta kepuasan workshop 94%. Audit ini tidak membuktikan angka-angka itu salah. Tautkan masing-masing ke publikasi, hasil acara, atau sumber pengukuran yang bisa diverifikasi. Jika bukti atau konteks pengukurannya tidak tersedia, hilangkan angkanya atau gunakan deskripsi yang lebih terbatas. Jangan biarkan angka spesifik berdiri tanpa sumber.

Pilih dua atau tiga proyek utama, lalu jelaskan masalah, kontribusi pribadi, keputusan teknis, hasil, dan batasan proyek. Jika kode tidak bisa dibuka karena hak klien atau kampus, gunakan tangkapan layar/video yang aman dan jelaskan alasannya.

### P1 — Samakan dokumentasi keamanan dengan implementasi

Saat audit, `docs/security/threat-model.md` dan `docs/security/security-controls.md` menggambarkan beberapa kontrol yang tidak tampak pada implementasi. Dokumen telah direvisi agar menjelaskan bahwa challenge hanya menerima recovery code, secret dan kode pemulihan belum memiliki encrypted cast/hashing khusus pada model, serta unggahan Media Library berada di disk publik. Implementasi 2FA dan proteksi penyimpanan masih perlu ditinjau terpisah.

Jika dua faktor akan digunakan, lengkapi alur pendaftaran dan verifikasi TOTP, lindungi secret di penyimpanan, hash kode pemulihan satu kali, dan uji pemulihan akses. Jangan menyebut proteksi TOTP aktif sebelum pekerjaan tersebut selesai.

### P2 — Buat CTA dan kontak sesuai tindakan sebenarnya

Headline “Full Stack Developer & UI/UX Enthusiast” dan deskripsi dengan banyak bidang (`resources/js/lib/i18n/dictionaries/public.ts:19-32`) dapat membuat recruiter sulit menangkap posisi utama. Mulai dengan satu target, misalnya pengembangan aplikasi web Laravel/React, lalu tampilkan UI/UX, riset, dan dukungan IT sebagai keunggulan tambahan. Cantumkan status kuliah atau ketersediaan hanya jika informasinya masih akurat.

Tombol “Jadwalkan Diskusi” di `resources/js/pages/Public/Home.tsx:365` membuka `/contact`, bukan kalender. Label bawaan sudah diubah menjadi “Hubungi Saya” / “Contact Me”, sesuai tujuan tautannya. Email halaman kontak kini memakai tautan `mailto:`. Label yang sudah disimpan melalui CMS tetap dapat menimpa nilai bawaan dan perlu diperiksa di situs aktif.

### P2 — Hapus kesan perlindungan file yang tidak bisa dijamin browser

Pada saat evaluasi, `resources/js/hooks/useContentProtection.ts` memblokir menu konteks, salin/potong, drag gambar, dan beberapa shortcut browser di halaman publik. Setelah evaluasi, pencegahan menu konteks dan drag dibatasi pada elemen media, dan teks halaman kembali bisa dipilih/disalin. Ini hanya penghalang ringan: browser tetap menerima file untuk menampilkannya, sehingga pengunjung masih dapat mengambilnya lewat sumber jaringan, developer tools, tangkapan layar, atau perangkat lain.

Jangan menjanjikan bahwa gambar publik tidak bisa dicuri. Perlakukan file di URL publik sebagai materi publik. Untuk mengurangi penggunaan ulang, pertimbangkan watermark atau pratinjau resolusi lebih rendah; simpan dokumen yang benar-benar privat di storage privat. Biarkan teks portofolio dapat dipilih dan disalin, dan batasi pencegahan interaksi hanya pada kontrol viewer bila memang diperlukan.

### P2 — Beri pemberitahuan privasi dan batasi retensi log

`app/Services/AuditLogger.php:29-42` menyimpan IP address dan user agent. Saat audit, event kontak juga menulis nama, email, dan subjek; setelah tindak lanjut, event itu hanya menyimpan panjang pesan selain metadata request. Di sisi lain, teks publik bahasa Inggris dikirim ke layanan terjemahan pihak ketiga melalui `app/Services/ContentTranslationService.php:254-258,317-331`. Pengunjung perlu diberi tahu tentang data yang dicatat dan admin perlu menetapkan akses serta masa retensi log. Tidak ditemukan rute kebijakan privasi pada `routes/web.php`.

Terjemahan eksternal dijalankan saat permintaan halaman, dengan timeout dan fallback ke provider lain. Ini dapat memperlambat halaman bahasa Inggris ketika provider lambat. Pertimbangkan terjemahan yang dikurasi untuk headline, proyek, dan klaim penting, lalu cache atau siapkan sisanya di luar jalur render. Kebijakan retensi provider tidak diverifikasi dalam audit ini.

### P2 — Validasi beberapa batas deployment dan PWA

- Saat evaluasi, `public/sw.js` hanya mengecualikan `/admin` dan `/login`, sedangkan `/reset-password/{token}` mengirim token ke halaman Inertia. Setelah evaluasi, jalur admin, login, logout, pemulihan/reset kata sandi, dan challenge dua faktor dikecualikan; nama cache juga dinaikkan agar versi service worker lama diganti. Dampak pada Cache Storage lama dan perilaku browser masih harus diverifikasi pada runtime.
- Media Library memang menyimpan PDF dan dokumen pada disk publik (`app/Http/Requests/Admin/StoreMediaRequest.php:22-24`, `app/Http/Controllers/Admin/MediaController.php:54-61`, `config/filesystems.php:41-45,77`). Antarmuka admin sudah memperingatkan bahwa URL unggahan bersifat publik (`resources/js/lib/i18n/dictionaries/admin.ts:407-408`). Ini bukan kebocoran yang terbukti selama operator mengikuti peringatan; jangan unggah dokumen rahasia ke sana.
- `config/session.php:172` membuat cookie Secure bergantung pada `SESSION_SECURE_COOKIE`; HSTS di `SecurityHeaders` hanya disetel saat Laravel menganggap request HTTPS. Pastikan produksi mengaktifkan HTTPS dan cookie Secure, serta proxy/TLS meneruskan status HTTPS dengan benar.
- `public/robots.txt:16` menunjuk ke `https://ayondev.com/sitemap.xml`. Pastikan hostname ini sama dengan domain produksi.
- Panduan instalasi tetap menampilkan konfigurasi lokal `APP_DEBUG=true` dan `APP_URL=http://localhost:8000`. Checklist produksi kini ditambahkan dengan `APP_DEBUG=false`, domain HTTPS, cookie Secure, storage, mailer aktif, dan pemeriksaan setelah deployment.

## Kecepatan, responsif, dan aksesibilitas

Thumbnail foto jauh lebih ringan daripada koleksi original. Meski begitu, berkas build lokal menunjukkan chunk `app` sekitar 550 KB, `quality` sekitar 1,05 MB, dan PDF worker sekitar 1,27 MB sebelum kompresi HTTP. Chunk besar dapat dipakai secara terpisah atau saat fitur tertentu dibuka, jadi angka ini bukan ukuran unduhan pertama beranda. Ukur transfer awal dan halaman viewer secara terpisah sebelum menyebut situs sangat ringan.

Source menunjukkan breakpoint responsif, area kontrol yang memadai, skip link, dan penanganan reduced motion. Audit ini tidak menjalankan halaman di ukuran ponsel/tablet, Lighthouse, atau screen reader. Lakukan pengujian nyata di Android Chrome, iOS Safari, desktop, navigasi keyboard, dan koneksi lambat. Ukur Core Web Vitals serta pastikan PDF, OCR, dan 3D hanya dimuat saat dibutuhkan.

Ada token warna di `resources/css/app.css`, tetapi beberapa halaman masih menulis nilai warna langsung, termasuk `resources/js/pages/Public/Contact.tsx` dan `resources/js/pages/Public/About.tsx`. Pindahkan warna berulang ke token agar kontras, tema, dan revisi desain lebih konsisten.

## Urutan perbaikan yang disarankan

1. Verifikasi pengiriman formulir kontak pada transport email produksi.
2. Uji bahwa sesi CMS berakhir pada request admin setelah akun dinonaktifkan.
3. Selaraskan Inertia v3 di sisi server dan client; bereskan advisori dependensi setelah persetujuan.
4. Pilih tiga studi kasus terbaik, tambahkan bukti yang bisa dibuka, dan sumberkan atau batasi klaim angka.
5. Pertajam headline dan isi CTA tersimpan di CMS bila masih memakai label lama; tautan email dan teks CTA bawaan sudah diperbaiki.
6. Tambahkan pemberitahuan privasi dan aturan retensi; dokumen keamanan teknis sudah dikoreksi agar sesuai source.
7. Validasi pengaturan produksi, service worker, aksesibilitas, dan performa pada browser serta perangkat nyata.

## Batas audit

Ini adalah review source-level, bukan penetration test dan bukan verifikasi situs produksi. Kode aplikasi, suite tes, browser, Lighthouse, database aktif, email produksi, konfigurasi proxy, dan provider terjemahan tidak dijalankan atau diperiksa. Karena itu, dampak deployment untuk cache password-reset, TLS/HSTS, hostname SEO, pengiriman email, retensi data pihak ketiga, serta ukuran transfer jaringan masih perlu divalidasi di lingkungan terisolasi. Temuan formulir kontak dan sesi akun nonaktif dapat dipastikan dari alur source yang ada; temuan lain telah diberi batas kepastian masing-masing.

## Tindak lanjut setelah evaluasi (2 Desember 2026)

Perubahan source yang sudah dibuat:

- Formulir kontak meneruskan pesan ke email kontak yang dikonfigurasi, memakai email pengunjung sebagai alamat balasan, dan menampilkan kesalahan bila alamat tujuan tidak valid, pengiriman gagal, atau konfigurasi transport mempunyai jalur `log`/`array`. Keberhasilan pengiriman aktual tetap bergantung pada konfigurasi email dan belum diuji pada server.
- Middleware admin mengakhiri sesi ketika akun yang sedang dipakai sudah dinonaktifkan.
- Tautan email kini dapat diklik, dan CTA bawaan menjelaskan bahwa pengguna akan diarahkan ke halaman kontak.
- Pemilihan teks tetap aktif; pencegahan menu konteks dan drag hanya berlaku pada media.
- Service worker melewati rute autentikasi/reset dan memakai versi cache baru.
- Integrasi GitHub kini menarik repositori publik milik akun, memperbarui cache metadata, dan menampilkan daftar di halaman Proyek. Sinkronisasi lokal berhasil memuat 27 repositori; request lokal ke `/projects` mengembalikan 200 dan memuat data repo.

Belum ditindaklanjuti karena membutuhkan bukti, keputusan produk, atau persetujuan dependensi: menyelaraskan Inertia React v3, memperbarui `cross-spawn`, menyumberkan angka dan tautan studi kasus, menyusun pemberitahuan privasi serta retensi log, dan menguji konfigurasi produksi, PWA, aksesibilitas, serta performa di perangkat nyata. Nilai CTA yang sudah tersimpan di CMS mungkin masih menggantikan teks bawaan.

Tes, build frontend, browser, dan layanan email produksi tidak dijalankan. Sinkronisasi GitHub dan penyimpanan ke database lokal telah dijalankan; respons lokal `/projects` memuat nama repositori. Deployment produksi tetap perlu dikonfigurasi dan diverifikasi.
