export const sampleUsers = [
  {
    id: 'user_100_abc',
    username: 'misha',
    email: 'misha@example.com',
    passwordHash: '12345678',
    createdAt: '2026-12-01T10:00:00.000Z',
  },
  {
    id: 'user_200_def',
    username: 'alex',
    email: 'alex@example.com',
    passwordHash: '87654321',
    createdAt: '2026-12-01T11:00:00.000Z',
  },
];

export const sampleSimpleQuestions = [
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
];

export const sampleHardQuestions = [
  {
    id: 101,
    question: 'Какова временная сложность бинарного поиска в отсортированном массиве длины n?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
    correctIndex: 1,
  },
];