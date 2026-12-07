const shuffleArray = (items) => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const shuffleQuestionOptions = (questionItem) => {
  const indexedOptions = questionItem.options.map((text, index) => ({
    text,
    isCorrect: index === questionItem.correctIndex,
  }));

  const shuffled = shuffleArray(indexedOptions);

  return {
    ...questionItem,
    options: shuffled.map((opt) => opt.text),
    correctIndex: shuffled.findIndex((opt) => opt.isCorrect),
  };
};

export const buildSessionQuestions = (pool, limit) => {
  if (!Array.isArray(pool) || pool.length === 0 || limit <= 0) {
    return [];
  }

  const selectedQuestions = [];

  while (selectedQuestions.length < limit) {
    const shuffledPool = shuffleArray(pool);
    const remaining = limit - selectedQuestions.length;
    selectedQuestions.push(...shuffledPool.slice(0, remaining));
  }

  return selectedQuestions.map((item, sessionIndex) => ({
    ...shuffleQuestionOptions(item),
    sessionIndex,
  }));
};