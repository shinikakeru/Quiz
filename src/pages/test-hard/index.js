import { initQuizPage } from '../../data/quiz-engine.js';
import { EGE_QUESTIONS } from '../../data/ege-info.js';

initQuizPage({
  mode: 'hard',
  questionsPool: EGE_QUESTIONS,
  totalQuestions: 20,
});