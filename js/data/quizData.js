/**
 * Bank Skenario Kuis Interaktif 5 Sila Pancasila & Profil Refleksi
 * Setiap skenario merepresentasikan dilema nyata di masyarakat dan ruang digital.
 */

export const QUIZ_STORAGE_KEY = 'garuda_quiz_best_score_v1';

export const QUIZ_QUESTIONS = [
  {
    id: 'q-sila-1',
    sila: 1,
    silaLabel: 'Sila ke-1 · Ketuhanan Yang Maha Esa',
    question:
      'Sebuah grup komunitas lingkungan ramai oleh unggahan yang menyindir tradisi hari besar keagamaan warga lain. Sikap paling selaras dengan Sila ke-1 adalah...',
    options: [
      {
        key: 'A',
        text: 'Ikut membalas dengan nada sarkas agar perdebatan semakin ramai.'
      },
      {
        key: 'B',
        text: 'Mengingatkan dengan santun untuk saling menghormati keyakinan setiap warga dan mengajak moderator menjaga ruang diskusi tetap damai.'
      },
      {
        key: 'C',
        text: 'Membagikan ulang tangkapan layar unggahan tersebut ke grup lain agar semakin banyak yang tersulut.'
      },
      {
        key: 'D',
        text: 'Melarang seluruh diskusi bertema sosial dan budaya di grup tanpa terkecuali.'
      }
    ],
    correctIndex: 1,
    explanation:
      'Sila ke-1 menekankan toleransi aktif dan penghormatan atas kebebasan berkeyakinan. Menegur secara santun sambil menjaga ruang publik tetap inklusif mencerminkan kedewasaan spiritual dan moral.'
  },
  {
    id: 'q-sila-2',
    sila: 2,
    silaLabel: 'Sila ke-2 · Kemanusiaan yang Adil dan Beradab',
    question:
      'Di media sosial, seorang pelajar menjadi sasaran perundungan massal dan penyebaran data pribadi (doxing) akibat kesalahpahaman kecil. Tindakan yang mencerminkan Sila ke-2 adalah...',
    options: [
      {
        key: 'A',
        text: 'Melaporkan unggahan pelanggaran privasi tersebut ke platform, tidak menyebarkannya, serta mengajak warganet menghentikan perundungan.'
      },
      {
        key: 'B',
        text: 'Menyimpan data pribadi pelajar tersebut sebagai arsip pribadi tanpa melakukan apa pun.'
      },
      {
        key: 'C',
        text: 'Menulis komentar menghakimi karena menganggap korban layak menerima tekanan publik.'
      },
      {
        key: 'D',
        text: 'Membuat konten reaksi yang membesar-besarkan kesalahan korban demi interaksi tinggi.'
      }
    ],
    correctIndex: 0,
    explanation:
      'Kemanusiaan yang adil dan beradab menjunjung tinggi martabat dan hak privasi setiap individu. Melindungi korban dari perundungan siber adalah wujud nyata keberadaban di era digital.'
  },
  {
    id: 'q-sila-3',
    sila: 3,
    silaLabel: 'Sila ke-3 · Persatuan Indonesia',
    question:
      'Anda menerima pesan berantai yang membandingkan dan merendahkan budaya daerah tertentu dengan narasi provokatif tanpa sumber jelas. Langkah terbaik sesuai Sila ke-3 adalah...',
    options: [
      {
        key: 'A',
        text: 'Langsung meneruskan pesan ke grup keluarga dengan catatan "katanya benar".'
      },
      {
        key: 'B',
        text: 'Membuat balasan yang balik merendahkan daerah asal pengirim pesan.'
      },
      {
        key: 'C',
        text: 'Memverifikasi kebenaran informasi terlebih dahulu, memutus rantai penyebaran hoaks, dan meluruskan fakta secara objektif.'
      },
      {
        key: 'D',
        text: 'Menganggap perbedaan budaya selalu menjadi sumber konflik yang tak terhindarkan.'
      }
    ],
    correctIndex: 2,
    explanation:
      'Persatuan Indonesia dijaga melalui literasi informasi dan semangat Bhinneka Tunggal Ika. Memutus penyebaran hoaks bernuansa adu domba melindungi tenun kebangsaan dari polarisasi.'
  },
  {
    id: 'q-sila-4',
    sila: 4,
    silaLabel: 'Sila ke-4 · Kerakyatan & Musyawarah',
    question:
      'Dalam rapat daring karang taruna untuk menentukan program kerja tahunan, muncul dua usulan berbeda yang sama-sama memiliki pendukung kuat. Pendekatan sesuai Sila ke-4 adalah...',
    options: [
      {
        key: 'A',
        text: 'Memaksakan keputusan sepihak dari ketua tanpa mendengar pertimbangan anggota lain.'
      },
      {
        key: 'B',
        text: 'Meninggalkan rapat karena pendapat kelompok sendiri tidak langsung disetujui.'
      },
      {
        key: 'C',
        text: 'Menunda kegiatan selama setahun penuh agar tidak perlu mengambil keputusan.'
      },
      {
        key: 'D',
        text: 'Memfasilitasi dialog terbuka berbasis data manfaat bagi warga, lalu merumuskan titik temu mufakat yang dapat dijalankan bersama.'
      }
    ],
    correctIndex: 3,
    explanation:
      'Hikmat kebijaksanaan dalam permusyawaratan mengutamakan akal sehat, keterbukaan terhadap argumen semua pihak, dan tanggung jawab kolektif atas keputusan bersama.'
  },
  {
    id: 'q-sila-5',
    sila: 5,
    silaLabel: 'Sila ke-5 · Keadilan Sosial bagi Seluruh Rakyat',
    question:
      'Tim Anda merancang platform belajar daring gratis untuk pelajar SMA di seluruh Indonesia, namun sebagian wilayah memiliki koneksi internet terbatas. Solusi paling sesuai Sila ke-5 adalah...',
    options: [
      {
        key: 'A',
        text: 'Hanya merilis video beresolusi 4K agar tampilan terlihat mewah bagi pengguna kota besar.'
      },
      {
        key: 'B',
        text: 'Menyediakan versi materi ringan berbasis teks/PDF luring (offline) dan antarmuka aksesibel agar seluruh pelajar memperoleh kesempatan belajar setara.'
      },
      {
        key: 'C',
        text: 'Membatasi pendaftaran hanya bagi sekolah di pusat kota yang memiliki serat optik.'
      },
      {
        key: 'D',
        text: 'Mengenakan biaya langganan tinggi untuk fitur dasar agar jumlah pengguna berkurang.'
      }
    ],
    correctIndex: 1,
    explanation:
      'Keadilan sosial di era digital berarti meruntuhkan kesenjangan akses. Merancang teknologi yang ringan, inklusif, dan terjangkau memastikan kemajuan dirasakan merata dari Sabang hingga Merauke.'
  }
];

