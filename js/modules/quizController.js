import {
  QUIZ_QUESTIONS,
  REFLECTION_TIERS,
  QUIZ_STORAGE_KEY
} from '../data/quizData.js';

/**
 * Membaca dan menyimpan skor terbaik secara aman di localStorage.
 */
function readBestScore() {
  try {
    const raw = localStorage.getItem(QUIZ_STORAGE_KEY);
    if (raw === null) return null;
    const num = Number(raw);
    return Number.isFinite(num) ? num : null;
  } catch {
    return null;
  }
}

function saveBestScore(score) {
  try {
    const prev = readBestScore();
    if (prev === null || score > prev) {
      localStorage.setItem(QUIZ_STORAGE_KEY, String(score));
      return score;
    }
    return prev;
  } catch {
    return score;
  }
}

/**
 * Menginisialisasi Kuis Interaktif 5 Sila Pancasila lengkap dengan skor,
 * peta refleksi per sila, dan tombol aksi terpadu menuju Dinding Aspirasi.
 */
export function initPancasilaQuiz({ container, bestScoreEl, onShareReflection }) {
  if (!container) return;

  const state = {
    currentIndex: 0,
    selectedOption: null,
    isAnswered: false,
    answers: [] // { sila, silaLabel, isCorrect }
  };

  function updateBestBadge() {
    if (!bestScoreEl) return;
    const best = readBestScore();
    bestScoreEl.textContent = best !== null ? `${best} / 100` : 'Belum ada';
  }

  function resetQuiz() {
    state.currentIndex = 0;
    state.selectedOption = null;
    state.isAnswered = false;
    state.answers = [];
    renderQuestion();
  }

  function selectOption(optionIndex) {
    if (state.isAnswered) return;

    const currentQ = QUIZ_QUESTIONS[state.currentIndex];
    const isCorrect = optionIndex === currentQ.correctIndex;

    state.selectedOption = optionIndex;
    state.isAnswered = true;
    state.answers.push({
      sila: currentQ.sila,
      silaLabel: currentQ.silaLabel,
      isCorrect
    });

    renderQuestion();
  }

  function goToNext() {
    if (state.currentIndex < QUIZ_QUESTIONS.length - 1) {
      state.currentIndex += 1;
      state.selectedOption = null;
      state.isAnswered = false;
      renderQuestion();
    } else {
      renderResult();
    }
  }

  /**
   * Merender layar pertanyaan aktif (100% DOM aman tanpa innerHTML).
   */
  function renderQuestion() {
    const total = QUIZ_QUESTIONS.length;
    const q = QUIZ_QUESTIONS[state.currentIndex];
    const progressPct = Math.round(
      ((state.currentIndex + (state.isAnswered ? 1 : 0)) / total) * 100
    );

    container.replaceChildren();

    // 1. Header Progres Kuis
    const topbar = document.createElement('div');
    topbar.className = 'quiz-topbar';

    const metaRow = document.createElement('div');
    metaRow.className = 'quiz-meta-row';

    const stepLabel = document.createElement('span');
    stepLabel.className = 'quiz-step-label';
    stepLabel.textContent = `Skenario ${state.currentIndex + 1} dari ${total}`;

    const silaTag = document.createElement('span');
    silaTag.className = 'quiz-sila-tag';
    silaTag.textContent = q.silaLabel;

    metaRow.append(stepLabel, silaTag);

    const progressTrack = document.createElement('div');
    progressTrack.className = 'quiz-progress-track';
    progressTrack.setAttribute('role', 'progressbar');
    progressTrack.setAttribute('aria-label', 'Progres Kuis Pancasila');
    progressTrack.setAttribute('aria-valuemin', '0');
    progressTrack.setAttribute('aria-valuemax', '100');
    progressTrack.setAttribute('aria-valuenow', String(progressPct));

    const progressFill = document.createElement('div');
    progressFill.className = 'quiz-progress-fill';
    progressFill.style.width = `${progressPct}%`;
    progressTrack.appendChild(progressFill);

    topbar.append(metaRow, progressTrack);

    // 2. Fieldset Pertanyaan & Opsi
    const fieldset = document.createElement('fieldset');
    fieldset.className = 'quiz-scenario-fieldset';

    const legend = document.createElement('legend');
    legend.className = 'quiz-question';
    legend.textContent = q.question;

    const optionsWrap = document.createElement('div');
    optionsWrap.className = 'quiz-options';

    q.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz-option-btn';
      btn.disabled = state.isAnswered;
      btn.setAttribute('aria-pressed', String(state.selectedOption === idx));

      if (state.isAnswered) {
        if (idx === q.correctIndex) {
          btn.classList.add('is-correct');
        } else if (idx === state.selectedOption) {
          btn.classList.add('is-wrong');
        }
      }

      const keyBadge = document.createElement('span');
      keyBadge.className = 'quiz-option-key';
      keyBadge.setAttribute('aria-hidden', 'true');
      keyBadge.textContent = opt.key;

      const textSpan = document.createElement('span');
      textSpan.className = 'quiz-option-text';
      textSpan.textContent = opt.text;

      btn.append(keyBadge, textSpan);
      btn.addEventListener('click', () => selectOption(idx));
      optionsWrap.appendChild(btn);
    });

    fieldset.append(legend, optionsWrap);
    container.append(topbar, fieldset);

    // 3. Feedback Instan & Tombol Lanjut setelah menjawab
    if (state.isAnswered) {
      const isCorrect = state.selectedOption === q.correctIndex;

      const feedbackBox = document.createElement('div');
      feedbackBox.className = 'quiz-feedback-box';
      feedbackBox.dataset.result = isCorrect ? 'correct' : 'wrong';
      feedbackBox.setAttribute('role', 'status');

      const fbTitle = document.createElement('p');
      fbTitle.className = 'quiz-feedback-title';
      fbTitle.textContent = isCorrect
        ? 'Tepat Sekali! Pilihan Anda selaras dengan nilai Pancasila.'
        : `Belum Tepat — Jawaban selaras adalah opsi ${q.options[q.correctIndex].key}.`;

      const fbText = document.createElement('p');
      fbText.className = 'quiz-feedback-text';
      fbText.textContent = q.explanation;

      feedbackBox.append(fbTitle, fbText);

      const footerActions = document.createElement('div');
      footerActions.className = 'quiz-footer-actions';

      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'btn btn-primary';
      nextBtn.textContent =
        state.currentIndex === total - 1
          ? 'Lihat Skor & Refleksi Akhir'
          : 'Lanjut ke Skenario Berikutnya';

      nextBtn.addEventListener('click', goToNext);
      footerActions.appendChild(nextBtn);

      container.append(feedbackBox, footerActions);
      nextBtn.focus();
    }
  }

  /**
   * Merender layar Skor Akhir, Refleksi Kebangsaan, & Peta 5 Sila.
   */
  function renderResult() {
    const total = QUIZ_QUESTIONS.length;
    const correctCount = state.answers.filter((a) => a.isCorrect).length;
    const score = Math.round((correctCount / total) * 100);

    saveBestScore(score);
    updateBestBadge();

    const tier =
      REFLECTION_TIERS.find((t) => score >= t.minScore) ||
      REFLECTION_TIERS[REFLECTION_TIERS.length - 1];

    // Pilih Sila rekomendasi untuk pre-fill Dinding Aspirasi:
    // prioritaskan sila yang perlu refleksi, atau Sila 3 jika semua benar.
    const reviewItem = state.answers.find((a) => !a.isCorrect);
    const recommendedSila = reviewItem ? reviewItem.sila : 3;

    container.replaceChildren();

    // 1. Hero Skor
    const hero = document.createElement('div');
    hero.className = 'quiz-result-hero';

    const ring = document.createElement('div');
    ring.className = 'quiz-score-ring';

    const scoreNum = document.createElement('span');
    scoreNum.className = 'quiz-score-number';
    scoreNum.textContent = String(score);

    const scoreUnit = document.createElement('span');
    scoreUnit.className = 'quiz-score-unit';
    scoreUnit.textContent = `${correctCount}/${total} Benar`;

    ring.append(scoreNum, scoreUnit);

    const rankTitle = document.createElement('h3');
    rankTitle.className = 'quiz-rank-title';
    rankTitle.textContent = tier.rank;

    const summary = document.createElement('p');
    summary.className = 'quiz-context';
    summary.textContent = tier.summary;

    hero.append(ring, rankTitle, summary);

    // 2. Kartu Refleksi Personal
    const reflectionCard = document.createElement('div');
    reflectionCard.className = 'quiz-reflection-card';

    const refHeading = document.createElement('p');
    refHeading.className = 'quiz-reflection-heading';
    refHeading.textContent = 'Refleksi & Langkah Nyata';

    const refBody = document.createElement('p');
    refBody.className = 'quiz-feedback-text';
    refBody.textContent = tier.actionPrompt;

    reflectionCard.append(refHeading, refBody);

    // 3. Peta Penguasaan 5 Sila
    const breakdownGrid = document.createElement('div');
    breakdownGrid.className = 'quiz-breakdown-grid';
    breakdownGrid.setAttribute('aria-label', 'Ringkasan penguasaan per Sila');

    state.answers.forEach((ans) => {
      const item = document.createElement('div');
      item.className = 'quiz-breakdown-item';
      item.dataset.status = ans.isCorrect ? 'pass' : 'review';

      const silaName = document.createElement('span');
      silaName.className = 'quiz-breakdown-sila';
      silaName.textContent = `Sila ke-${ans.sila}`;

      const status = document.createElement('span');
      status.className = 'quiz-breakdown-status';
      status.textContent = ans.isCorrect ? 'Selaras' : 'Perlu Refleksi';

      item.append(silaName, status);
      breakdownGrid.appendChild(item);
    });

    // 4. Tombol Aksi
    const actions = document.createElement('div');
    actions.className = 'quiz-result-actions';

    const retryBtn = document.createElement('button');
    retryBtn.type = 'button';
    retryBtn.className = 'btn btn-ghost';
    retryBtn.textContent = 'Ulangi Kuis';
    retryBtn.addEventListener('click', resetQuiz);

    const shareBtn = document.createElement('button');
    shareBtn.type = 'button';
    shareBtn.className = 'btn btn-primary';
    shareBtn.textContent = `Tulis Refleksi Sila ke-${recommendedSila} di Dinding Aspirasi`;
    shareBtn.addEventListener('click', () => {
      if (typeof onShareReflection === 'function') {
        onShareReflection({ score, rank: tier.rank, sila: recommendedSila });
      }
    });

    actions.append(retryBtn, shareBtn);

    container.append(hero, reflectionCard, breakdownGrid, actions);
    shareBtn.focus();
  }

  updateBestBadge();
  renderQuestion();
}
