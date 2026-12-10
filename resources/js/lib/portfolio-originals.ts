export type PortfolioOriginalDirectory = 'certificates' | 'photos';
export type PortfolioOriginalFormat = 'pdf' | 'jpg' | 'png';
export type PortfolioCertificateCategory =
    | 'community-project'
    | 'internship'
    | 'job-simulation'
    | 'competition'
    | 'organization'
    | 'training'
    | 'event';
export type PortfolioPhotoCollection =
    | 'speaker-workshop'
    | 'awards'
    | 'aras-itc'
    | 'bem-goes-to-desa'
    | 'field-documentation'
    | 'grandpix'
    | 'research'
    | 'mentoring';

export interface PortfolioOriginalAsset {
    filename: string;
    directory: PortfolioOriginalDirectory;
    format: PortfolioOriginalFormat;
    kind: 'certificate' | 'photo';
    category?: PortfolioCertificateCategory;
    collection?: PortfolioPhotoCollection;
    sortDate?: string;
    title: {
        id: string;
        en: string;
    };
    description: {
        id: string;
        en: string;
    };
    issuer?: string;
    alt?: {
        id: string;
        en: string;
    };
    width?: number;
    height?: number;
}

export const portfolioOriginals: PortfolioOriginalAsset[] = [
    {
        directory: 'certificates',
        filename: 'CERTIFICATE COURSE ARAS ITC CLUB (BASIC PROGRAMMING C++ AND BASIC ANDROID).jpg',
        format: 'jpg',
        kind: 'certificate',
        category: 'training',
        sortDate: '2020-06-16',
        title: {
            id: 'Basic Programming C++ & Basic Android',
            en: 'Basic Programming C++ & Basic Android',
        },
        description: {
            id: 'Sertifikat pelatihan ARAS ITC Club. Dokumen mencantumkan tanggal 16 Juni 2020.',
            en: 'ARAS ITC Club training certificate dated June 16, 2020.',
        },
        issuer: 'ARAS ITC Club',
        width: 1600,
        height: 1113,
    },
    {
        directory: 'certificates',
        filename: 'CERTIFICATE COURSE ARAS ITC CLUB (BASIC WEB DESIGN AND ANDROID APPINVENTOR).jpg',
        format: 'jpg',
        kind: 'certificate',
        category: 'training',
        sortDate: '2020-07-14',
        title: {
            id: 'Basic Web Design & Android App Inventor',
            en: 'Basic Web Design & Android App Inventor',
        },
        description: {
            id: 'Sertifikat pelatihan ARAS ITC Club. Dokumen mencantumkan tanggal 14 Juli 2020.',
            en: 'ARAS ITC Club training certificate dated July 14, 2020.',
        },
        issuer: 'ARAS ITC Club',
        width: 1280,
        height: 907,
    },
    {
        directory: 'certificates',
        filename: 'Serifikat PLAYBOX Season 2 Muhammad Ayondi Ramadhan_page-0001.jpg',
        format: 'jpg',
        kind: 'certificate',
        category: 'competition',
        sortDate: '2021-12-17',
        title: {
            id: 'Top 10 HackSprint PLAYBOX Season II',
            en: 'Top 10, HackSprint PLAYBOX Season II',
        },
        description: {
            id: 'Dokumen menyebut Top 10 kategori SMA/SMK. Periode acara tercantum 17 Desember 2021 sampai 14 Januari 2022.',
            en: 'The certificate lists a Top 10 result in the high school category. The event period shown is December 17, 2021 to January 14, 2022.',
        },
        issuer: 'PLAYBOX Season 2',
        width: 7944,
        height: 5611,
    },
    {
        directory: 'certificates',
        filename: 'CERTIFICATE COURSE ARAS ITC CLUB (PROGRAMMING INTERMEDIATE).pdf',
        format: 'pdf',
        kind: 'certificate',
        category: 'training',
        sortDate: '2022-12-28',
        title: {
            id: 'Programming',
            en: 'Programming',
        },
        description: {
            id: 'Sertifikat ARAS ITC Club menyebut pelatihan Programming dan tanggal 28 Desember 2022. Nama berkas menyebut Programming Intermediate.',
            en: 'The ARAS ITC Club certificate names the training as Programming and is dated December 28, 2022. The filename says Programming Intermediate.',
        },
        issuer: 'ARAS ITC Club',
    },
    {
        directory: 'certificates',
        filename: 'Sertifikat RAD Fiery Box 1_003.png',
        format: 'png',
        kind: 'certificate',
        category: 'competition',
        sortDate: '2023-06-10',
        title: {
            id: 'Peserta Fiery Box #1: Basic Structure of Business Idea',
            en: 'Fiery Box #1 Participant: Basic Structure of Business Idea',
        },
        description: {
            id: 'Sertifikat peserta Playbox Season 4 Fiery Box #1. Dokumen mencantumkan tema Basic Structure of Business Idea dan tanggal 10 Juni 2023.',
            en: 'A participant certificate for Playbox Season 4 Fiery Box #1. It lists the theme Basic Structure of Business Idea and the date June 10, 2023.',
        },
        issuer: 'PLAYBOX Season 4',
        width: 842,
        height: 595,
    },
    {
        directory: 'certificates',
        filename: 'SERTIFIKAT MAGANG PT.WOWRACK INDONESIA.pdf',
        format: 'pdf',
        kind: 'certificate',
        category: 'internship',
        sortDate: '2023-07-03',
        title: {
            id: 'Program Magang IT Support',
            en: 'IT Support Internship Program',
        },
        description: {
            id: 'Sertifikat penyelesaian program magang selama lima bulan di Wowrack Indonesia, dari 3 Juli sampai 30 November 2023. CV mencatat peran sebagai IT Support Intern.',
            en: 'Certificate of completion for a five-month internship at Wowrack Indonesia, from July 3 to November 30, 2023. The CV lists the role as IT Support Intern.',
        },
        issuer: 'Wowrack Indonesia',
    },
    {
        directory: 'certificates',
        filename: 'CERTIFICATE COURSE ARAS ITC CLUB (ROBOTIC AND IOT).pdf',
        format: 'pdf',
        kind: 'certificate',
        category: 'training',
        sortDate: '2024-02-04',
        title: {
            id: 'Basic Robotic',
            en: 'Basic Robotic',
        },
        description: {
            id: 'Dokumen ARAS ITC Club menampilkan pelatihan Basic Robotic dan tanggal 4 Februari 2024. Nama berkas juga menyebut IoT.',
            en: 'The ARAS ITC Club document shows Basic Robotic training and the date February 4, 2024. The filename also mentions IoT.',
        },
        issuer: 'ARAS ITC Club',
    },
    {
        directory: 'certificates',
        filename: 'SERTIFIKASI INSTALASI FIBEROPTIC.jpg',
        format: 'jpg',
        kind: 'certificate',
        category: 'training',
        sortDate: '2024-04-20',
        title: {
            id: 'Uji Kompetensi Teknik Instalasi Fiber Optik',
            en: 'Fiber Optic Installation Competency Assessment',
        },
        description: {
            id: 'Dokumen menyatakan predikat Kompeten dan mencantumkan tanggal 20 April 2024.',
            en: 'The certificate states the result as Competent and is dated April 20, 2024.',
        },
        issuer: 'SMK Telkom Sidoarjo and PT Global Infra Teknologi',
        width: 2619,
        height: 4002,
    },
    {
        directory: 'certificates',
        filename: 'SERTIFIKASI GRAPIC DESAIN.pdf',
        format: 'pdf',
        kind: 'certificate',
        category: 'training',
        sortDate: '2024-04-22',
        title: {
            id: 'Graphic Design',
            en: 'Graphic Design',
        },
        description: {
            id: 'Certificate of Achievement ARAS ITC Club untuk pelatihan Graphic Design, bertanggal 22 April 2024.',
            en: 'ARAS ITC Club Certificate of Achievement for Graphic Design training, dated April 22, 2024.',
        },
        issuer: 'ARAS ITC Club',
    },
    {
        directory: 'certificates',
        filename: 'SERTIFIKAT WEB DESAIN PROGRAMMING.pdf',
        format: 'pdf',
        kind: 'certificate',
        category: 'training',
        sortDate: '2024-04-22',
        title: {
            id: 'Web Design & Programming',
            en: 'Web Design & Programming',
        },
        description: {
            id: 'Certificate of Achievement ARAS ITC Club untuk pelatihan Web Design & Programming, bertanggal 22 April 2024.',
            en: 'ARAS ITC Club Certificate of Achievement for Web Design & Programming training, dated April 22, 2024.',
        },
        issuer: 'ARAS ITC Club',
    },
    {
        directory: 'certificates',
        filename: 'Muhammad Ayondi Ramadhan.jpg',
        format: 'jpg',
        kind: 'certificate',
        category: 'competition',
        sortDate: '2024-11',
        title: {
            id: 'Finalis Mobile App Design Competition',
            en: 'Mobile App Design Competition Finalist',
        },
        description: {
            id: 'Dokumen menyebut Finalis untuk kompetisi bertema Creative Solutions for Modern Problems. Nama acara mencantumkan Information System Association, Universitas Ahmad Dahlan, dan CreateIn.',
            en: 'The document identifies a finalist in the Creative Solutions for Modern Problems competition. It names the Information System Association at Universitas Ahmad Dahlan and CreateIn.',
        },
        issuer: 'Information System Association, Universitas Ahmad Dahlan',
        width: 6250,
        height: 4419,
    },
    {
        directory: 'certificates',
        filename: 'SERTIFIKAT PENGABDIAN MASYARAKAT MUHAMMAD AYONDI RAMADHAN SMA 1 KAMAL.pdf',
        format: 'pdf',
        kind: 'certificate',
        category: 'community-project',
        sortDate: '2025-06-23',
        title: {
            id: 'Pengabdian Masyarakat: Pengembangan Aplikasi Bimbingan Konseling',
            en: 'Community Service: Student Counseling App Development',
        },
        description: {
            id: 'Dokumen mencatat peran sebagai panitia pada kegiatan pengembangan aplikasi bimbingan konseling murid. Kegiatan berlangsung 23 Juni 2025; sertifikat bertanggal 15 Juli 2025.',
            en: 'The document records a committee role in a project to develop a student counseling application. The activity was held on June 23, 2025; the certificate is dated July 15, 2025.',
        },
        issuer: 'Telkom University',
    },
    {
        directory: 'certificates',
        filename: 'Sertifikat-MUHAMMAD AYONDI RAMADHAN.pdf',
        format: 'pdf',
        kind: 'certificate',
        category: 'event',
        sortDate: '2025-09-09',
        title: {
            id: 'Webinar Series #105: BPMN',
            en: 'Webinar Series #105: BPMN',
        },
        description: {
            id: 'Sertifikat peserta webinar Transformasi Digital: Memahami BPMN untuk Kolaborasi Tim IT dan Tim Bisnis. Dokumen mencantumkan tanggal 9 September 2025 dan durasi dua jam.',
            en: 'Participant certificate for the webinar Digital Transformation: Understanding BPMN for IT and Business Team Collaboration. The document lists September 9, 2025 and a two-hour session.',
        },
        issuer: 'Dunia Coding',
    },
    {
        directory: 'certificates',
        filename: 'FUNDAMENTAL LINUX.pdf',
        format: 'pdf',
        kind: 'certificate',
        category: 'training',
        sortDate: '2026-01-27',
        title: {
            id: 'Linux Fundamental',
            en: 'Linux Fundamental',
        },
        description: {
            id: 'Sertifikat kelulusan kursus Aguna Course, bertanggal 27 Januari 2026.',
            en: 'Aguna Course certificate of course completion, dated January 27, 2026.',
        },
        issuer: 'Aguna Course',
    },
    {
        directory: 'certificates',
        filename: 'MUHAMMAD AYONDI RAMDHAN_HP-LIFE_IT-BUSINEES.pdf',
        format: 'pdf',
        kind: 'certificate',
        category: 'training',
        sortDate: '2026-11-17',
        title: {
            id: 'HP LIFE: IT for Business Success',
            en: 'HP LIFE: IT for Business Success',
        },
        description: {
            id: 'Certificate of Completion untuk kursus online HP LIFE. Dokumen mencantumkan tanggal 17 November 2026.',
            en: 'HP LIFE online course Certificate of Completion. The document is dated November 17, 2026.',
        },
        issuer: 'HP LIFE',
    },
    {
        directory: 'certificates',
        filename: 'Sertifikat-Anguna-Course-Network-Ayondi.pdf',
        format: 'pdf',
        kind: 'certificate',
        category: 'training',
        sortDate: '2026-11-23',
        title: {
            id: 'Network Fundamental',
            en: 'Network Fundamental',
        },
        description: {
            id: 'Sertifikat kelulusan kursus Aguna Course, bertanggal 23 November 2026.',
            en: 'Aguna Course certificate of course completion, dated November 23, 2026.',
        },
        issuer: 'Aguna Course',
    },
    {
        directory: 'certificates',
        filename: 'Sertifikat-Anguna-Course-Virtual-Mechine-Ayondi.pdf',
        format: 'pdf',
        kind: 'certificate',
        category: 'training',
        sortDate: '2026-11-26',
        title: {
            id: 'Virtual Machine Fundamental',
            en: 'Virtual Machine Fundamental',
        },
        description: {
            id: 'Sertifikat kelulusan kursus Aguna Course. Judul dokumen memakai ejaan Virtual Machine dan tanggal 26 November 2026.',
            en: 'Aguna Course certificate of course completion. The document uses the title Virtual Machine and is dated November 26, 2026.',
        },
        issuer: 'Aguna Course',
    },
    {
        directory: 'certificates',
        filename: 'SERTIFIKAT MUHAMMAD AYONDI RAMADHAN JUARA 2 WEB DBISNIS PLAN OLEH GAMELAB INDONESIA TINGKAT NASIONAL.pdf',
        format: 'pdf',
        kind: 'certificate',
        category: 'competition',
        sortDate: '2022-10-17',
        title: {
            id: 'Juara 2 kategori Business - GameLab Competition 2022',
            en: '2nd Place, Business Category - GameLab Competition 2022',
        },
        description: {
            id: 'Sertifikat menyebut Juara 2 kategori Business pada kegiatan Be A Hero: Ide Bisnis Digital oleh PT Educa Sifomedia Indonesia. Periode kegiatan 17 Oktober–21 November 2022; sertifikat diterbitkan di Salatiga pada 23 Desember 2022.',
            en: 'The certificate lists 2nd place in the Business category for Be A Hero: Digital Business Ideas, organized by PT Educa Sifomedia Indonesia. The event ran from October 17 to November 21, 2022; the certificate was issued in Salatiga on December 23, 2022.',
        },
        issuer: 'GameLab Competition / PT Educa Sifomedia Indonesia',
    },
    {
        directory: 'certificates',
        filename: 'SERTIFIKAT MUHAMMAD AYONDI RAMADHAN JUARA 1 GAME DEVELOPER OLEH UNIVERSITAS NADATHUL ULAMA SIDOARJO TINGKAT NASIONAL.pdf',
        format: 'pdf',
        kind: 'certificate',
        category: 'competition',
        sortDate: '2022-08-06',
        title: {
            id: 'Penghargaan UNUSIDA INACOM 2022 - Karya Terbaik I',
            en: 'UNUSIDA INACOM 2022 Award - Best Work I',
        },
        description: {
            id: 'Nama file dan CV mengaitkan berkas ini dengan Juara 1 Game Developer di UNU Sidoarjo. Namun scan menampilkan nama “YONIDAY” sebagai penerima Karya Terbaik I pada UNUSIDA INACOM 2022 (6–7 Agustus 2022), bukan nama atau kategori Game Developer yang cocok. Keterangan kartu mengikuti isi scan.',
            en: 'The filename and CV associate this file with 1st place in Game Developer at UNU Sidoarjo. However, the scan names “YONIDAY” as the recipient of Best Work I at UNUSIDA INACOM 2022 (August 6–7, 2022), not a matching name or Game Developer category. The card follows the scan.',
        },
        issuer: 'UNUSIDA INACOM 2022',
    },
    {
        directory: 'certificates',
        filename: 'SERTIFIKAT  MUHAMMAD AYONDI RAMADHAN JUARA 3  WEB DESAIN PROGRAMMING OLEH UNIVERSITAS MUHAMMADIYAH TINGKAT NASIONAL.pdf',
        format: 'pdf',
        kind: 'certificate',
        category: 'competition',
        sortDate: '2023-01-03',
        title: {
            id: 'Juara 3 Web Design Programming - Expo Saintek 2023',
            en: '3rd Place, Web Design Programming - Expo Saintek 2023',
        },
        description: {
            id: 'Sertifikat menyebut Juara 3 tingkat nasional untuk Web Design Programming pada Expo Saintek 2023, Fakultas Sains dan Teknologi Universitas Muhammadiyah Sidoarjo. Dokumen bertanggal 3 Januari 2023.',
            en: 'The certificate lists 3rd place in a national Web Design Programming competition at Expo Saintek 2023, Faculty of Science and Technology, Universitas Muhammadiyah Sidoarjo. The document is dated January 3, 2023.',
        },
        issuer: 'Expo Saintek 2023, Universitas Muhammadiyah Sidoarjo',
    },
    {
        directory: 'certificates',
        filename: 'SERTIFIKAT MUHAMMAD AYONDI RAMADHAN JUARA 1  WEB DESAIN PROGRAMMING OLEH UNIVERSITAS MUHAMMADIYAH TINGKAT NASIONAL.pdf',
        format: 'pdf',
        kind: 'certificate',
        category: 'competition',
        sortDate: '2023-08-19',
        title: {
            id: 'Juara 1 Web Design - IFest 2023',
            en: '1st Place, Web Design - IFest 2023',
        },
        description: {
            id: 'Sertifikat menyebut Juara 1 Lomba Web Design pada IFest 2023 Competition oleh Program Studi Informatika Universitas Muhammadiyah Sidoarjo. Tanggal pada dokumen: 19 Agustus 2023.',
            en: 'The certificate lists 1st place in the Web Design competition at IFest 2023, organized by the Informatics Program at Universitas Muhammadiyah Sidoarjo. The document is dated August 19, 2023.',
        },
        issuer: 'IFest 2023, Universitas Muhammadiyah Sidoarjo',
    },
    {
        directory: 'certificates',
        filename: 'SERTIFIKAT MUHAMMAD AYONDI RAMADHAN JUARA 2 MOBILE UI UX DESAIN OLEH UNIVERSITAS AHMAD DAHLAN TINGKAT NASIONAL.pdf',
        format: 'pdf',
        kind: 'certificate',
        category: 'competition',
        sortDate: '2023-10-21',
        title: {
            id: 'Juara 2 UI/UX Create-In V3.0 - Kategori Siswa',
            en: '2nd Place, UI/UX Create-In V3.0 - Student Category',
        },
        description: {
            id: 'Sertifikat menyebut Juara 2 kategori siswa pada lomba UI/UX Create-In V3.0 dengan tema “Crafting Seamless Experiences for the Digital Age”. Dokumen bertanggal 21 Oktober 2023 di Yogyakarta.',
            en: 'The certificate lists 2nd place in the student category of the Create-In V3.0 UI/UX competition, themed “Crafting Seamless Experiences for the Digital Age”. The document is dated October 21, 2023, in Yogyakarta.',
        },
        issuer: 'Create-In V3.0, Universitas Ahmad Dahlan',
    },
    {
        directory: 'certificates',
        filename: 'SERTIFIKAT.png',
        format: 'png',
        kind: 'certificate',
        category: 'organization',
        sortDate: '2025-09-26',
        title: {
            id: 'Peserta BEM Goes to Desa 2025',
            en: 'BEM Goes to Desa 2025 Participant',
        },
        description: {
            id: 'Sertifikat penghargaan sebagai peserta kegiatan BEM Goes to Desa yang diselenggarakan BEM Kema Tel-U Surabaya pada 26–28 September 2025.',
            en: 'Certificate of participation in BEM Goes to Desa, organized by BEM Kema Tel-U Surabaya on September 26–28, 2025.',
        },
        issuer: 'BEM Kema Tel-U Surabaya',
        width: 1492,
        height: 1054,
    },
    {
        directory: 'certificates',
        filename: 'Complete_with_Docusign_Muhammad_Ayondi_Ramad.pdf',
        format: 'pdf',
        kind: 'certificate',
        category: 'internship',
        sortDate: '2024-02-01',
        title: {
            id: 'Magang Full-Stack Developer - Weza Solutions',
            en: 'Full-Stack Developer Internship - Weza Solutions',
        },
        description: {
            id: 'Dokumen menyebut program magang di Weza Solutions berdurasi enam bulan, dengan periode 1 Februari–1 September 2024. Sertifikat diterbitkan di Sidoarjo pada 1 September 2024 oleh CEO PT Weza Punya Cerita.',
            en: 'The document states a six-month internship at Weza Solutions, dated February 1–September 1, 2024. It was issued in Sidoarjo on September 1, 2024, by the CEO of PT Weza Punya Cerita.',
        },
        issuer: 'Weza Solutions / PT Weza Punya Cerita',
    },
    {
        directory: 'certificates',
        filename: 'f386406008.jpg',
        format: 'jpg',
        kind: 'certificate',
        category: 'event',
        sortDate: '2022-11-05',
        title: {
            id: 'Peserta Indonesia Linux Conference 2022',
            en: 'Indonesia Linux Conference 2022 Participant',
        },
        description: {
            id: 'Sertifikat mencatat partisipasi dalam Indonesia Linux Conference 2022 yang diselenggarakan di Universitas Muhammadiyah Sidoarjo pada 5 November 2022.',
            en: 'The certificate records participation in Indonesia Linux Conference 2022, held at Universitas Muhammadiyah Sidoarjo on November 5, 2022.',
        },
        issuer: 'Indonesia Linux Conference 2022',
        width: 1599,
        height: 1131,
    },
    {
        directory: 'certificates',
        filename: 'wJMjCSKFhuj97x6F3_2sNmYuurxgpFYawco_6afd3177d7d5b65f345ab598_1796567766206_completion_certificate.pdf',
        format: 'pdf',
        kind: 'certificate',
        category: 'job-simulation',
        sortDate: '2026-12-06',
        title: {
            id: "Commonwealth Bank's Introduction to Software Engineering Job Simulation",
            en: "Commonwealth Bank's Introduction to Software Engineering Job Simulation",
        },
        description: {
            id: "Saya baru saja menyelesaikan Commonwealth Bank's Introduction to Software Engineering Job Simulation di Forage. Dalam simulasi ini saya:\n* Menyelesaikan simulasi kerja yang melibatkan pengembangan web dan keamanan siber untuk Commonwealth Bank Software Engineering Program.\n* Mengembangkan kemahiran HTML dan CSS untuk membuat dan menata halaman web responsif yang mengikuti pedoman merek tertentu.\n* Memperoleh pengetahuan dasar prinsip keamanan siber finansial dengan merangkum informasi kompleks menjadi saran yang jelas dan aplikatif untuk meningkatkan keamanan klien.\n* Mengeksplorasi langkah keamanan web hosting serta menyusun proposal komprehensif mengenai praktik hosting aman guna mengakomodasi ekspansi situs di masa depan dan melindungi dari potensi ancaman siber.",
            en: "I just completed Commonwealth Bank's Introduction to Software Engineering Job Simulation on Forage. In the simulation I:\n* Completed a job simulation involving web development and cybersecurity for the Commonwealth Bank Software Engineering Program.\n* Developed proficiency in HTML and CSS, leveraging these languages to create and style a responsive web page adhering to specific branding guidelines.\n* Acquired foundational knowledge in financial cybersecurity principles, synthesizing complex information into clear, actionable advice for enhancing client security.\n* Explored web hosting security measures, drafting a comprehensive proposal on secure hosting practices to accommodate future website expansions and protect against potential cyber threats.",
        },
        issuer: 'Commonwealth Bank - Forage (Kode Enrolmen: 6b153216927347bdafea1a37)',
    },
    {
        directory: 'certificates',
        filename: 'L3NcyCoAjLno9d3T9_gCW7Xki5Y3vNpBmnn_6afd3177d7d5b65f345ab598_1796492906804_completion_certificate.pdf',
        format: 'pdf',
        kind: 'certificate',
        category: 'job-simulation',
        sortDate: '2026-12-05',
        title: {
            id: "Datacom's Software Development Job Simulation",
            en: "Datacom's Software Development Job Simulation",
        },
        description: {
            id: "Saya baru saja menyelesaikan Datacom's Software Development Job Simulation di Forage. Dalam simulasi ini saya:\n* Menyelesaikan simulasi yang berfokus pada cara tim pengembangan perangkat lunak di Datacom mengerjakan proyek mereka\n* Meninjau aplikasi web dan merencanakan peningkatan di masa mendatang\n* Mengidentifikasi akar penyebab bug dan mengimplementasikan perbaikan untuk menyempurnakan aplikasi",
            en: "I just completed Datacom's Software Development Job Simulation on Forage. In the simulation I:\n* Completed a simulation focussed on how the software development team at Datacom approaches their work\n* Reviewed a web application and planned for future improvements\n* Identified the root cause of bugs and implemented a fix to improve the application",
        },
        issuer: 'Datacom - Forage (Kode Enrolmen: 6afd36d1656e401666c1b302)',
    },
    {
        directory: 'photos',
        filename: 'Cover Book Bem Goes To Desa Gersik.jpeg',
        format: 'jpg',
        kind: 'photo',
        collection: 'bem-goes-to-desa',
        title: {
            id: 'Sampul buku BEM Goes to Desa: Menganyam Asa, Menyemai Ilmu',
            en: 'BEM Goes to Desa book cover: Weaving Hope, Sowing Knowledge',
        },
        description: {
            id: 'Sampul buku dokumentasi kegiatan BEM Goes to Desa di Dalegan, Gresik. Sampul mencantumkan September 2025 dan periode 25–28 September.',
            en: 'Cover of the BEM Goes to Desa documentation book for Dalegan, Gresik. It lists September 2025 and the dates September 25–28.',
        },
        alt: {
            id: 'Sampul buku BEM Goes to Desa berjudul Menganyam Asa, Menyemai Ilmu.',
            en: 'BEM Goes to Desa book cover titled Weaving Hope, Sowing Knowledge.',
        },
        width: 1280,
        height: 1600,
    },
    {
        directory: 'photos',
        filename: 'ALL TEAM AND MEMBERS BEM GOES TO DESA.jpeg',
        format: 'jpg',
        kind: 'photo',
        collection: 'bem-goes-to-desa',
        title: {
            id: 'Tim dan anggota BEM Goes to Desa',
            en: 'BEM Goes to Desa team and members',
        },
        description: {
            id: 'Kolase foto tim dan anggota dalam dokumentasi kegiatan BEM Goes to Desa di Dalegan.',
            en: 'Photo collage of the team and members in the BEM Goes to Desa documentation for Dalegan.',
        },
        alt: {
            id: 'Kolase anggota BEM Goes to Desa dalam beberapa kegiatan di Dalegan.',
            en: 'Collage of BEM Goes to Desa members during activities in Dalegan.',
        },
        width: 1280,
        height: 1600,
    },
    {
        directory: 'photos',
        filename: 'News About Tech Solution.jpeg',
        format: 'jpg',
        kind: 'photo',
        collection: 'bem-goes-to-desa',
        title: {
            id: 'Halaman berita Tech Solution - BEM Goes to Desa',
            en: 'Tech Solution news page - BEM Goes to Desa',
        },
        description: {
            id: 'Halaman publikasi kegiatan yang memuat foto dan tulisan tentang edukasi teknologi, termasuk digitalisasi, IoT, dan kendaraan listrik.',
            en: 'Event publication page with photos and text about technology education, including digitalization, IoT, and electric vehicles.',
        },
        alt: {
            id: 'Halaman publikasi BEM Goes to Desa tentang solusi dan edukasi teknologi.',
            en: 'BEM Goes to Desa publication page about technology solutions and education.',
        },
        width: 1280,
        height: 1600,
    },
    {
        directory: 'photos',
        filename: 'WhatsApp Image 2026-10-29 at 14.01.18.jpeg',
        format: 'jpg',
        kind: 'photo',
        collection: 'bem-goes-to-desa',
        title: {
            id: 'Dokumentasi kegiatan olahraga dan kerja bakti',
            en: 'Sports and community clean-up documentation',
        },
        description: {
            id: 'Halaman dokumentasi menampilkan siswa dalam kegiatan olahraga luar ruang dan kerja bakti bersama.',
            en: 'The documentation page shows students taking part in outdoor sports and a community clean-up.',
        },
        alt: {
            id: 'Foto kegiatan olahraga luar ruang dan kerja bakti yang ditata pada halaman dokumentasi.',
            en: 'Photos of outdoor sports and a community clean-up arranged on a documentation page.',
        },
        width: 1280,
        height: 1600,
    },
    {
        directory: 'photos',
        filename: 'WhatsApp Image 2026-10-29 at 14.03.32.jpeg',
        format: 'jpg',
        kind: 'photo',
        collection: 'bem-goes-to-desa',
        title: {
            id: 'Sesi “Memandang Jauh: Kehidupan Setelah Lulus SMA”',
            en: '“Looking Ahead: Life After High School” session',
        },
        description: {
            id: 'Halaman dokumentasi memperlihatkan sesi bersama siswa dengan topik kehidupan setelah lulus SMA.',
            en: 'The documentation page shows a session with students about life after high school.',
        },
        alt: {
            id: 'Pembicara menyampaikan materi kepada siswa dalam kegiatan BEM Goes to Desa.',
            en: 'A speaker presenting to students during BEM Goes to Desa.',
        },
        width: 1280,
        height: 1600,
    },
    {
        directory: 'photos',
        filename: 'WhatsApp Image 2026-10-29 at 14.04.01.jpeg',
        format: 'jpg',
        kind: 'photo',
        collection: 'bem-goes-to-desa',
        title: {
            id: 'Kolase penutup “Senja di Dalegan”',
            en: '“Dusk in Dalegan” closing collage',
        },
        description: {
            id: 'Kolase foto penutup pada publikasi kegiatan, dengan judul “Senja di Dalegan”.',
            en: 'Closing photo collage in the event publication, titled “Dusk in Dalegan”.',
        },
        alt: {
            id: 'Kolase anggota dan suasana kegiatan BEM Goes to Desa di Dalegan.',
            en: 'Collage of members and scenes from BEM Goes to Desa in Dalegan.',
        },
        width: 1280,
        height: 1600,
    },
    {
        directory: 'photos',
        filename: 'FOTO ARAS ITC.jpg',
        format: 'jpg',
        kind: 'photo',
        collection: 'aras-itc',
        title: {
            id: 'Sesi komputer di ARAS ITC Club',
            en: 'Computer session at ARAS ITC Club',
        },
        description: {
            id: 'Foto sesi komputer di ARAS ITC Club dengan dua peserta dan sebuah laptop.',
            en: 'Photo of a computer session at ARAS ITC Club with two participants and a laptop.',
        },
        alt: {
            id: 'Dua peserta di depan laptop dengan banner ARAS ITC Club.',
            en: 'Two participants at a laptop beside an ARAS ITC Club banner.',
        },
        width: 1076,
        height: 806,
    },
    {
        directory: 'photos',
        filename: 'BUKTI FOTO SERTIFIKASI AYONDI.jpg',
        format: 'jpg',
        kind: 'photo',
        collection: 'aras-itc',
        title: {
            id: 'Foto Ayondi dengan sertifikat Programming ARAS ITC Club',
            en: 'Ayondi with the ARAS ITC Club Programming certificate',
        },
        description: {
            id: 'Foto Ayondi memegang sertifikat Programming di lokasi ARAS ITC Club.',
            en: 'Photo of Ayondi holding a Programming certificate at ARAS ITC Club.',
        },
        alt: {
            id: 'Ayondi memegang sertifikat Programming ARAS ITC Club.',
            en: 'Ayondi holding an ARAS ITC Club Programming certificate.',
        },
        width: 1201,
        height: 1600,
    },
    {
        directory: 'photos',
        filename: 'f386100720.jpg',
        format: 'jpg',
        kind: 'photo',
        collection: 'awards',
        title: {
            id: 'Penyerahan sertifikat di UNUSIDA INACOM 2022',
            en: 'Certificate presentation at UNUSIDA INACOM 2022',
        },
        description: {
            id: 'Foto menunjukkan seorang siswa menerima sertifikat di auditorium UNUSIDA. Nama pada sertifikat yang terlihat adalah “YONIDAY” dan penghargaan tertulis “Karya Terbaik I”.',
            en: 'The photo shows a student receiving a certificate at the UNUSIDA auditorium. The visible certificate names “YONIDAY” and states “Best Work I”.',
        },
        alt: {
            id: 'Siswa menerima sertifikat bertuliskan Karya Terbaik I di auditorium UNUSIDA.',
            en: 'Student receiving a Best Work I certificate at the UNUSIDA auditorium.',
        },
        width: 1280,
        height: 853,
    },
    {
        directory: 'photos',
        filename: 'f385856816.jpg',
        format: 'jpg',
        kind: 'photo',
        collection: 'awards',
        title: {
            id: 'Foto bersama di Expo Saintek 2023',
            en: 'Group photo at Expo Saintek 2023',
        },
        description: {
            id: 'Foto kelompok di depan backdrop Expo Saintek 2023 Universitas Muhammadiyah Sidoarjo. Backdrop mencantumkan tanggal 3 Januari 2023.',
            en: 'Group photo in front of the Expo Saintek 2023 backdrop at Universitas Muhammadiyah Sidoarjo. The backdrop lists January 3, 2023.',
        },
        alt: {
            id: 'Sekelompok siswa berfoto dengan piala dan sertifikat di depan backdrop Expo Saintek 2023.',
            en: 'Students pose with trophies and certificates in front of the Expo Saintek 2023 backdrop.',
        },
        width: 1296,
        height: 864,
    },
    {
        directory: 'photos',
        filename: 'f385774056.jpg',
        format: 'jpg',
        kind: 'photo',
        collection: 'awards',
        title: {
            id: 'Penyerahan penghargaan pada acara kompetisi UMSIDA',
            en: 'Award presentation at a UMSIDA competition',
        },
        description: {
            id: 'Foto penyerahan penghargaan dengan backdrop Universitas Muhammadiyah Sidoarjo. Backdrop menyebut kategori Web Design dan UI/UX Design.',
            en: 'Award presentation photo with a Universitas Muhammadiyah Sidoarjo backdrop. The backdrop names the Web Design and UI/UX Design categories.',
        },
        alt: {
            id: 'Seorang siswa menerima dokumen penghargaan di depan backdrop kompetisi UMSIDA.',
            en: 'A student receives an award document in front of a UMSIDA competition backdrop.',
        },
        width: 1280,
        height: 853,
    },
    {
        directory: 'photos',
        filename: 'f385880616.jpg',
        format: 'jpg',
        kind: 'photo',
        collection: 'awards',
        title: {
            id: 'Poster Juara 1 Web Design Programming',
            en: '1st Place Web Design Programming poster',
        },
        description: {
            id: 'Poster SMK Telkom Sidoarjo menyebut M. Ayondi Ramadhan dan Michael Budiputra sebagai Juara 1 lomba Web Design Programming yang diselenggarakan Universitas Muhammadiyah Sidoarjo.',
            en: 'The SMK Telkom Sidoarjo poster names M. Ayondi Ramadhan and Michael Budiputra as 1st place winners in a Web Design Programming competition organized by Universitas Muhammadiyah Sidoarjo.',
        },
        alt: {
            id: 'Poster penghargaan Juara 1 Web Design Programming dengan foto dua siswa SMK Telkom Sidoarjo.',
            en: '1st Place Web Design Programming award poster featuring two SMK Telkom Sidoarjo students.',
        },
        width: 1024,
        height: 1280,
    },
    {
        directory: 'photos',
        filename: 'f386543896.jpg',
        format: 'jpg',
        kind: 'photo',
        collection: 'awards',
        title: {
            id: 'Foto dua siswa dengan piala dan sertifikat',
            en: 'Two students with a trophy and certificate',
        },
        description: {
            id: 'Dua siswa berpose dengan piala dan sertifikat. Tanggal yang tercetak pada foto adalah 19 Agustus 2023.',
            en: 'Two students pose with a trophy and certificate. The date printed on the photo is August 19, 2023.',
        },
        alt: {
            id: 'Dua siswa berseragam merah memegang piala dan sertifikat.',
            en: 'Two students in red uniforms holding a trophy and certificate.',
        },
        width: 719,
        height: 1600,
    },
    {
        directory: 'photos',
        filename: 'WhatsApp Image 2026-12-01 at 15.56.41 (1).jpeg',
        format: 'jpg',
        kind: 'photo',
        collection: 'research',
        title: {
            id: 'Tim dan Koordinator Divisi Riset',
            en: 'Research Division team and coordinator',
        },
        description: {
            id: 'Foto tim dengan label “Division Riset”. Label pada foto menandai Ayondi sebagai Koordinator Riset.',
            en: 'Team photo labeled “Division Riset”. An on-image label identifies Ayondi as Research Coordinator.',
        },
        alt: {
            id: 'Tiga anggota tim riset berpose dengan rompi kegiatan; label foto menyebut Koordinator Riset.',
            en: 'Three research team members pose in field vests; an on-image label identifies the Research Coordinator.',
        },
        width: 640,
        height: 853,
    },
    {
        directory: 'photos',
        filename: 'WhatsApp Image 2026-12-01 at 15.56.41.jpeg',
        format: 'jpg',
        kind: 'photo',
        collection: 'research',
        title: {
            id: 'Diskusi tim Divisi Riset',
            en: 'Research Division team discussion',
        },
        description: {
            id: 'Foto anggota Divisi Riset berdiskusi sambil melihat tablet di area luar ruang.',
            en: 'Research Division members discuss around a tablet outdoors.',
        },
        alt: {
            id: 'Tiga anggota tim berdiskusi sambil melihat tablet di bawah penanda Divisi Riset.',
            en: 'Three team members review a tablet beneath a Research Division graphic.',
        },
        width: 640,
        height: 853,
    },
    {
        directory: 'photos',
        filename: 'WhatsApp Image 2026-12-01 at 17.24.50.jpeg',
        format: 'jpg',
        kind: 'photo',
        collection: 'field-documentation',
        title: {
            id: 'Foto kelompok di lingkungan permukiman',
            en: 'Group photo in a residential area',
        },
        description: {
            id: 'Foto kelompok di depan bangunan tradisional pada lingkungan permukiman.',
            en: 'Group photo in front of a traditional building in a residential area.',
        },
        alt: {
            id: 'Sekelompok orang berfoto di depan bangunan tradisional.',
            en: 'A group poses in front of a traditional building.',
        },
        width: 1364,
        height: 768,
    },
    {
        directory: 'photos',
        filename: 'FOTO MENGAJAR.jpg',
        format: 'jpg',
        kind: 'photo',
        collection: 'mentoring',
        title: {
            id: 'Sesi mentoring desain antarmuka',
            en: 'Interface design mentoring session',
        },
        description: {
            id: 'Foto menunjukkan Ayondi membawakan materi desain antarmuka di kelas.',
            en: 'The photo shows Ayondi mentoring an interface design session in a classroom.',
        },
        alt: {
            id: 'Ayondi membawakan materi desain antarmuka di depan kelas.',
            en: 'Ayondi presents interface design material to a classroom.',
        },
        width: 3060,
        height: 4080,
    },
    {
        directory: 'photos',
        filename: 'WhatsApp Image 2026-12-01 at 17.24.51.jpeg',
        format: 'jpg',
        kind: 'photo',
        collection: 'grandpix',
        title: {
            id: 'Stand proyek GrandPix',
            en: 'GrandPix project booth',
        },
        description: {
            id: 'Foto stand GrandPix dengan banner “Dream. Explore.”, laptop, dan materi proyek.',
            en: 'GrandPix booth photo with a “Dream. Explore.” banner, laptops, and project materials.',
        },
        alt: {
            id: 'Stand GrandPix menampilkan dua laptop dan banner proyek.',
            en: 'GrandPix booth displaying two laptops and a project banner.',
        },
        width: 720,
        height: 1280,
    },
    {
        directory: 'photos',
        filename: 'WhatsApp Image 2026-12-01 at 17.24.52.jpeg',
        format: 'jpg',
        kind: 'photo',
        collection: 'grandpix',
        title: {
            id: 'Presentasi di hadapan audiens',
            en: 'Presentation to an audience',
        },
        description: {
            id: 'Foto dari story media bertanggal 26 November 2025 yang menampilkan Ayondi berbicara di hadapan audiens.',
            en: 'Photo from a media story dated November 26, 2025, showing Ayondi speaking to an audience.',
        },
        alt: {
            id: 'Ayondi berbicara dengan mikrofon di depan audiens.',
            en: 'Ayondi speaking into a microphone in front of an audience.',
        },
        width: 738,
        height: 1600,
    },
    {
        directory: 'photos',
        filename: 'AYONDI.jpg',
        format: 'jpg',
        kind: 'photo',
        collection: 'bem-goes-to-desa',
        sortDate: '2026-12-01',
        title: {
            id: 'Poster profil Ayondi - Aksara Goes to Desa',
            en: 'Ayondi profile poster - Aksara Goes to Desa',
        },
        description: {
            id: 'Poster Aksara Goes to Desa menampilkan nama Ayondi dengan label Koordinator Riset.',
            en: 'The Aksara Goes to Desa poster shows Ayondi’s name and the label Research Coordinator.',
        },
        alt: {
            id: 'Poster hijau Aksara Goes to Desa dengan foto Ayondi dan label Koordinator Riset.',
            en: 'Green Aksara Goes to Desa poster with Ayondi’s photo and a Research Coordinator label.',
        },
    },
    {
        directory: 'photos',
        filename: 'RISTEK - ayondi (1).png',
        format: 'png',
        kind: 'photo',
        collection: 'research',
        sortDate: '2026-12-01',
        title: {
            id: 'Poster anggota Divisi Ristek',
            en: 'Research and Technology Division member poster',
        },
        description: {
            id: 'Poster Divisi Ristek menampilkan nama M. Ayondi Ramadhan dan label Anggota.',
            en: 'The Research and Technology Division poster shows M. Ayondi Ramadhan’s name and the label Member.',
        },
        alt: {
            id: 'Poster hijau Divisi Ristek dengan foto M. Ayondi Ramadhan dan label Anggota.',
            en: 'Green Research and Technology Division poster with M. Ayondi Ramadhan’s photo and a Member label.',
        },
    },
    {
        directory: 'photos',
        filename: 'WhatsApp Image 2026-12-01 at 18.19.03.jpeg',
        format: 'jpg',
        kind: 'photo',
        collection: 'field-documentation',
        sortDate: '2026-12-01',
        title: {
            id: 'Diskusi tim dalam kegiatan lapangan',
            en: 'Team discussion during field work',
        },
        description: {
            id: 'Foto menunjukkan dua orang berdiskusi di meja dengan laptop dan catatan.',
            en: 'The photo shows two people discussing at a table with laptops and notes.',
        },
        alt: {
            id: 'Dua orang berdiskusi di meja dengan laptop dan catatan.',
            en: 'Two people discuss at a table with laptops and notes.',
        },
        width: 1600,
        height: 902,
    },
    {
        directory: 'photos',
        filename: 'WhatsApp Image 2026-12-07 at 20.11.37 (1).jpeg',
        format: 'jpg',
        kind: 'photo',
        collection: 'speaker-workshop',
        sortDate: '2025-04-26',
        title: {
            id: 'Penyampaian materi Workshop Linux - Building a Powerful Server with NGINX',
            en: 'Delivering Linux Workshop - Building a Powerful Server with NGINX',
        },
        description: {
            id: 'Sebagai pemateri utama Workshop Linux di Laboratorium Algoritma Pemrograman, Universitas Muhammadiyah Sidoarjo (26 April 2025), membimbing mahasiswa melalui praktik langsung arsitektur cloud computing, DevOps, kontainerisasi Docker, serta konfigurasi, pengamanan, dan optimasi performa server NGINX.',
            en: 'Selected as lead presenter for the Linux Workshop at Universitas Muhammadiyah Sidoarjo (April 26, 2025), guiding participants in the Programming Algorithm Laboratory through hands-on cloud computing, DevOps workflows, Docker containerization, and building, securing, and tuning production-grade NGINX servers.',
        },
        alt: {
            id: 'Muhammad Ayondi Ramadhan memaparkan konfigurasi server di depan proyektor saat Workshop Linux di laboratorium komputer UMSIDA.',
            en: 'Muhammad Ayondi Ramadhan presenting server configurations in front of a projector during the Linux Workshop at UMSIDA computer lab.',
        },
        width: 360,
        height: 480,
    },
    {
        directory: 'photos',
        filename: 'WhatsApp Image 2026-12-07 at 20.11.37 (3).jpeg',
        format: 'jpg',
        kind: 'photo',
        collection: 'speaker-workshop',
        sortDate: '2025-04-26',
        title: {
            id: 'Penyerahan piagam pemateri Workshop Linux HIMATIKA UMSIDA',
            en: 'Speaker appreciation award handover at HIMATIKA UMSIDA',
        },
        description: {
            id: 'Penerimaan piagam penghargaan sebagai pemateri Workshop Linux bertajuk “Building a Powerful Server with NGINX” di Universitas Muhammadiyah Sidoarjo pada 26 April 2025 bersama panitia HIMATIKA.',
            en: 'Receiving the speaker appreciation certificate from the HIMATIKA organizing committee in front of the Linux Workshop banner (“Building a Powerful Server with NGINX”) at Universitas Muhammadiyah Sidoarjo on April 26, 2025.',
        },
        alt: {
            id: 'Ayondi bersama perwakilan panitia HIMATIKA memegang piagam penghargaan pemateri di depan spanduk Workshop Linux UMSIDA.',
            en: 'Ayondi and a HIMATIKA committee representative holding the speaker appreciation certificate in front of the UMSIDA Linux Workshop banner.',
        },
        width: 800,
        height: 600,
    },
    {
        directory: 'photos',
        filename: 'WhatsApp Image 2026-12-07 at 20.11.37 (2).jpeg',
        format: 'jpg',
        kind: 'photo',
        collection: 'speaker-workshop',
        sortDate: '2025-04-26',
        title: {
            id: 'Poster resmi Workshop Linux UMSIDA 2025',
            en: 'Official UMSIDA Linux Workshop 2025 poster',
        },
        description: {
            id: 'Poster acara HIMATIKA Universitas Muhammadiyah Sidoarjo yang mencantumkan Muhammad Ayondi R. sebagai pemateri sesi “Building a Powerful Server with NGINX” pada Sabtu, 26 April 2025 di Lab Algoritma Pemrograman.',
            en: 'Official HIMATIKA Universitas Muhammadiyah Sidoarjo event poster featuring Muhammad Ayondi R. as workshop speaker for “Building a Powerful Server with NGINX” on Saturday, April 26, 2025.',
        },
        alt: {
            id: 'Poster acara Workshop Linux 2025 UMSIDA bertema Building a Power Full Server With NGINX dengan foto pembicara Muhammad Ayondi R.',
            en: 'Official 2025 UMSIDA Linux Workshop poster titled Building a Power Full Server With NGINX featuring speaker Muhammad Ayondi R.',
        },
        width: 339,
        height: 480,
    },
    {
        directory: 'photos',
        filename: 'WhatsApp Image 2026-12-07 at 20.11.37 (4).jpeg',
        format: 'jpg',
        kind: 'photo',
        collection: 'speaker-workshop',
        sortDate: '2025-04-26',
        title: {
            id: 'Piagam Pemateri Workshop Linux (Versi Digital)',
            en: 'Linux Workshop Speaker Certificate (Digital)',
        },
        description: {
            id: 'Sertifikat penghargaan dari HIMATIKA Universitas Muhammadiyah Sidoarjo kepada Muhammad Ayondi R. sebagai Pemateri sesi “Building a Power Full Server With NGINX” pada 26 April 2025.',
            en: 'Certificate of appreciation issued by HIMATIKA Universitas Muhammadiyah Sidoarjo to Muhammad Ayondi R. as Speaker for “Building a Power Full Server With NGINX” on April 26, 2025.',
        },
        alt: {
            id: 'Salinan digital Sertifikat Penghargaan HIMATIKA UMSIDA untuk Muhammad Ayondi R. sebagai Pemateri tanggal 26 April 2025.',
            en: 'Digital copy of the HIMATIKA UMSIDA Certificate of Appreciation awarded to Muhammad Ayondi R. as Speaker on April 26, 2025.',
        },
        width: 800,
        height: 565,
    },
    {
        directory: 'photos',
        filename: 'WhatsApp Image 2026-12-07 at 20.11.37.jpeg',
        format: 'jpg',
        kind: 'photo',
        collection: 'speaker-workshop',
        sortDate: '2025-04-26',
        title: {
            id: 'Piagam Penghargaan Pemateri Berbingkai - UMSIDA',
            en: 'Framed Speaker Appreciation Certificate - UMSIDA',
        },
        description: {
            id: 'Foto fisik piagam penghargaan berbingkai yang diserahkan sebagai apresiasi atas kontribusi pembicara utama pada Workshop Linux UMSIDA tentang NGINX, Docker, dan arsitektur server cloud.',
            en: 'Framed physical appreciation certificate awarded for leading the UMSIDA Linux Workshop covering NGINX architecture, Docker containers, DevOps best practices, and cloud server optimization.',
        },
        alt: {
            id: 'Foto piagam penghargaan berbingkai bertuliskan Sertifikat Penghargaan Pemateri UMSIDA kepada Muhammad Ayondi R.',
            en: 'Photo of the framed UMSIDA speaker appreciation certificate awarded to Muhammad Ayondi R.',
        },
        width: 800,
        height: 557,
    },
];