export const REFLECTION_TIERS = [
  {
    minScore: 80,
    rank: 'Penjaga Api Nusantara',
    summary:
      'Kepekaan kebangsaan dan literasi etika digital Anda sangat matang. Anda mampu menerjemahkan kelima nilai Pancasila menjadi keputusan nyata yang adil, inklusif, dan mempersatukan.',
    actionPrompt:
      'Terus jadilah teladan di lingkungan sekitar dan tuliskan praktik baik Anda di Dinding Aspirasi untuk menginspirasi warga Nusantara lainnya.'
  },
  {
    minScore: 60,
    rank: 'Penggerak Harmoni',
    summary:
      'Fondasi pemahaman Anda terhadap nilai-nilai Pancasila sudah kuat. Beberapa situasi dilematis hanya memerlukan sedikit pendalaman lagi agar keseimbangan antara empati, fakta, dan keadilan selalu terjaga.',
    actionPrompt:
      'Tinjau kembali sila yang bertanda "Perlu Refleksi" di bawah ini, lalu bagikan komitmen aksi nyata Anda di Dinding Aspirasi.'
  },
  {
    minScore: 0,
    rank: 'Penjelajah Nilai Pancasila',
    summary:
      'Setiap langkah belajar adalah awal perubahan. Skenario di atas menunjukkan bahwa Pancasila bukan sekadar hafalan, melainkan kompas praktis saat menghadapi tantangan sehari-hari.',
    actionPrompt:
      'Jelajahi kembali kartu "Eksplorasi 5 Sila Pancasila" di atas, ulangi kuis ini, dan rasakan perbedaannya!'
  }
];
