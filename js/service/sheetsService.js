import { APP_CONFIG, FALLBACK_DEMO_DATA } from '../config.js';

/**
 * Membaca data cache dari localStorage secara aman.
 */
function readCache() {
  try {
    const raw = localStorage.getItem(APP_CONFIG.CACHE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.data)) return null;
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Menyimpan data ke localStorage bersama timestamp untuk perhitungan TTL.
 */
function writeCache(data, source = 'live') {
  try {
    localStorage.setItem(
      APP_CONFIG.CACHE_STORAGE_KEY,
      JSON.stringify({
        data,
        source,
        updatedAt: Date.now()
      })
    );
  } catch {
    // Abaikan jika private mode atau kuota storage penuh
  }
}

/**
 * Mengelola daftar ID aspirasi yang sudah disukai pengguna di browser ini.
 */
export function getLikedIds() {
  try {
    const raw = localStorage.getItem(APP_CONFIG.LIKED_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

function saveLikedIds(likedSet) {
  try {
    localStorage.setItem(APP_CONFIG.LIKED_STORAGE_KEY, JSON.stringify([...likedSet]));
  } catch {
    // Abaikan error storage
  }
}

/**
 * Memeriksa apakah endpoint Google Apps Script sudah dikonfigurasi.
 */
export function isLiveMode() {
  return Boolean(
    APP_CONFIG.GAS_ENDPOINT_URL &&
      APP_CONFIG.GAS_ENDPOINT_URL.startsWith('https://script.google.com/')
  );
}

/**
 * Memeriksa rate-limiting sisi klien untuk mencegah spam pengiriman beruntun.
 */
export function getRemainingCooldownSec() {
  try {
    const last = Number(localStorage.getItem(APP_CONFIG.RATE_LIMIT_KEY) || 0);
    const elapsed = Date.now() - last;
    if (elapsed < APP_CONFIG.SUBMIT_COOLDOWN_MS) {
      return Math.ceil((APP_CONFIG.SUBMIT_COOLDOWN_MS - elapsed) / 1000);
    }
    return 0;
  } catch {
    return 0;
  }
}

function markSubmittedNow() {
  try {
    localStorage.setItem(APP_CONFIG.RATE_LIMIT_KEY, String(Date.now()));
  } catch {
    // Abaikan error storage
  }
}

/**
 * Mengambil data terbaru dari Google Apps Script (doGet).
 */
async function fetchFromRemote() {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  try {
    const response = await fetch(APP_CONFIG.GAS_ENDPOINT_URL, {
      method: 'GET',
      signal: controller.signal
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const result = await response.json();
    if (result.status !== 'ok' || !Array.isArray(result.data)) {
      throw new Error(result.message || 'Format respons tidak valid.');
    }

    writeCache(result.data, 'live');
    return result.data;
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Pola Stale-While-Revalidate (TTL 120 detik):
 * 1. Mengembalikan data cache seketika agar tampilan instan (0ms blocking).
 * 2. Jika cache kedaluwarsa atau forceRefresh=true, menyinkronkan data baru di latar belakang.
 */
export async function loadAspirations({ forceRefresh = false, onRevalidated } = {}) {
  const cached = readCache();

  // Mode Demo Lokal jika URL Apps Script belum diisi
  if (!isLiveMode()) {
    const demoData = cached && cached.data.length > 0 ? cached.data : [...FALLBACK_DEMO_DATA];
    if (!cached) {
      writeCache(demoData, 'demo');
    }
    return {
      data: demoData,
      source: 'demo',
      isStale: false
    };
  }

  const now = Date.now();
  const hasCache = Boolean(cached && cached.source === 'live');
  const isFresh = hasCache && now - cached.updatedAt < APP_CONFIG.CACHE_TTL_MS;

  if (hasCache && !forceRefresh) {
    if (!isFresh) {
      // Stale-While-Revalidate: tampilkan data lama dulu, fetch di latar belakang
      fetchFromRemote()
        .then((freshData) => {
          if (typeof onRevalidated === 'function') {
            onRevalidated(freshData, { source: 'live', revalidated: true });
          }
        })
        .catch(() => {
          // Pertahankan cache lokal bila jaringan terputus
        });
    }

    return {
      data: cached.data,
      source: 'live',
      isStale: !isFresh
    };
  }

  // Belum ada cache atau user klik Segarkan
  try {
    const freshData = await fetchFromRemote();
    return {
      data: freshData,
      source: 'live',
      isStale: false
    };
  } catch (err) {
    if (cached) {
      return {
        data: cached.data,
        source: 'offline-cache',
        isStale: true,
        error: err.message
      };
    }

    return {
      data: [...FALLBACK_DEMO_DATA],
      source: 'demo',
      isStale: true,
      error: err.message
    };
  }
}

/**
 * Mengirim aspirasi baru dengan Optimistic UI & proteksi anti-spam.
 */
export async function createAspiration({ nama, daerah, sila, komentar, hp }) {
  // Deteksi Honeypot
  if (hp && hp.trim() !== '') {
    return { ignored: true };
  }

  const cooldown = getRemainingCooldownSec();
  if (cooldown > 0) {
    throw new Error(`Mohon tunggu ${cooldown} detik sebelum mengirim aspirasi berikutnya.`);
  }

  const cleanNama = nama.trim();
  const cleanDaerah = daerah.trim();
  const cleanKomentar = komentar.trim();
  const cleanSila = Number(sila);

  if (cleanNama.length < 2) throw new Error('Nama minimal terdiri dari 2 karakter.');
  if (cleanDaerah.length < 2) throw new Error('Asal kota atau provinsi wajib diisi.');
  if (cleanKomentar.length < 5) throw new Error('Aspirasi minimal terdiri dari 5 karakter.');
  if (cleanSila < 1 || cleanSila > 5) throw new Error('Pilih Sila Pancasila antara 1 hingga 5.');

  const optimisticItem = {
    timestamp: new Date().toISOString(),
    id: `asp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
    nama: cleanNama,
    daerah: cleanDaerah,
    sila: cleanSila,
    komentar: cleanKomentar,
    likes: 0
  };

  // Update cache lokal secara optimis
  const currentCache = readCache();
  const currentList = currentCache ? currentCache.data : [...FALLBACK_DEMO_DATA];
  const updatedList = [optimisticItem, ...currentList];
  writeCache(updatedList, isLiveMode() ? 'live' : 'demo');
  markSubmittedNow();

  // Jika Mode Demo Lokal, selesai tanpa network call
  if (!isLiveMode()) {
    return {
      item: optimisticItem,
      list: updatedList,
      source: 'demo'
    };
  }

  // Kirim ke Google Apps Script (Content-Type text/plain agar bebas CORS preflight)
  const response = await fetch(APP_CONFIG.GAS_ENDPOINT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({
      action: 'create',
      id: optimisticItem.id,
      nama: cleanNama,
      daerah: cleanDaerah,
      sila: cleanSila,
      komentar: cleanKomentar,
      hp: ''
    })
  });

  if (!response.ok) {
    // Rollback cache jika gagal
    writeCache(currentList, 'live');
    throw new Error('Gagal mengirim aspirasi ke Google Sheets. Periksa koneksi Anda.');
  }

  const result = await response.json();
  if (result.status !== 'ok') {
    writeCache(currentList, 'live');
    throw new Error(result.message || 'Server menolak data aspirasi.');
  }

  return {
    item: result.item || optimisticItem,
    list: updatedList,
    source: 'live'
  };
}

/**
 * Memberikan Like pada sebuah aspirasi dengan Optimistic UI.
 */
export async function likeAspiration(id) {
  const likedSet = getLikedIds();
  if (likedSet.has(id)) {
    return { alreadyLiked: true };
  }

  const currentCache = readCache();
  const currentList = currentCache ? [...currentCache.data] : [...FALLBACK_DEMO_DATA];
  const targetIndex = currentList.findIndex((item) => item.id === id);

  if (targetIndex === -1) {
    throw new Error('Aspirasi tidak ditemukan.');
  }

  const prevLikes = Number(currentList[targetIndex].likes) || 0;
  currentList[targetIndex] = {
    ...currentList[targetIndex],
    likes: prevLikes + 1
  };

  likedSet.add(id);
  saveLikedIds(likedSet);
  writeCache(currentList, isLiveMode() ? 'live' : 'demo');

  if (!isLiveMode()) {
    return {
      id,
      likes: prevLikes + 1,
      list: currentList
    };
  }

  try {
    const response = await fetch(APP_CONFIG.GAS_ENDPOINT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'like', id })
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const result = await response.json();
    if (result.status === 'ok' && typeof result.likes === 'number') {
      currentList[targetIndex].likes = result.likes;
      writeCache(currentList, 'live');
    }

    return {
      id,
      likes: currentList[targetIndex].likes,
      list: currentList
    };
  } catch (err) {
    // Rollback apabila sinkronisasi server gagal
    currentList[targetIndex].likes = prevLikes;
    likedSet.delete(id);
    saveLikedIds(likedSet);
    writeCache(currentList, 'live');
    throw err;
  }
}
