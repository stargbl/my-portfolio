export type Lang = 'en' | 'id'

export const uiText = {
  en: {
    nav: {
      '#home': 'Profile',
      '#experience': 'Experience',
      '#activities': 'Activities',
      '#projects': 'Project',
      '#achievements': 'Achievements',
      '#skills': 'Skill',
      '#contact': 'Contact',
    } as Record<string, string>,
    heroGreeting: 'Hi, I am',
    role: 'Fullstack Developer & UI/UX Designer | Information Systems Graduate',
    summary:
      'Focused on bridging intuitive user experience design with scalable technical architecture, spanning from concept and interface prototyping to full end-to-end deployment. Combines an academic foundation in Information Systems with hands-on experience delivering functional, user-centric, and high-performance digital products. Specializes in crafting seamless user journeys, implementing precise front-end interfaces, and integrating efficient backend systems and databases. Leverages strong analytical problem-solving and structured project lifecycle management to execute workflows efficiently, maintain high quality standards, and deliver digital solutions that solve real-world problems.',
    downloadCv: 'Download CV',
    viewProjects: 'View Projects',
    contactMe: 'Contact Me',
    openToWork: 'Open to Work',
    sections: {
      experience: 'Experience',
      activities: 'Activities',
      projects: 'Projects',
      achievements: 'Achievements',
      skills: 'Skills & Tools',
      contact: 'Contact',
    },
    activities: {
      viewAll: 'View all activities',
      allTitle: 'All Activities',
      close: 'Close',
      clickHint: 'Click any activity to view',
    },
    projects: {
      filterAll: 'All',
      detail: 'Detail',
    },
    skillGroups: {
      'Languages & Web': 'Languages & Web',
      'Database & Data': 'Database & Data',
      'Design & Tools': 'Design & Tools',
    } as Record<string, string>,
    contact: {
      subtitle:
        'Please contact me via email or visit my professional profiles on Instagram, GitHub, and LinkedIn.',
      email: 'Email',
      domicile: 'Domicile',
    },
    themeLight: 'Light Mode',
    themeDark: 'Dark Mode',
  },
  id: {
    nav: {
      '#home': 'Profil',
      '#experience': 'Pengalaman',
      '#activities': 'Aktivitas',
      '#projects': 'Proyek',
      '#achievements': 'Prestasi',
      '#skills': 'Keahlian',
      '#contact': 'Kontak',
    } as Record<string, string>,
    heroGreeting: 'Halo, saya',
    role: 'Fullstack Developer & UI/UX Designer | Lulusan Sistem Informasi',
    summary:
      'Berfokus menjembatani perancangan pengalaman pengguna yang intuitif dengan arsitektur teknis yang terukur dan mudah dikembangkan, mulai dari konsep serta pembuatan prototipe antarmuka hingga penerapan secara menyeluruh. Menggabungkan dasar keilmuan Sistem Informasi dengan pengalaman langsung dalam membangun produk digital yang fungsional, berpusat pada pengguna, dan berkinerja tinggi. Terbiasa merancang alur pengguna yang mulus, menerapkan antarmuka sisi pengguna yang presisi, serta memadukan sistem peladen dan basis data yang efisien untuk menghadirkan solusi digital bagi permasalahan nyata.',
    downloadCv: 'Unduh CV',
    viewProjects: 'Lihat Proyek',
    contactMe: 'Hubungi Saya',
    openToWork: 'Siap Bekerja',
    sections: {
      experience: 'Pengalaman',
      activities: 'Aktivitas',
      projects: 'Proyek',
      achievements: 'Prestasi',
      skills: 'Keahlian & Alat',
      contact: 'Kontak',
    },
    activities: {
      viewAll: 'Lihat semua aktivitas',
      allTitle: 'Semua Aktivitas',
      close: 'Tutup',
      clickHint: 'Klik aktivitas untuk melihat',
    },
    projects: {
      filterAll: 'Semua',
      detail: 'Detail',
    },
    skillGroups: {
      'Languages & Web': 'Bahasa & Web',
      'Database & Data': 'Basis Data & Data',
      'Design & Tools': 'Desain & Alat',
    } as Record<string, string>,
    contact: {
      subtitle:
        'Silakan hubungi saya melalui email atau kunjungi profil profesional saya di Instagram, GitHub, dan LinkedIn.',
      email: 'Email',
      domicile: 'Domisili',
    },
    themeLight: 'Mode Terang',
    themeDark: 'Mode Gelap',
  },
}

