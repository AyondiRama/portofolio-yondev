import type { LocaleDictionaryModule } from '../types';

/**
 * Admin system-area screens: site settings, external integrations, audit logs,
 * and the shared error page.
 */
export const adminSystem: LocaleDictionaryModule = {
    id: {
        adminSystem: {
            settings: {
                title: 'Pengaturan Sistem',
                description:
                    'Konfigurasi global situs, metadata SEO bawaan, dan kontrol akses operasional.',
                generalTitle: 'Pengaturan Umum',
                siteName: 'Nama Situs',
                contactEmail: 'Email Kontak Utama',
                headline: 'Headline Situs',
                seoTitle: 'Metadata Mesin Pencari (SEO)',
                metaTitle: 'Meta Title Bawaan',
                metaDescription: 'Meta Description Bawaan',
                metaDescriptionPlaceholder: 'Ringkasan situs untuk cuplikan mesin pencari...',
                securityTitle: 'Keamanan & Pemeliharaan',
                maintenanceLabel: 'Mode Pemeliharaan (Maintenance)',
                maintenanceHelp: 'Tandai status situs dalam pemeliharaan terjadwal.',
                registrationLabel: 'Izinkan Registrasi Publik',
                registrationHelp:
                    'Kendalikan apakah pendaftaran akun baru dibuka untuk publik.',
                save: 'Simpan Pengaturan',
                saveSystem: 'Simpan Pengaturan Sistem',
                savedTitle: 'Pengaturan Tersimpan',
                savedBody:
                    'Konfigurasi sistem dan cache pengaturan global telah diperbarui.',
                customizationSavedTitle: 'Kustomisasi Tersimpan',
                customizationSavedBody:
                    'Tata letak, konten, dan efek visual beranda telah diperbarui.',
                appearanceTitle: 'Kustomisasi Tampilan Beranda',
                appearanceDescription:
                    'Atur urutan bagian, seluruh teks halaman beranda, dan intensitas efek visual. Perubahan langsung berlaku pada halaman publik setelah disimpan.',
                motionLabel: 'Intensitas Animasi',
                motionFull: 'Penuh',
                motionSubtle: 'Halus',
                motionOff: 'Nonaktif',
                motionHelp:
                    'Mengendalikan gulir halus, animasi kemunculan, dan efek magnetik.',
                portraitLabel: 'Posisi Potret Hero',
                portraitRight: 'Kanan',
                portraitLeft: 'Kiri',
                portraitHidden: 'Sembunyikan potret',
                portraitHelp: 'Mengatur penempatan potret interaktif pada bagian hero.',
                section3dLabel: 'Efek 3D per Bagian',
                section3dHelp:
                    'Aktifkan bola teknologi, grid bergelombang, kubus melayang, dan kisi kredensial.',
                ambient3dLabel: 'Latar Partikel Ambient',
                ambient3dHelp:
                    'Lapisan partikel 3D halus di belakang bagian hero dan proyek.',
                orderTitle: 'Urutan & Visibilitas Bagian',
                orderHelp:
                    'Geser ikon pegangan untuk menyusun ulang bagian, atau matikan tombol tampil untuk menyembunyikannya.',
                showLabel: 'Tampil',
                dragAria: 'Geser untuk mengubah posisi bagian {label}',
                removePillarAria: 'Hapus pilar {index}',
                pillarTitle: 'Judul Pilar',
                pillarDescription: 'Deskripsi Pilar',
                addPillar: 'Tambah Pilar',
                resetDefault: 'Kembalikan Default',
                saveCustomization: 'Simpan Kustomisasi',
            },
            integrations: {
                title: 'Integrasi Eksternal & GitHub Sync',
                description:
                    'Sinkronisasikan metadata repositori publik dan pantau riwayat eksekusi sinkronisasi.',
                headTitle: 'Integrasi GitHub',
                syncNow: 'Sinkronisasi Sekarang',
                statusConfigured: 'Token Terkonfigurasi',
                statusLocalCache: 'Mode Cache Lokal',
                configuredHelp:
                    'Token aktif. Sinkronisasi mengambil repositori publik milik akun ini dan memperbarui statistik yang tampil di portofolio.',
                unconfiguredHelp:
                    'Token GitHub belum disetel. Data cache yang ada tetap terlihat, tetapi sinkronisasi baru belum dapat dilakukan.',
                reposLabel: 'Repositori',
                lastSyncLabel: 'Sinkronisasi Terakhir',
                neverSynced: 'Belum pernah',
                reposHeading: 'Repositori Publik ({count})',
                emptyReposTitle: 'Belum Ada Repositori Terdaftar',
                emptyReposDescription:
                    'Gunakan Sinkronisasi Sekarang untuk mengambil daftar repositori publik dari GitHub.',
                updated: 'Disinkronkan: {date}',
                starsTitle: 'Bintang',
                forksTitle: 'Forks',
                openRepoAria: 'Buka repositori {name} di GitHub',
                logsHeading: 'Riwayat Eksekusi Sinkronisasi',
                emptyLogs: 'Belum ada riwayat sinkronisasi yang dijalankan.',
                itemsSynced: '{count} item disinkronkan',
            },
            audit: {
                title: 'Jejak Audit & Histori Keamanan',
                description:
                    'Catatan persisten perubahan data sistem beserta rekaman nilai sebelum dan sesudah mutasi.',
                headTitle: 'Log Audit',
                emptyTitle: 'Belum Ada Jejak Audit',
                emptyDescription: 'Setiap perubahan data akan dicatat otomatis di sini.',
                colDetail: 'Detail',
                colTime: 'Waktu',
                colUser: 'Pengguna',
                colEvent: 'Peristiwa',
                colEntity: 'Entitas',
                colIp: 'Alamat IP',
                expandAria: 'Lihat detail audit #{id}',
                collapseAria: 'Tutup detail audit #{id}',
                systemUser: 'Sistem',
                oldValues: 'Nilai Sebelumnya',
                nullCreated: 'null (rekaman baru)',
                newValues: 'Nilai Setelah Perubahan',
                nullDeleted: 'null (rekaman dihapus)',
                userAgent: 'User Agent: {value}',
            },
            error: {
                forbiddenBadge: '403 Terlarang',
                forbiddenTitle: 'Akses Tidak Diizinkan',
                forbiddenDesc:
                    'Anda tidak memiliki izin yang memadai untuk membuka halaman atau sumber daya ini.',
                notFoundBadge: '404 Tidak Ditemukan',
                notFoundTitle: 'Halaman Tidak Ditemukan',
                notFoundDesc:
                    'Alamat URL yang Anda tuju tidak tersedia atau telah dipindahkan ke tautan lain.',
                tooManyBadge: '429 Terlalu Banyak Permintaan',
                tooManyTitle: 'Terlalu Banyak Permintaan',
                tooManyDesc:
                    'Batas permintaan sementara telah tercapai. Silakan tunggu beberapa saat sebelum mencoba kembali.',
                serverBadge: '500 Kesalahan Server',
                serverTitle: 'Terjadi Kendala di Server',
                serverDesc:
                    'Sistem mengalami kendala sementara saat memproses permintaan Anda.',
                unavailableBadge: '503 Layanan Tidak Tersedia',
                unavailableTitle: 'Layanan Dalam Pemeliharaan',
                unavailableDesc:
                    'Aplikasi sedang menjalani pemeliharaan terjadwal. Silakan kunjungi kembali sebentar lagi.',
                backHome: 'Kembali ke Beranda',
            },
        },
    },
    en: {
        adminSystem: {
            settings: {
                title: 'System Settings',
                description:
                    'Global site configuration, default SEO metadata, and operational access controls.',
                generalTitle: 'General Settings',
                siteName: 'Site Name',
                contactEmail: 'Primary Contact Email',
                headline: 'Site Headline',
                seoTitle: 'Search Engine Metadata (SEO)',
                metaTitle: 'Default Meta Title',
                metaDescription: 'Default Meta Description',
                metaDescriptionPlaceholder:
                    'A summary of the site for search engine snippets...',
                securityTitle: 'Security & Maintenance',
                maintenanceLabel: 'Maintenance Mode',
                maintenanceHelp: 'Mark the site as undergoing scheduled maintenance.',
                registrationLabel: 'Allow Public Registration',
                registrationHelp:
                    'Control whether new account registration is open to the public.',
                save: 'Save Settings',
                saveSystem: 'Save System Settings',
                savedTitle: 'Settings Saved',
                savedBody:
                    'System configuration and the global settings cache have been updated.',
                customizationSavedTitle: 'Customization Saved',
                customizationSavedBody:
                    'The home page layout, content, and visual effects have been updated.',
                appearanceTitle: 'Home Page Appearance Customization',
                appearanceDescription:
                    'Arrange section order, all home page text, and visual effect intensity. Changes take effect on the public page once saved.',
                motionLabel: 'Animation Intensity',
                motionFull: 'Full',
                motionSubtle: 'Subtle',
                motionOff: 'Off',
                motionHelp: 'Controls smooth scrolling, reveal animations, and magnetic effects.',
                portraitLabel: 'Hero Portrait Position',
                portraitRight: 'Right',
                portraitLeft: 'Left',
                portraitHidden: 'Hide portrait',
                portraitHelp:
                    'Sets the placement of the interactive portrait in the hero section.',
                section3dLabel: 'Per-Section 3D Effects',
                section3dHelp:
                    'Enable the technology sphere, wave grid, floating cubes, and credentials lattice.',
                ambient3dLabel: 'Ambient Particle Background',
                ambient3dHelp:
                    'A subtle 3D particle layer behind the hero and projects sections.',
                orderTitle: 'Section Order & Visibility',
                orderHelp:
                    'Drag the handle to reorder sections, or turn off the show toggle to hide them.',
                showLabel: 'Show',
                dragAria: 'Drag to change the position of the {label} section',
                removePillarAria: 'Remove pillar {index}',
                pillarTitle: 'Pillar Title',
                pillarDescription: 'Pillar Description',
                addPillar: 'Add Pillar',
                resetDefault: 'Restore Defaults',
                saveCustomization: 'Save Customization',
            },
            integrations: {
                title: 'External Integrations & GitHub Sync',
                description:
                    'Sync public repository metadata and monitor synchronization run history.',
                headTitle: 'GitHub Integration',
                syncNow: 'Sync Now',
                statusConfigured: 'Token Configured',
                statusLocalCache: 'Local Cache Mode',
                configuredHelp:
                    'A token is active. Sync imports this account’s public repositories and refreshes the statistics shown on the portfolio.',
                unconfiguredHelp:
                    'No GitHub token is set. Existing cached data remains visible, but a new sync cannot run.',
                reposLabel: 'Repositories',
                lastSyncLabel: 'Last Sync',
                neverSynced: 'Never',
                reposHeading: 'Public Repositories ({count})',
                emptyReposTitle: 'No Repositories Registered Yet',
                emptyReposDescription:
                    'Use Sync Now to retrieve this account’s public repository list from GitHub.',
                updated: 'Synced: {date}',
                starsTitle: 'Stars',
                forksTitle: 'Forks',
                openRepoAria: 'Open repository {name} on GitHub',
                logsHeading: 'Sync Run History',
                emptyLogs: 'No synchronization runs have been executed yet.',
                itemsSynced: '{count} items synced',
            },
            audit: {
                title: 'Audit Trail & Security History',
                description:
                    'Persistent record of system data changes with the captured values before and after each mutation.',
                headTitle: 'Audit Logs',
                emptyTitle: 'No Audit Trail Yet',
                emptyDescription: 'Every data change will be recorded here automatically.',
                colDetail: 'Detail',
                colTime: 'Time',
                colUser: 'User',
                colEvent: 'Event',
                colEntity: 'Entity',
                colIp: 'IP Address',
                expandAria: 'View audit detail #{id}',
                collapseAria: 'Close audit detail #{id}',
                systemUser: 'System',
                oldValues: 'Previous Values',
                nullCreated: 'null (new record)',
                newValues: 'Values After Change',
                nullDeleted: 'null (record deleted)',
                userAgent: 'User Agent: {value}',
            },
            error: {
                forbiddenBadge: '403 Forbidden',
                forbiddenTitle: 'Access Not Permitted',
                forbiddenDesc:
                    'You do not have sufficient permission to open this page or resource.',
                notFoundBadge: '404 Not Found',
                notFoundTitle: 'Page Not Found',
                notFoundDesc:
                    'The URL you are looking for is unavailable or has been moved to another link.',
                tooManyBadge: '429 Too Many Requests',
                tooManyTitle: 'Too Many Requests',
                tooManyDesc:
                    'The temporary request limit has been reached. Please wait a moment before trying again.',
                serverBadge: '500 Server Error',
                serverTitle: 'A Server Problem Occurred',
                serverDesc:
                    'The system encountered a temporary problem while processing your request.',
                unavailableBadge: '503 Service Unavailable',
                unavailableTitle: 'Service Under Maintenance',
                unavailableDesc:
                    'The application is undergoing scheduled maintenance. Please check back again shortly.',
                backHome: 'Back to Home',
            },
        },
    },
};
