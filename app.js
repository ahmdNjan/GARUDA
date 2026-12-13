import {
  INDONESIA_FACTS,
  PANCASILA_TIMELINE,
  FIVE_SILAS,
  CREATOR_TEAM
} from './data/content.js';
import {
  loadAspirations,
  createAspiration,
  likeAspiration,
  getLikedIds
} from './services/sheetsService.js';
import { initHeroCanvas } from './webgl/heroCanvas.js';
import { initAmbientShader } from './webgl/ambientShader.js';
import { initPancasilaQuiz } from './modules/quizController.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

const appState = {
  aspirations: [],
  activeFilter: 'all',
  isSubmitting: false
};

/**
 * Helper aman untuk membuat elemen SVG vektor tanpa innerHTML.
 */
function createSvgIcon(pathD, className = 'icon') {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', className);

  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', pathD);
  path.setAttribute('fill', 'none');
  path.setAttribute('stroke', 'currentColor');
  path.setAttribute('stroke-width', '1.8');
  path.setAttribute('stroke-linecap', 'round');
  path.setAttribute('stroke-linejoin', 'round');

  svg.appendChild(path);
  return svg;
}

/**
 * Memformat tanggal ISO menjadi format Indonesia yang mudah dibaca.
 */
function formatRelativeDate(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Baru saja';

  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);
}

/**
 * 1. Render Fakta & Linimasa Mengenal Indonesia
 */
function renderIndonesiaSection() {
  const factsContainer = document.getElementById('indonesia-facts');
  const timelineContainer = document.getElementById('pancasila-timeline');

  if (factsContainer) {
    const frag = document.createDocumentFragment();
    INDONESIA_FACTS.forEach((fact) => {
      const card = document.createElement('article');
      card.className = 'glass-panel fact-card';
      card.setAttribute('role', 'listitem');

      const val = document.createElement('p');
      val.className = 'fact-value';
      val.textContent = fact.value;

      const label = document.createElement('h3');
      label.className = 'fact-label';
      label.textContent = fact.label;

      const desc = document.createElement('p');
      desc.className = 'fact-desc';
      desc.textContent = fact.desc;

      card.append(val, label, desc);
      frag.appendChild(card);
    });
    factsContainer.appendChild(frag);
  }

  if (timelineContainer) {
    const frag = document.createDocumentFragment();
    PANCASILA_TIMELINE.forEach((item) => {
      const li = document.createElement('li');
      li.className = 'timeline-item';

      const date = document.createElement('span');
      date.className = 'timeline-date';
      date.textContent = item.date;

      const title = document.createElement('h4');
      title.className = 'timeline-title';
      title.textContent = item.title;

      const desc = document.createElement('p');
      desc.className = 'timeline-desc';
      desc.textContent = item.desc;

      li.append(date, title, desc);
      frag.appendChild(li);
    });
    timelineContainer.appendChild(frag);
  }
}

/**
 * 2. Render Kartu Interaktif 5 Sila Pancasila
 */
function renderFiveSilas() {
  const container = document.getElementById('sila-cards');
  if (!container) return;

  const frag = document.createDocumentFragment();

  FIVE_SILAS.forEach((sila) => {
    const card = document.createElement('article');
    card.className = 'glass-panel sila-card';
    card.setAttribute('role', 'listitem');

    const top = document.createElement('div');
    top.className = 'sila-card-top';

    const emblem = document.createElement('div');
    emblem.className = 'sila-emblem';
    emblem.setAttribute('title', sila.symbolName);
    emblem.appendChild(createSvgIcon(sila.svgPath, ''));

    const badge = document.createElement('span');
    badge.className = 'sila-badge';
    badge.textContent = `${sila.shortLabel} · ${sila.symbolName}`;

    top.append(emblem, badge);

    const title = document.createElement('h3');
    title.className = 'sila-title';
    title.textContent = sila.title;

    const philosophy = document.createElement('p');
    philosophy.className = 'sila-philosophy';
    philosophy.textContent = sila.philosophy;

    const panelId = `sila-digital-${sila.number}`;
    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'sila-toggle';
    toggleBtn.setAttribute('aria-expanded', 'false');
    toggleBtn.setAttribute('aria-controls', panelId);

    const toggleText = document.createElement('span');
    toggleText.textContent = 'Penerapan di Era Digital';
    const chevron = createSvgIcon('M6 9l6 6 6-6', 'icon');
    toggleBtn.append(toggleText, chevron);

    const panel = document.createElement('div');
    panel.className = 'sila-digital-panel';
    panel.id = panelId;
    panel.hidden = true;

    const list = document.createElement('ul');
    list.className = 'sila-digital-list';
    sila.digitalPractices.forEach((practice) => {
      const li = document.createElement('li');
      li.textContent = practice;
      list.appendChild(li);
    });
    panel.appendChild(list);

    toggleBtn.addEventListener('click', () => {
      const isOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
      toggleBtn.setAttribute('aria-expanded', String(!isOpen));
      panel.hidden = isOpen;
      toggleText.textContent = isOpen ? 'Penerapan di Era Digital' : 'Tutup Penerapan Digital';
    });

    card.append(top, title, philosophy, toggleBtn, panel);
    frag.appendChild(card);
  });

  container.appendChild(frag);
}

