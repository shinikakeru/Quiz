import { getBestScore, saveBestScore } from './records.js';
import { getCurrentUser } from './auth.js';

const PROGRESS_STORAGE_KEY = 'quiz_in_progress_v1';

const buildSessionQuestions = (pool, limit) => {
  if (!Array.isArray(pool) || pool.length === 0) return [];
  const session = [];
  for (let i = 0; i < limit; i += 1) {
    const item = pool[i % pool.length];
    session.push({ ...item, sessionIndex: i });
  }
  return session;
};

export const initQuizPage = ({ mode, questionsPool, totalQuestions = 20 }) => {
  const getProgressBucketKey = () => {
    const user = getCurrentUser?.();
    const playerId = user?.id ? String(user.id) : 'guest';
    return `${playerId}:${mode}`;
  };

  const readAllProgress = () => {
    try {
      const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  };

  const writeAllProgress = (data) => {
    localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(data));
  };

  const loadSavedProgress = () => {
    const all = readAllProgress();
    const saved = all[getProgressBucketKey()];
    if (!saved || !Array.isArray(saved.questions) || saved.questions.length === 0) {
      return null;
    }
    return saved;
  };

  const saveProgress = (stateObj) => {
    const all = readAllProgress();
    all[getProgressBucketKey()] = {
      questions: stateObj.questions,
      currentIndex: stateObj.currentIndex,
      score: stateObj.score,
      answered: stateObj.answered,
      updatedAt: Date.now(),
    };
    writeAllProgress(all);
  };

  const clearSavedProgress = () => {
    const all = readAllProgress();
    delete all[getProgressBucketKey()];
    writeAllProgress(all);
  };

  const dom = {
    questionCounter: document.querySelector('#question-counter'),
    currentScore: document.querySelector('#current-score'),
    bestScore: document.querySelector('#best-score'),
    progressBar: document.querySelector('#progress-bar'),
    questionCard: document.querySelector('#question-card'),
    questionText: document.querySelector('#question-text'),
    answersList: document.querySelector('#answers-list'),
    feedbackText: document.querySelector('#feedback-text'),
    nextBtn: document.querySelector('#next-btn'),
    exitBtn: document.querySelector('#exit-btn'),
    resultCard: document.querySelector('#result-card'),
    finalScore: document.querySelector('#final-score'),
    finalBest: document.querySelector('#final-best'),
    newRecordBadge: document.querySelector('#new-record-badge'),
    restartBtn: document.querySelector('#restart-btn'),
  };

  const state = {
    questions: [],
    currentIndex: 0,
    score: 0,
    bestScore: 0,
    answered: false,
  };

  const updateHud = () => {
    const displayNum = Math.min(state.currentIndex + 1, totalQuestions);
    dom.questionCounter.textContent = `Вопрос ${displayNum} из ${totalQuestions}`;
    dom.currentScore.textContent = `Счёт: ${state.score}`;
    dom.bestScore.textContent = `Рекорд: ${state.bestScore}`;
    dom.progressBar.style.width = `${(displayNum / totalQuestions) * 100}%`;
  };

  const handleAnswer = (selectedIdx, clickedBtn) => {
    if (state.answered) return;
    state.answered = true;

    const current = state.questions[state.currentIndex];
    const isCorrect = selectedIdx === current.correctIndex;
    const allButtons = dom.answersList.querySelectorAll('.quiz__option');

    allButtons.forEach((btn, idx) => {
      btn.disabled = true;
      if (idx === current.correctIndex) {
        btn.classList.add('is-correct');
      }
    });

    if (isCorrect) {
      state.score += 1;
      clickedBtn.classList.add('is-correct');
      dom.feedbackText.textContent = 'Верно!';
      dom.feedbackText.classList.add('is-correct');
    } else {
      clickedBtn.classList.add('is-wrong');
      dom.feedbackText.textContent = `Неверно. Правильный ответ: ${current.options[current.correctIndex]}`;
      dom.feedbackText.classList.add('is-wrong');
    }

    dom.currentScore.textContent = `Счёт: ${state.score}`;
    dom.nextBtn.disabled = false;
    dom.nextBtn.textContent = state.currentIndex + 1 === totalQuestions
      ? 'Завершить тест'
      : 'Следующий вопрос';

    saveProgress(state);
  };

  const renderQuestion = () => {
    const current = state.questions[state.currentIndex];
    if (!current) {
      dom.questionText.textContent = 'Нет доступных вопросов.';
      return;
    }

    dom.nextBtn.disabled = !state.answered;
    dom.nextBtn.textContent = state.currentIndex + 1 === totalQuestions
      ? 'Завершить тест'
      : 'Следующий вопрос';
    dom.feedbackText.textContent = '';
    dom.feedbackText.className = 'quiz__feedback';
    dom.questionText.textContent = current.question;
    dom.answersList.innerHTML = '';

    current.options.forEach((optionText, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz__option';
      btn.textContent = optionText;
      if (state.answered) {
        btn.disabled = true;
        if (idx === current.correctIndex) {
          btn.classList.add('is-correct');
        }
      } else {
        btn.addEventListener('click', () => handleAnswer(idx, btn));
      }
      dom.answersList.appendChild(btn);
    });

    updateHud();
  };

  const finishQuiz = () => {
    clearSavedProgress();

    const { bestScore, isNewRecord } = saveBestScore(mode, state.score);
    state.bestScore = bestScore;

    dom.bestScore.textContent = `Рекорд: ${state.bestScore}`;
    dom.progressBar.style.width = '100%';
    dom.questionCard.hidden = true;
    dom.resultCard.hidden = false;

    dom.finalScore.textContent = `Ваш результат: ${state.score} из ${totalQuestions}`;
    dom.finalBest.textContent = `Лучший результат (${mode === 'hard' ? 'Профильный' : 'Базовый'}): ${state.bestScore} из ${totalQuestions}`;
    dom.newRecordBadge.hidden = !isNewRecord;
  };

  const startFreshQuiz = () => {
    clearSavedProgress();
    state.score = 0;
    state.currentIndex = 0;
    state.answered = false;
    state.bestScore = getBestScore(mode);
    state.questions = buildSessionQuestions(questionsPool, totalQuestions);

    dom.resultCard.hidden = true;
    dom.questionCard.hidden = false;
    dom.nextBtn.textContent = 'Следующий вопрос';

    saveProgress(state);
    renderQuestion();
  };

  dom.nextBtn?.addEventListener('click', () => {
    if (!state.answered) return;

    if (state.currentIndex + 1 >= totalQuestions) {
      finishQuiz();
    } else {
      state.currentIndex += 1;
      state.answered = false;
      saveProgress(state);
      renderQuestion();
    }
  });

  dom.exitBtn?.addEventListener('click', () => {
    saveProgress(state);
    window.location.href = '../welcome-page/index.html';
  });

  dom.restartBtn?.addEventListener('click', startFreshQuiz);

  state.bestScore = getBestScore(mode);
  const saved = loadSavedProgress();

  if (saved) {
    state.questions = saved.questions;
    state.currentIndex = Math.min(Number(saved.currentIndex) || 0, totalQuestions - 1);
    state.score = Number(saved.score) || 0;
    state.answered = Boolean(saved.answered);
    dom.resultCard.hidden = true;
    dom.questionCard.hidden = false;
    renderQuestion();
  } else {
    startFreshQuiz();
  }
};