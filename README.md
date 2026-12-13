# GARUDA — Ruang Digital Pancasila & Simfoni Nusantara

Website interaktif bertema **Pancasila Indonesia** dengan kanvas WebGL/GLSL 60fps, sistem token desain 3 lapis, Kuis Interaktif 5 Sila, Dinding Aspirasi dinamis berbasis **Google Spreadsheets**, dan 100% siap di-hosting gratis di **GitHub Pages**.

Dirancang oleh **Faozan, Mutia, & Shafiqa**.

---

## Struktur Proyek

```text
.
├── .nojekyll
├── index.html
├── README.md
├── css/
│   ├── tokens.css
│   └── styles.css
├── js/
│   ├── config.js
│   ├── app.js
│   ├── data/
│   │   ├── content.js
│   │   └── quizData.js
│   ├── modules/
│   │   └── quizController.js
│   ├── services/
│   │   └── sheetsService.js
│   └── webgl/
│       ├── heroCanvas.js
│       └── ambientShader.js
└── gas/
    └── Code.gs
```

---

## 1. Pengujian Lokal

Karena proyek menggunakan ES Modules (`type="module"`), jalankan server statis lokal:

```bash
npx serve .
# atau
python3 -m http.server 8080
```

Buka `http://localhost:8080` di browser. Secara default, Dinding Aspirasi berjalan dalam **Mode Demo Lokal** jika URL Google Apps Script belum diisi.

---

## 2. Menghubungkan Database Google Spreadsheets (Opsional / Produksi)

1. Buat Google Spreadsheet baru dengan nama tab `Aspirasi`.
2. Isi baris header `A1:G1`: `Timestamp | ID | Nama | Daerah | Sila | Komentar | Likes`.
3. Buka **Ekstensi → Apps Script**, tempel isi file `gas/Code.gs`, lalu simpan.
4. Klik **Terapkan (Deploy) → Deployment baru → Aplikasi Web**.
   - **Jalankan sebagai:** `Saya (Me)`
   - **Yang memiliki akses:** `Siapa saja (Anyone)`
5. Salin URL Web App (berakhiran `/exec`) lalu tempelkan ke `GAS_ENDPOINT_URL` di dalam `js/config.js`.

---

## 3. Deploy ke GitHub Pages

1. Ekstrak isi file ZIP ini ke root repository GitHub Anda.
2. Push seluruh file ke branch `main`.
3. Buka **Settings → Pages** di repository GitHub Anda.
4. Pada **Build and deployment → Source**, pilih **Deploy from a branch** → branch `main` → folder `/ (root)`, lalu klik **Save**.