/**
 * 3. Render Profil Tim Kreator (Faozan, Mutia, Shafiqa)
 */
function renderCreatorTeam() {
  const container = document.getElementById('team-grid');
  if (!container) return;

  const frag = document.createDocumentFragment();
  const externalArrowPath = 'M7 17L17 7M9 7h8v8';

  CREATOR_TEAM.forEach((member) => {
    const card = document.createElement('article');
    card.className = 'glass-panel creator-card';
    card.setAttribute('role', 'listitem');

    const header = document.createElement('div');
    header.className = 'creator-header';

    const avatar = document.createElement('div');
    avatar.className = 'creator-avatar';
    avatar.setAttribute('aria-hidden', 'true');
    avatar.textContent = member.initials;

    const meta = document.createElement('div');
    const name = document.createElement('h3');
    name.className = 'creator-name';
    name.textContent = member.name;

    const role = document.createElement('p');
    role.className = 'creator-role';
    role.textContent = member.role;

    meta.append(name, role);
    header.append(avatar, meta);

    const bio = document.createElement('p');
    bio.className = 'creator-bio';
    bio.textContent = member.bio;

    const linksWrap = document.createElement('div');
    linksWrap.className = 'creator-links';

    member.links.forEach((link) => {
      const a = document.createElement('a');
      a.className = 'social-link';
      a.href = link.url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.setAttribute('aria-label', `${link.label} milik ${member.name}`);

      const span = document.createElement('span');
      span.textContent = link.label;
      a.append(span, createSvgIcon(externalArrowPath, 'icon'));
      linksWrap.appendChild(a);
    });

    card.append(header, bio, linksWrap);
    frag.appendChild(card);
  });

  container.appendChild(frag);
}

/**
 * 4. Render Statistik Real-Time Distribusi 5 Sila
 */
function renderStats() {
  const barsContainer = document.getElementById('stats-bars');
  const totalEl = document.getElementById('stats-total');
  if (!barsContainer || !totalEl) return;

  const total = appState.aspirations.length;
  totalEl.textContent = `${total} Aspirasi`;

  const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  appState.aspirations.forEach((item) => {
    const key = Number(item.sila);
    if (counts[key] !== undefined) counts[key] += 1;
  });

  barsContainer.replaceChildren();
  const frag = document.createDocumentFragment();

  FIVE_SILAS.forEach((sila) => {
    const count = counts[sila.number] || 0;
    const pct = total > 0 ? Math.round((count / total) * 100) : 0;

    const row = document.createElement('div');
    row.className = 'stat-row';

    const meta = document.createElement('div');
    meta.className = 'stat-meta';

    const name = document.createElement('span');
    name.textContent = `${sila.shortLabel} (${sila.symbolName})`;

    const val = document.createElement('span');
    val.textContent = `${count} (${pct}%)`;

    meta.append(name, val);

    const track = document.createElement('div');
    track.className = 'stat-track';
    track.setAttribute('role', 'progressbar');
    track.setAttribute('aria-valuenow', String(pct));
    track.setAttribute('aria-valuemin', '0');
    track.setAttribute('aria-valuemax', '100');
    track.setAttribute('aria-label', `Distribusi ${sila.shortLabel}`);

    const fill = document.createElement('div');
    fill.className = 'stat-fill';
    fill.style.width = `${pct}%`;

    track.appendChild(fill);
    row.append(meta, track);
    frag.appendChild(row);
  });

  barsContainer.appendChild(frag);
}

/**
 * 5. Render Daftar Aspirasi (100% Aman XSS: Seluruh input user dirender via textContent)
 */
