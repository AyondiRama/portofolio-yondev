# MODEL ANCAMAN KEAMANAN (SECURITY THREAT MODEL)
## AYONDEV PORTOFOLIO & MODULAR CMS

**Dokumen Referensi:** SEC-AYONDEV-001 / THREAT  
**Metodologi:** STRIDE & OWASP Top 10  
**Bahasa:** Bahasa Indonesia  

> Dokumen ini adalah ringkasan ancaman berdasarkan source yang diperiksa, bukan sertifikasi keamanan. Kontrol yang belum diverifikasi di lingkungan produksi harus diperlakukan sebagai pekerjaan terbuka.

---

## 1. ANALISIS ANCAMAN STRIDE

Model ancaman STRIDE (*Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, Elevation of Privilege*) diidentifikasi untuk mengamankan platform dari potensi serangan siber:

| Kategori STRIDE | Titik Rentan (Vulnerability Point) | Skenario Ancaman | Dampak | Kontrol Mitigasi yang Diterapkan |
|:---|:---|:---|:---|:---|
| **Spoofing (Pemalsuan Identitas)** | Endpoint Login & sesi CMS | Penyerang menebak kata sandi atau mencuri token sesi. | Pengambilalihan akun administratif. | Route login memiliki throttle dan ID sesi diregenerasi saat autentikasi. Challenge lanjutan hanya menerima kode pemulihan; verifikasi TOTP belum tersedia. |
| **Tampering (Manipulasi Data)** | Unggahan Media & formulir CMS | Penyerang mengunggah format yang tidak diizinkan atau memalsukan data konten. | Perubahan portofolio atau penyajian berkas berbahaya. | Media Library membatasi format dan ukuran, memberi nama UUID, serta memakai Form Request. Unggahan disimpan pada disk publik; konfigurasi server dan pemeriksaan berkas tetap perlu ditinjau. |
| **Repudiation (Penyangkalan Aksi)** | Aksi mutasi data (penghapusan proyek, perubahan peran pengguna) | Pengguna menyangkal telah menghapus konten atau memanipulasi izin sistem. | Ketidakjelasan jejak kepatuhan dan audit internal. | Penerapan tabel `audit_logs` persisten (`ON DELETE SET NULL`), mencatat user ID, waktu, IP, user-agent, serta nilai `old_values` & `new_values`. |
| **Information Disclosure (Kebocoran Data)** | Rute publik, respons Inertia, dan URL media | Pengunjung menerima data yang tidak seharusnya publik atau membuka URL media yang dibagikan. | Paparan data profil atau dokumen. | Query proyek publik membatasi status dan visibility; atribut sensitif tertentu disembunyikan dari serialisasi model. Media Library memakai URL publik, sehingga dokumen rahasia tidak boleh diunggah di sana. |
| **Denial of Service (DoS)** | Kontak, login, verifikasi, unduhan arsip | Request berulang membebani aplikasi atau layanan eksternal. | Gangguan ketersediaan atau kuota layanan. | Route login, kontak, verifikasi, dan arsip memiliki throttle. Captcha/Turnstile bukan kontrol yang terpasang dalam source yang ditinjau. |
| **Elevation of Privilege (Eskalasi Hak Akses)** | Pengubahan peran dan izin pengguna | Pengguna mencoba mengirim payload untuk memperoleh izin lebih tinggi. | Pengambilalihan CMS. | Rute CMS memakai autentikasi dan permission middleware; Form Request tertentu memeriksa izin; aturan bisnis melindungi admin aktif terakhir. Tinjau setiap route baru agar masuk grup dan permission yang tepat. |

---

## 2. KEPATUHAN TERHADAP OWASP TOP 10

1. **A01:2021 - Broken Access Control:** Grup CMS memakai middleware autentikasi, pemeriksaan versi kata sandi, dan permission per area. Jangan menganggap semua route publik atau admin memiliki policy model tanpa audit route.
2. **A02:2021 - Cryptographic Failures:** Model `User` memakai cast `hashed` untuk password. HTTPS dan HSTS bergantung pada konfigurasi TLS/proxy produksi. Secret dan recovery code 2FA belum memakai encrypted cast atau hashing khusus pada model.
3. **A03:2021 - Injection:** Form Request memvalidasi input dan pola aplikasi menggunakan Eloquent. Tinjau query raw baru secara khusus; dokumen ini tidak menyatakan semua query bebas risiko.
4. **A04:2021 - Insecure Design:** Akses CMS dibatasi melalui permission matrix dan aturan akun admin aktif terakhir. Hak akses database dan cakupan permission tetap harus ditinjau pada deployment.
5. **A05:2021 - Security Misconfiguration:** Middleware menambahkan header defensif. Debug, cookie Secure, trusted proxy, dan HSTS perlu diperiksa pada konfigurasi deployment.
6. **A06:2021 - Vulnerable and Outdated Components:** Jadwalkan pemeriksaan advisori dan lockfile pada pipeline; status pemeriksaan harus dicatat per deployment.
7. **A07:2021 - Identification and Authentication Failures:** Login memiliki throttle dan sesi diregenerasi saat autentikasi. Secure cookie bergantung konfigurasi; challenge lanjutan saat ini memakai kode pemulihan, bukan TOTP.
8. **A08:2021 - Software and Data Integrity Failures:** Build aset menggunakan Vite. Integritas dan otorisasi berkas privat perlu kontrol storage privat yang dikonfigurasi khusus.
9. **A09:2021 - Security Logging and Monitoring Failures:** Pencatatan log autentikasi gagal, kejadian keamanan kritis, dan log audit mutasi data.
10. **A10:2021 - Server-Side Request Forgery (SSRF):** Tinjau setiap fitur yang mengambil URL dari input. Tidak ada klaim bahwa semua URL eksternal atau integrasi telah diaudit untuk SSRF.
