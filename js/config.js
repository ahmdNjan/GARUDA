/**
 * Konfigurasi Aplikasi, Endpoint Serverless Google Sheets, Cache TTL, & Fallback Demo
 */
export const APP_CONFIG = {
  // Tempel URL Web App Google Apps Script (berakhiran /exec) setelah deploy.
  // Biarkan kosong '' untuk menguji langsung dengan Mode Demo Lokal.
  GAS_ENDPOINT_URL: 'https://script.google.com/macros/s/AKfycbz82MEOqVGIjekiat5AjSWqRnUWQMJlxuqNzKUqrD9PYikbrPItZB4ZrvfJN-NzhGHO/exec',

  // Konfigurasi Stale-While-Revalidate Cache (120 detik)
  CACHE_STORAGE_KEY: 'garuda_aspirasi_cache_v1',
  CACHE_TTL_MS: 120 * 1000,

  // Pelacakan Like & Rate-Limiting sisi klien (30 detik antar-kirim)
  LIKED_STORAGE_KEY: 'garuda_aspirasi_liked_v1',
  RATE_LIMIT_KEY: 'garuda_last_submit_v1',
  SUBMIT_COOLDOWN_MS: 30 * 1000
};

/**
 * Fallback Demo Data: aktif otomatis saat GAS_ENDPOINT_URL belum diisi.
 */
export const FALLBACK_DEMO_DATA = [
  {
    timestamp: '2026-08-17T08:15:00.000Z',
    id: 'demo_001',
    nama: 'Bima Sakti',
    daerah: 'Yogyakarta, DIY',
    sila: 3,
    komentar:
      'Persatuan di era digital dimulai dari hal sederhana: memeriksa kebenaran informasi sebelum membagikan ulang agar ruang siber tetap rukun.',
    likes: 24
  },
  {
    timestamp: '2026-08-17T06:40:00.000Z',
    id: 'demo_002',
    nama: 'Siti Rahmawati',
    daerah: 'Medan, Sumatera Utara',
    sila: 1,
    komentar:
      'Toleransi antarumat beragama adalah warisan paling indah dari para pendiri bangsa. Saling menghormati ibadah sesama membawa kedamaian.',
    likes: 19
  },
  {
    timestamp: '2026-08-16T14:22:00.000Z',
    id: 'demo_003',
    nama: 'Yohanes Kambu',
    daerah: 'Jayapura, Papua',
    sila: 5,
    komentar:
      'Akses pendidikan digital yang merata dari Sabang hingga Merauke adalah wujud nyata keadilan sosial bagi generasi penerus Indonesia.',
    likes: 31
  },
  {
    timestamp: '2026-08-16T09:10:00.000Z',
    id: 'demo_004',
    nama: 'Ni Luh Putu Lestari',
    daerah: 'Denpasar, Bali',
    sila: 2,
    komentar:
      'Empati dan adab bermedia sosial mencerminkan kemanusiaan yang beradab. Mari bangun ekosistem diskusi yang sehat tanpa perundungan.',
    likes: 16
  },
  {
    timestamp: '2026-08-15T19:05:00.000Z',
    id: 'demo_005',
    nama: 'Hendra Wijaya',
    daerah: 'Makassar, Sulawesi Selatan',
    sila: 4,
    komentar:
      'Musyawarah bukan tentang siapa yang paling keras suaranya, melainkan bagaimana setiap aspirasi didengar demi mufakat bersama.',
    likes: 14
  }
];
