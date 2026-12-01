import {
  getUsers,
  saveUsers,
  getCurrentUser,
  setCurrentUser,
  clearCurrentUser,
  hashPasswordSync,
  createUserId,
} from '../src/data/auth.js';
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

describe('auth.js', () => {
  beforeEach(() => {
    global.localStorage = createLocalStorageMock();
  });

  test('возвращает пустой список пользователей, если хранилище пустое', () => {
    expect(getUsers()).toEqual([]);
  });

  test('сохраняет и читает список пользователей', () => {
    saveUsers(sampleUsers);
    expect(getUsers()).toEqual(sampleUsers);
  });

  test('устанавливает, возвращает и очищает текущего пользователя', () => {
    expect(getCurrentUser()).toBeNull();

    setCurrentUser(sampleUsers[0]);
    expect(getCurrentUser()).toEqual({
      id: sampleUsers[0].id,
      username: sampleUsers[0].username,
    });

    clearCurrentUser();
    expect(getCurrentUser()).toBeNull();
  });

  test('хэширует пароль детерминированно в 8-символьную hex-строку', () => {
    const first = hashPasswordSync('secret123');
    const second = hashPasswordSync('secret123');
    const different = hashPasswordSync('secret124');

    expect(first).toBe(second);
    expect(first).not.toBe(different);
    expect(first).toMatch(/^[0-9a-f]{8}$/);
  });

  test('генерирует уникальные идентификаторы пользователей', () => {
    const id1 = createUserId();
    const id2 = createUserId();

    expect(id1).toMatch(/^user_/);
    expect(id1).not.toBe(id2);
  });
});