export const experienceTranslationsId = [
  {
    period: 'Agu 2026 - Sekarang',
    type: 'Magang',
    description:
      'Bertanggung jawab mengembangkan, menerapkan, dan memelihara aplikasi sesuai kebutuhan bisnis. Aktif membangun fitur baru, memperbaiki kesalahan sistem, dan mengoptimalkan kinerja aplikasi yang didukung pengujian menyeluruh serta dokumentasi teknis untuk menjaga mutu kode.',
  },
  {
    period: 'Mei 2026 - Agu 2026',
    type: 'Magang',
    description:
      'Merancang konsep website responsif secara menyeluruh (Desktop & Mobile) untuk agensi desain kreatif. Memimpin eksplorasi visual, tata letak yang berfokus pada konversi, serta sistem desain dasar yang mudah dikembangkan.',
  },
  {
    period: 'Okt 2025',
    type: 'Magang',
    description:
      'Membantu proses pengumpulan dan verifikasi awal berkas penerima beasiswa, memeriksa kelengkapan serta kesesuaian dokumen, dan memasukkan data ke lembar sebar rekap menggunakan Excel serta Google Sheets secara teliti.',
  },
  {
    period: 'Mar 2025 - Jul 2025',
    type: 'Magang',
    description:
      'Terlibat dalam pengembangan aplikasi berbasis web menggunakan JavaScript, Vue.js, dan Tailwind CSS, serta melakukan pengujian aplikasi web yang mendukung program Smart City dan e-Government di Provinsi Jawa Timur.',
  },
  {
    period: 'Feb 2025 - Mar 2025',
    type: 'Magang',
    description:
      'Membantu pelatihan kewirausahaan digital dan e-government bagi mahasiswa, masyarakat, dan pelaku UMKM, melakukan perawatan PC laboratorium dan instalasi perangkat lunak, serta menyiapkan materi pelatihan.',
  },
  {
    period: 'Jan 2025 - Feb 2025',
    type: 'Magang',
    description:
      'Mempelajari dasar pengujian keamanan sistem untuk melindungi data dan mencegah ancaman, melakukan pelacakan kesalahan situs web untuk menemukan serta memperbaikinya, serta mengatur dan mengelola perute (router) agar jaringan tetap stabil dan aman.',
  },
]

export const projectTranslationsId = [
  {
    title: 'SISIL — Sistem HRIS & Penggajian',
    category: 'PT Semen Indonesia Logistik · Human Capital (2026)',
    description:
      'Aplikasi web perusahaan yang membantu tim Human Capital mengelola data karyawan, kontrak kerja, dan gaji bulanan dalam satu tempat—mulai dari perhitungan otomatis pajak dan BPJS hingga slip gaji digital. Saya berkontribusi membangun fitur pengecekan gaji, persetujuan, dan slip gaji karyawan, menguji sistem dengan data nyata agar bebas error, serta merapikan filter pencarian dan tampilannya.',
  },
  {
    title: 'CargoInd — Logistik Terintegrasi',
    category: 'PT Semen Indonesia Logistik · Magang (2026)',
    description:
      'Berkolaborasi mengembangkan platform logistik terintegrasi unggulan SILOG (TMS, DMS, WMS) sebagai Full-Stack Developer yang berfokus pada Driver Management System (DMS) dan modul inti. Membangun fitur baru, alur akses multi-tenant, serta optimasi performa yang didukung pengujian menyeluruh dan dokumentasi teknis.',
  },
  {
    title: 'Proyek Kompetisi UI/UX',
    category: 'Kompetisi UI/UX CRIUX (2024)',
    description:
      'Konsep desain antarmuka untuk kompetisi Create UI/UX 2024 dengan fokus pada pengalaman pengguna yang bersih, mudah dipahami, dan sesuai kebutuhan pengguna.',
  },
  {
    title: 'Peramalan Kunjungan Wisatawan',
    category: 'Proyek Akademik MBKM BIMA (2025)',
    description:
      'Proyek penelitian akademik yang berfokus pada pembuatan model peramalan jumlah kunjungan wisatawan untuk membantu analisis tren dan pengambilan keputusan berbasis data.',
  },
  {
    title: 'Pengembangan Aplikasi Persebaya Selamanya',
    category: 'Metode Penelitian (2024)',
    description:
      'Penelitian yang berfokus pada desain ulang aplikasi Persebaya Selamanya untuk meningkatkan pengalaman pengguna menggunakan metode Design Thinking dan evaluasi SUS.',
  },
  {
    title: 'Sistem Penilaian Karyawan',
    category: 'Proyek Akhir Akademik (2024)',
    description:
      'Website sistem pendukung keputusan untuk menilai dan menentukan karyawan terbaik di PT. Sumber Mas Plywood menggunakan metode Simple Additive Weighting (SAW).',
  },
  {
    title: 'Website Profil Desa',
    category: 'Proyek Akhir Magang (2025)',
    description:
      'Website media informasi profil Desa Jati, Sidoarjo yang menampilkan gambaran umum desa, kondisi wilayah, kondisi pemerintahan, serta masalah dan potensi desa.',
  },
  {
    title: 'Website Portofolio Pribadi',
    category: 'Proyek Pribadi (2026)',
    description:
      'Website portofolio pribadi dengan tampilan modern untuk menampilkan profil, pengalaman, keahlian, proyek, dan informasi kontak secara profesional.',
  },
]

