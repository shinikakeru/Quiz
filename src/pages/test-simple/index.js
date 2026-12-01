import { initQuizPage } from '../../data/quiz-engine.js';
import { OGE_QUESTIONS } from '../../data/oge-info.js';

initQuizPage({
  mode: 'simple',
  questionsPool: OGE_QUESTIONS,
  totalQuestions: 20,
});