function renderAspirasiList() {
  const listContainer = document.getElementById('aspirasi-list');
  if (!listContainer) return;

  const likedIds = getLikedIds();
  const filtered =
    appState.activeFilter === 'all'
      ? appState.aspirations
      : appState.aspirations.filter((item) => String(item.sila) === appState.activeFilter);

  listContainer.replaceChildren();

  if (filtered.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'glass-panel empty-state';
    empty.textContent = 'Belum ada aspirasi untuk kategori Sila ini. Jadilah yang pertama menulis!';
    listContainer.appendChild(empty);
    return;
  }

  const frag = document.createDocumentFragment();
  const heartPath =
    'M12 20.5s-7.5-4.8-9.2-9.2C1.6 8 3.6 5 6.8 5c1.9 0 3.5 1 4.2 2.4C11.7 6 13.3 5 15.2 5c3.2 0 5.2 3 4 6.3-1.7 4.4-7.2 9.2-7.2 9.2z';

  filtered.forEach((item) => {
    const card = document.createElement('article');
    card.className = 'glass-panel aspirasi-card';

    const header = document.createElement('div');
    header.className = 'aspirasi-card-header';

    const authorBlock = document.createElement('div');
    const author = document.createElement('h4');
    author.className = 'aspirasi-author';
    author.textContent = item.nama;

    const region = document.createElement('p');
    region.className = 'aspirasi-region';
    region.textContent = item.daerah;

    authorBlock.append(author, region);

    const silaPill = document.createElement('span');
    silaPill.className = 'aspirasi-sila-pill';
    silaPill.textContent = `Sila ke-${item.sila}`;

    header.append(authorBlock, silaPill);

    const message = document.createElement('p');
    message.className = 'aspirasi-message';
    message.textContent = item.komentar;

    const footer = document.createElement('div');
    footer.className = 'aspirasi-card-footer';

    const timeEl = document.createElement('time');
    timeEl.className = 'aspirasi-time';
    timeEl.dateTime = item.timestamp;
    timeEl.textContent = formatRelativeDate(item.timestamp);

    const isLiked = likedIds.has(item.id);
    const likeBtn = document.createElement('button');
    likeBtn.type = 'button';
    likeBtn.className = 'btn-like';
    likeBtn.setAttribute('aria-pressed', String(isLiked));
    likeBtn.setAttribute('aria-label', `Dukung aspirasi dari ${item.nama}`);
    likeBtn.disabled = isLiked;

    const likeCount = document.createElement('span');
    likeCount.textContent = String(item.likes || 0);

    likeBtn.append(createSvgIcon(heartPath, 'icon'), likeCount);

    likeBtn.addEventListener('click', async () => {
      likeBtn.disabled = true;
      likeBtn.setAttribute('aria-pressed', 'true');
      likeCount.textContent = String((Number(item.likes) || 0) + 1);

      try {
        const res = await likeAspiration(item.id);
        if (res.list) {
          appState.aspirations = res.list;
          renderAspirasiList();
        }
      } catch {
        likeBtn.disabled = false;
        likeBtn.setAttribute('aria-pressed', 'false');
        likeCount.textContent = String(item.likes || 0);
      }
    });

    footer.append(timeEl, likeBtn);
    card.append(header, message, footer);
    frag.appendChild(card);
  });

  listContainer.appendChild(frag);
}

/**
 * Memperbarui indikator status sinkronisasi Google Sheets / Mode Demo.
 */
function updateSyncBadge(state, label) {
  const badge = document.getElementById('sync-status');
  const text = document.getElementById('sync-status-text');
  if (badge) badge.dataset.state = state;
  if (text) text.textContent = label;
}

/**
 * Memuat & menyinkronkan data aspirasi.
 */
async function syncAspirations(forceRefresh = false) {
  updateSyncBadge('syncing', 'Menyinkronkan data...');

  const result = await loadAspirations({
    forceRefresh,
    onRevalidated(freshData) {
      appState.aspirations = freshData;
      renderStats();
      renderAspirasiList();
      updateSyncBadge('live', 'Tersinkronisasi Google Sheets');
    }
  });

  appState.aspirations = result.data;
  renderStats();
  renderAspirasiList();

  if (result.source === 'live') {
    updateSyncBadge(
      'live',
      result.isStale ? 'Menyegarkan di latar belakang...' : 'Tersinkronisasi Google Sheets'
    );
  } else if (result.source === 'offline-cache') {
    updateSyncBadge('demo', 'Menampilkan Cache Lokal (Offline)');
  } else {
    updateSyncBadge('demo', 'Mode Demo Lokal (Siap Dihubungkan ke Sheets)');
  }
}

/**
 * Inisialisasi Form Aspirasi, Filter Sila, & Navigasi Mobile
 */