export const achievementTranslationsId = [
  {
    title: 'Penerima Beasiswa Daerah Kategori Akademik 2025',
    year: 'Jun 2025',
    description: 'Menerima penghargaan beasiswa dari pemerintah daerah atas prestasi akademik.',
  },
  {
    title: 'Juara 2 Create UI/UX Tingkat Nasional 2024',
    year: 'Mei 2024',
    description:
      'Kompetisi CRIUX 2024 bertema Transforming Tourism: Enhancing User Experience Through Digital Innovation.',
  },
  {
    title: 'Desain Terbaik Bootcamp Fundamentals of UI/UX 2024',
    year: 'Agustus 2024',
    description:
      'Meraih penghargaan Best Design pada Bootcamp Fundamentals of UI/UX 2024 di BLSDM Komdigi Surabaya.',
  },
]

export const activityTranslationsId = [
  {
    title: 'Magang Full Stack Developer - PT Semen Indonesia Logistik',
    shortDescription:
      'Berkontribusi sebagai Full Stack Developer dalam pengembangan aplikasi web logistik dan sistem kepegawaian di PT Semen Indonesia Logistik.',
    description:
      'Menjalani magang sebagai Full Stack Developer di PT Semen Indonesia Logistik (SILOG), terlibat dalam pengembangan dan pengujian aplikasi web seperti CargoInd (Driver Management System) serta SISIL (Sistem HRIS & Penggajian), membangun fitur baru, memperbaiki kesalahan sistem, dan menyempurnakan pengalaman pengguna.',
  },
  {
    title: 'Pembicara - Sosialisasi Riset MBKM',
    shortDescription:
      'Berpartisipasi dalam sosialisasi riset MBKM Penelitian BIMA di Desa Tanjung Bumi, Bangkalan.',
    description:
      'Berpartisipasi dalam kegiatan sosialisasi riset MBKM Penelitian BIMA di Desa Tanjung Bumi, Bangkalan mengenai peramalan kunjungan wisatawan guna membantu perencanaan, pengelolaan fasilitas, dan pengembangan potensi wisata yang lebih efektif.',
  },
  {
    title: 'Pendataan Beasiswa BNI - KIP Kuliah UTM',
    shortDescription:
      'Membantu pengumpulan dokumen beasiswa, verifikasi kelengkapan berkas, serta penginputan data spreadsheet.',
    description:
      'Membantu proses pengumpulan dan verifikasi awal dokumen penerima beasiswa, memeriksa kelengkapan berkas, serta menginput data ke spreadsheet rekap menggunakan Excel dan Google Sheets dengan konsisten dan akurat.',
  },
  {
    title: 'Observasi Data Riset MBKM BIMA',
    shortDescription:
      'Melakukan observasi data di Dinas Pariwisata Kabupaten Sumenep untuk mendukung riset peramalan kunjungan wisata.',
    description:
      'Kegiatan pengumpulan dan observasi data untuk riset MBKM BIMA di Dinas Pariwisata Kabupaten Sumenep untuk memperoleh data jumlah kunjungan, pola kunjungan, dan faktor yang memengaruhi guna menghasilkan prediksi yang lebih akurat.',
  },
  {
    title: 'Divisi Aplikasi Informatika - DISKOMINFO JATIM',
    shortDescription:
      'Berkontribusi dalam pengembangan dan pengujian aplikasi web serta e-Government di Provinsi Jawa Timur.',
    description:
      'Terlibat dalam pengembangan aplikasi berbasis web menggunakan JavaScript, Vue.js, dan Tailwind CSS, serta melakukan pengujian aplikasi yang mendukung inisiatif Smart City dan e-Government di Provinsi Jawa Timur.',
  },
  {
    title: 'Asisten Pengajar - BLSDM Komdigi Surabaya',
    shortDescription:
      'Mendukung pelatihan kewirausahaan digital dan e-government, perawatan PC, instalasi software, serta penyiapan materi.',
    description:
      'Membantu pelatihan kewirausahaan digital dan e-government untuk mahasiswa, masyarakat, dan pelaku UMKM, serta mendukung perawatan PC laboratorium, instalasi perangkat lunak, dan penyiapan materi pelatihan.',
  },
  {
    title: 'Asisten Pengajar - Pelatihan Pengembangan Situs Web',
    shortDescription:
      'Berperan serta dalam pelaksanaan lokakarya dan membantu kebutuhan teknis operasional selama kegiatan.',
    description:
      'Berperan serta dalam pelaksanaan lokakarya dengan membantu kebutuhan teknis dan operasional selama kegiatan berlangsung, termasuk menyiapkan ruangan, peralatan presentasi, dan koordinasi acara.',
  },
  {
    title: 'Asisten Pengajar - Digital Entrepreneurship Academy (DEA)',
    shortDescription:
      'Berperan serta dalam pelaksanaan lokakarya dan membantu kebutuhan teknis operasional selama kegiatan.',
    description:
      'Berperan serta dalam pelaksanaan lokakarya dengan membantu kebutuhan teknis dan operasional selama kegiatan berlangsung, memastikan setiap sesi berjalan tertib dan efektif.',
  },
  {
    title: 'Divisi Humas - Aksara Music Festival',
    shortDescription:
      'Mendukung komunikasi dan koordinasi eksternal dengan media, sponsor, mitra, artis, dan tamu undangan.',
    description:
      'Menjalin komunikasi dan kerja sama dengan pihak eksternal seperti media, sponsor, dan mitra, serta menjadi penghubung antara panitia, artis, manajemen, dan tamu undangan.',
  },
  {
    title: 'Juara 2 Kompetisi Nasional UI/UX CRIUX',
    shortDescription:
      'Mengikuti Kompetisi Nasional UI/UX CRIUX dan meraih Juara 2 dengan merancang aplikasi perencanaan wisata mobile.',
    description:
      'Mengikuti Kompetisi Nasional UI/UX CRIUX bertema “Transforming Tourism: Enhancing User Experience Through Digital Innovation” dan merancang aplikasi mobile perencanaan perjalanan wisata.',
  },
  {
    title: 'Bootcamp Fundamentals of UI/UX Design',
    shortDescription:
      'Mengikuti Bootcamp Fundamentals of UI/UX Design di BLSDMP KOMDIGI Surabaya selama 2 hari.',
    description:
      'Mengikuti Bootcamp Fundamentals of UI/UX Design yang diselenggarakan oleh BLSDMP KOMDIGI Surabaya pada 2024 selama 2 hari dan meraih penghargaan Best Design.',
  },
  {
    title: 'Tata Kelola TI, PDAM Surya Sembada',
    shortDescription:
      'Melakukan analisis tata kelola TI menggunakan COBIT 2019, mengidentifikasi kesenjangan, dan mewawancarai pemangku kepentingan.',
    description:
      'Melakukan analisis tata kelola teknologi informasi di PDAM Surya Sembada Kota Surabaya menggunakan kerangka kerja COBIT 2019 serta menyusun rekomendasi perbaikan.',
  },
  {
    title: 'Kuliah Tamu Internasional, Sistem Informasi',
    shortDescription:
      'Mengikuti Kuliah Tamu Internasional bertema “The Role of AI in Delivery Services” tentang penerapan AI.',
    description:
      'Mengikuti Kuliah Tamu Internasional bertema “The Role of AI in Delivery Services” yang membahas pemanfaatan kecerdasan buatan untuk meningkatkan efisiensi, akurasi, dan kualitas layanan di era digital.',
  },
]
