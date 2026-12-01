import { getBestScore, saveBestScore } from '../../data/records.js';

const MODE = 'simple';
const TOTAL_QUESTIONS = 20;

const QUESTIONS_POOL = [
  {
    id: 1,
    question: 'Чему равно 1101₂ в десятичной системе счисления?',
    options: ['11', '13', '14', '15'],
    correctIndex: 1,
  },
  {
    id: 2,
    question: 'Какой метод массива в JavaScript создаёт новый массив по результату коллбэка?',
    options: ['forEach', 'map', 'splice', 'push'],
    correctIndex: 1,
  },
  {
    id: 3,
    question: 'Сколько байт в одном килобайте при стандартном двоичном определении (1 КиБ)?',
    options: ['1000', '1024', '512', '2048'],
    correctIndex: 1,
  },
];

const buildSessionQuestions = (pool, limit) => {
  if (!Array.isArray(pool) || pool.length === 0) return [];
  const session = [];
  for (let i = 0; i < limit; i += 1) {
    const item = pool[i % pool.length];
    session.push({ ...item, sessionIndex: i });
  }
  return session;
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
  const displayNum = Math.min(state.currentIndex + 1, TOTAL_QUESTIONS);
  dom.questionCounter.textContent = `Вопрос ${displayNum} из ${TOTAL_QUESTIONS}`;
  dom.currentScore.textContent = `Счёт: ${state.score}`;
  dom.bestScore.textContent = `Рекорд: ${state.bestScore}`;
  dom.progressBar.style.width = `${(displayNum / TOTAL_QUESTIONS) * 100}%`;
};

const renderQuestion = () => {
  const current = state.questions[state.currentIndex];
  if (!current) {
    dom.questionText.textContent = 'Нет доступных вопросов.';
    return;
  }

  state.answered = false;
  dom.nextBtn.disabled = true;
  dom.feedbackText.textContent = '';
  dom.feedbackText.className = 'quiz__feedback';
  dom.questionText.textContent = current.question;
  dom.answersList.innerHTML = '';

  current.options.forEach((optionText, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'quiz__option';
    btn.textContent = optionText;
    btn.addEventListener('click', () => handleAnswer(idx, btn));
    dom.answersList.appendChild(btn);
  });

  updateHud();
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
  dom.nextBtn.textContent = state.currentIndex + 1 === TOTAL_QUESTIONS
    ? 'Завершить тест'
    : 'Следующий вопрос';
};

const finishQuiz = () => {
  const { bestScore, isNewRecord } = saveBestScore(MODE, state.score);
  state.bestScore = bestScore;

  dom.bestScore.textContent = `Рекорд: ${state.bestScore}`;
  dom.progressBar.style.width = '100%';
  dom.questionCard.hidden = true;
  dom.resultCard.hidden = false;

  dom.finalScore.textContent = `Ваш результат: ${state.score} из ${TOTAL_QUESTIONS}`;
  dom.finalBest.textContent = `Лучший результат (${MODE === 'hard' ? 'Профильный' : 'Базовый'}): ${state.bestScore} из ${TOTAL_QUESTIONS}`;
  dom.newRecordBadge.hidden = !isNewRecord;
};

const startQuiz = () => {
  state.score = 0;
  state.currentIndex = 0;
  state.answered = false;
  state.bestScore = getBestScore(MODE);
  state.questions = buildSessionQuestions(QUESTIONS_POOL, TOTAL_QUESTIONS);

  dom.resultCard.hidden = true;
  dom.questionCard.hidden = false;
  dom.nextBtn.textContent = 'Следующий вопрос';

  renderQuestion();
};

dom.nextBtn.addEventListener('click', () => {
  if (!state.answered) return;

  if (state.currentIndex + 1 >= TOTAL_QUESTIONS) {
    finishQuiz();
  } else {
    state.currentIndex += 1;
    renderQuestion();
  }
});

dom.restartBtn.addEventListener('click', startQuiz);

startQuiz();