function bindInteractions() {
  // 1. Navigasi Mobile Aksesibel
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');

  if (navToggle && navMenu) {
    const closeMenu = () => {
      navMenu.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
    };

    navToggle.addEventListener('click', () => {
      const open = navMenu.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(open));
    });

    navMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });
  }

  // 2. Penghitung Karakter Komentar
  const textarea = document.getElementById('input-komentar');
  const counter = document.getElementById('char-counter');
  if (textarea && counter) {
    textarea.addEventListener('input', () => {
      counter.textContent = `${textarea.value.length}/400`;
    });
  }

  // 3. Submit Form Aspirasi
  const form = document.getElementById('aspirasi-form');
  const feedback = document.getElementById('form-feedback');
  const submitBtn = document.getElementById('btn-submit');

  if (form && feedback && submitBtn) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (appState.isSubmitting) return;

      const formData = new FormData(form);
      appState.isSubmitting = true;
      submitBtn.disabled = true;
      feedback.textContent = 'Mengirim aspirasi...';
      feedback.dataset.type = '';

      try {
        const res = await createAspiration({
          nama: String(formData.get('nama') || ''),
          daerah: String(formData.get('daerah') || ''),
          sila: String(formData.get('sila') || '3'),
          komentar: String(formData.get('komentar') || ''),
          hp: String(formData.get('hp') || '')
        });

        if (res.list) {
          appState.aspirations = res.list;
          renderStats();
          renderAspirasiList();
        }

        form.reset();
        if (counter) counter.textContent = '0/400';
        feedback.dataset.type = 'success';
        feedback.textContent =
          res.source === 'live'
            ? 'Terima kasih! Aspirasi Anda telah tersimpan di Google Sheets.'
            : 'Aspirasi Anda tampil di Dinding Aspirasi (Mode Demo Lokal).';
      } catch (err) {
        feedback.dataset.type = 'error';
        feedback.textContent = err.message || 'Gagal mengirim aspirasi.';
      } finally {
        appState.isSubmitting = false;
        submitBtn.disabled = false;
      }
    });
  }

  // 4. Filter Sila
  const filterWrap = document.getElementById('sila-filters');
  if (filterWrap) {
    filterWrap.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-filter]');
      if (!btn) return;

      appState.activeFilter = btn.dataset.filter;
      filterWrap.querySelectorAll('button[data-filter]').forEach((chip) => {
        const active = chip === btn;
        chip.classList.toggle('is-active', active);
        chip.setAttribute('aria-selected', String(active));
      });

      renderAspirasiList();
    });
  }

  // 5. Tombol Segarkan
  const refreshBtn = document.getElementById('btn-refresh');
  if (refreshBtn) {
    refreshBtn.addEventListener('click', () => syncAspirations(true));
  }
}

/**
 * Menghubungkan hasil Kuis Pancasila langsung ke form Dinding Aspirasi.
 */
function handleQuizReflectionShare({ score, rank, sila }) {
  const silaSelect = document.getElementById('input-sila');
  const komentarInput = document.getElementById('input-komentar');
  const charCounter = document.getElementById('char-counter');
  const aspirasiSection = document.getElementById('dinding-aspirasi');

  if (silaSelect) {
    silaSelect.value = String(sila);
  }

  if (komentarInput && komentarInput.value.trim() === '') {
    const starterText = `Setelah menyelesaikan Kuis Pancasila (${rank}, skor ${score}/100), refleksi saya untuk Sila ke-${sila} adalah: `;
    komentarInput.value = starterText;
    if (charCounter) {
      charCounter.textContent = `${starterText.length}/400`;
    }
  }

  if (aspirasiSection) {
    aspirasiSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  if (komentarInput) {
    setTimeout(() => {
      komentarInput.focus();
      komentarInput.setSelectionRange(komentarInput.value.length, komentarInput.value.length);
    }, 450);
  }
}

/**
 * Bootstrap Aplikasi & Pembersihan GPU saat meninggalkan halaman
 */
function initApp() {
  renderIndonesiaSection();
  renderFiveSilas();
  initPancasilaQuiz({
    container: document.getElementById('quiz-app'),
    bestScoreEl: document.getElementById('quiz-best-score'),
    onShareReflection: handleQuizReflectionShare
  });
  renderCreatorTeam();
  bindInteractions();
  syncAspirations(false);

  const webglControllers = [];

  try {
    const heroEl = document.getElementById('hero-webgl-container');
    if (heroEl) webglControllers.push(initHeroCanvas(heroEl));

    const ambientEl = document.getElementById('ambient-shader-container');
    if (ambientEl) webglControllers.push(initAmbientShader(ambientEl));
  } catch (err) {
    // Graceful degradation: seluruh UI tetap berfungsi penuh meski WebGL nonaktif
    console.warn('WebGL dinonaktifkan pada perangkat ini:', err);
  }

  window.addEventListener('pagehide', () => {
    webglControllers.forEach((ctrl) => ctrl.destroy());
  });
}

document.addEventListener('DOMContentLoaded', initApp);
