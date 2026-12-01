import { getBestScore, saveBestScore } from '../src/data/records.js';
import { setCurrentUser, clearCurrentUser } from '../src/data/auth.js';
import { sampleUsers } from '../__fixtures__/quizFixtures.js';

const createLocalStorageMock = () => {
  let store = {};
  return {
    getItem: (key) => (Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null),
    setItem: (key, value) => {
      store[key] = String(value);
    },
    removeItem: (key) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
  };
};

describe('records.js', () => {
  beforeEach(() => {
    global.localStorage = createLocalStorageMock();
  });

  test('хранит раздельные рекорды для simple и hard тестов', () => {
    setCurrentUser(sampleUsers[0]);

    const simpleRes = saveBestScore('simple', 12);
    const hardRes = saveBestScore('hard', 6);

    expect(simpleRes).toEqual({ bestScore: 12, isNewRecord: true });
    expect(hardRes).toEqual({ bestScore: 6, isNewRecord: true });
    expect(getBestScore('simple')).toBe(12);
    expect(getBestScore('hard')).toBe(6);
  });

  test('не перезаписывает рекорд более низким результатом', () => {
    setCurrentUser(sampleUsers[0]);
    saveBestScore('simple', 15);

    const attempt = saveBestScore('simple', 9);
    expect(attempt).toEqual({ bestScore: 15, isNewRecord: false });
    expect(getBestScore('simple')).toBe(15);
  });

  test('сохраняет рекорд пользователя после выхода и повторного входа', () => {
    setCurrentUser(sampleUsers[0]);
    saveBestScore('simple', 10);

    clearCurrentUser();
    expect(getBestScore('simple')).toBe(0);

    setCurrentUser(sampleUsers[0]);
    expect(getBestScore('simple')).toBe(10);
  });

  test('разделяет рекорды между разными аккаунтами', () => {
    setCurrentUser(sampleUsers[0]);
    saveBestScore('simple', 14);

    setCurrentUser(sampleUsers[1]);
    expect(getBestScore('simple')).toBe(0);
    saveBestScore('simple', 4);

    setCurrentUser(sampleUsers[0]);
    expect(getBestScore('simple')).toBe(14);
  });
});