# ANALISIS NORMALISASI BASIS DATA (DATABASE NORMALIZATION ANALYSIS)
## AYONDEV PORTOFOLIO & MODULAR CMS

**Dokumen Referensi:** DB-AYONDEV-001 / NRM  
**Target Desain:** Third Normal Form (3NF) & Controlled Denormalization  
**Bahasa:** Bahasa Indonesia  

---

## 1. METODOLOGI & TUJUAN NORMALISASI

Perancangan skema basis data **Ayondev Portofolio** bertujuan untuk:
1. Mengeliminasi redundansi data yang tidak perlu.
2. Menghilangkan potensi anomali penyisipan (*Insert Anomaly*), anomali pembaruan (*Update Anomaly*), dan anomali penghapusan (*Delete Anomaly*).
3. Menjamin integritas referensial dan konsistensi data.
4. Mempertahankan performa kueri tinggi untuk aplikasi portofolio publik.

---

## 2. EVALUASI TINGKAT NORMALISASI (1NF HINGGA 3NF)

### 2.1 First Normal Form (1NF)
**Persyaratan 1NF:**
- Setiap tabel memiliki Primary Key unik.
- Setiap kolom bernilai atomis (tidak ada *repeating groups*, array multi-nilai yang tidak terstruktur, atau nilai gabungan dalam satu kolom skalar).

**Penerapan pada Sistem:**
- Relasi teknologi pada proyek tidak disimpan sebagai string gabungan seperti `"PHP, React, Docker"` pada tabel `projects`. Melainkan diekstrak ke dalam entitas master `technologies` dan dihubungkan secara atomis melalui tabel pivot `project_technologies`.
- Relasi tag pada artikel diekstrak ke dalam tabel master `tags` dan dihubungkan via tabel pivot `article_tags`.
- Seluruh tabel memiliki primary key bertipe integer tunggal `id` berurutan (*IDENTITY*) atau *composite primary key* pada tabel pivot.
- **Kesimpulan: Skema telah memenuhi 1NF.**

---

### 2.2 Second Normal Form (2NF)
**Persyaratan 2NF:**
- Memenuhi seluruh persyaratan 1NF.
- Tidak memiliki ketergantungan fungsional parsial (*partial functional dependency*): setiap atribut non-kunci harus bergantung sepenuhnya pada seluruh bagian Primary Key (terutama pada tabel dengan *composite primary key*).

**Penerapan pada Sistem:**
- Pada tabel pivot `project_technologies`, Primary Key adalah gabungan `(project_id, technology_id)`. Kolom pelengkap hanya `created_at`, yang secara valid bergantung pada saat asosiasi tersebut dibuat. Nama atau ikon teknologi tidak disimpan di pivot, melainkan di `technologies`.
- Pada tabel pivot `article_tags`, Primary Key adalah `(article_id, tag_id)`, tanpa atribut non-kunci yang parsial.
- Seluruh tabel entitas lainnya memiliki single-column PK (`id`), sehingga secara definisi terbebas dari ketergantungan parsial.
- **Kesimpulan: Skema telah memenuhi 2NF.**

---

### 2.3 Third Normal Form (3NF)
**Persyaratan 3NF:**
- Memenuhi seluruh persyaratan 2NF.
- Tidak memiliki ketergantungan transitif (*transitive functional dependency*): atribut non-kunci tidak boleh bergantung pada atribut non-kunci lainnya (A -> B, B -> C).

**Penerapan pada Sistem:**
- Informasi kategori keahlian tidak disimpan di dalam tabel `skills`, melainkan dipisahkan ke dalam entitas `skill_categories`. Tabel `skills` hanya menyimpan referensi `category_id`.
- Informasi kategori proyek dipisahkan ke dalam `categories`, bukan menyimpan nama kategori langsung di tabel `projects`.
- Data verifikasi sertifikat (`certificate_verifications`) hanya menyimpan `certificate_id` dan log peramban/IP, tanpa menduplikasi nama sertifikat atau nama pemilik.
- **Kesimpulan: Skema secara teoretis dan praktis telah berada pada 3NF.**

---

## 3. DENORMALISASI TERKENDALI & JUSTIFIKASINYA (CONTROLLED DENORMALIZATION)

Dalam rekayasa perangkat lunak modern berorientasi performa tinggi, denormalisasi terkendali diizinkan jika memberikan keuntungan performa kueri yang signifikan tanpa merusak integritas data.

Berikut adalah kasus denormalisasi terkendali yang diterapkan secara terukur:

### 3.1 Kolom `view_count` pada Tabel `articles`
- **Alasan:** Menghindari eksekusi kueri agregasi berat `SELECT COUNT(*) FROM article_views` setiap kali artikel publik dibuka oleh pengunjung.
- **Pengendalian:** Nilai dinaikkan secara inkremental melalui background task atau throttling sesi (hanya bertambah 1 per sesi pembaca unik).

### 3.2 Kolom `reading_time_minutes` pada Tabel `articles`
- **Alasan:** Menghitung waktu baca saat artikel dimutasi (Create/Update) berdasarkan jumlah kata konten (asumsi 200 kata/menit), bukan menghitung ulang secara runtime saat halaman publik dirender.
- **Pengendalian:** Dihitung dan diperbarui secara otomatis pada *Eloquent Model Observers* atau Service layer sebelum persistensi ke basis data.

### 3.3 Kolom `old_values` & `new_values` (JSONB) pada Tabel `audit_logs`
- **Alasan:** Menyimpan *snapshot* mutasi data dalam format JSONB PostgreSQL terstruktur daripada membuat puluhan tabel audit per entitas.
- **Pengendalian:** Bersifat *append-only* (hanya dibaca dan tidak pernah dimutasi ulang), sehingga tidak menimbulkan anomali pembaruan.