const certificateCategoryOrder: Record<PortfolioCertificateCategory, number> = {
    'community-project': 0,
    internship: 1,
    'job-simulation': 2,
    competition: 3,
    organization: 4,
    training: 5,
    event: 6,
};

export const certificateOriginals = portfolioOriginals
    .filter((asset) => asset.kind === 'certificate')
    .sort((left, right) => {
        const categoryOrder = certificateCategoryOrder[left.category ?? 'training']
            - certificateCategoryOrder[right.category ?? 'training'];

        if (categoryOrder !== 0) {
            return categoryOrder;
        }

        return (left.sortDate ?? '9999-12-31').localeCompare(right.sortDate ?? '9999-12-31')
            || left.title.id.localeCompare(right.title.id, 'id');
    });
export const photoOriginals = portfolioOriginals
    .filter((asset) => asset.kind === 'photo')
    .sort((left, right) => (right.sortDate ?? '').localeCompare(left.sortDate ?? '')
        || left.title.id.localeCompare(right.title.id, 'id'));

export function portfolioOriginalUrl(asset: PortfolioOriginalAsset): string {
    return `/uploads/portfolio-originals/${asset.directory}/${encodeURIComponent(asset.filename)}`;
}

export function portfolioThumbnailUrl(asset: PortfolioOriginalAsset): string {
    return `/uploads/portfolio-thumbnails/${asset.directory}/${encodeURIComponent(`${asset.filename}.webp`)}`;
}
