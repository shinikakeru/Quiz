import { getCurrentUser } from './auth.js';

const RECORDS_KEY = 'quiz_user_records';

const readRecords = () => {
  try {
    const raw = localStorage.getItem(RECORDS_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

const writeRecords = (records) => {
  localStorage.setItem(RECORDS_KEY, JSON.stringify(records));
}

const getPlayerKey = () => {
  const user = getCurrentUser();
  return user?.id ? String(user.id) : 'guest';
}

export const getBestScore = (mode) => {
  const records = readRecords();
  const value = records[getPlayerKey()]?.[mode];
  return Number.isFinite(Number(value)) && Number(value) >= 0 ? Number(value) : 0;
}

export const saveBestScore = (mode, score) => {
  const playerKey = getPlayerKey();
  const records = readRecords();
  const currentUserRecords = records[playerKey] || {};
  const prevBest = Number.isFinite(Number(currentUserRecords[mode]))
    ? Number(currentUserRecords[mode])
    : 0;

  const isNewRecord = score > prevBest;
  const bestScore = isNewRecord ? score : prevBest;

  records[playerKey] = {
    ...currentUserRecords,
    [mode]: bestScore,
  };
  writeRecords(records);

  return { bestScore, isNewRecord };
}