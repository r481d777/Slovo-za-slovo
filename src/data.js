import { daysAgo } from './utils.js';

// Начальные слова, чтобы словарь не был пустым при первом запуске.
// lastSeen — когда слово последний раз верно вспомнили в задании
export const initialWords = [
  { id: 1, term: 'luggage', translation: 'багаж', learned: false, lastSeen: daysAgo(9) },
  { id: 2, term: 'passport', translation: 'паспорт', learned: true, lastSeen: daysAgo(3) },
  { id: 3, term: 'journey', translation: 'путешествие, поездка', learned: false, lastSeen: daysAgo(6) },
  { id: 4, term: 'destination', translation: 'пункт назначения', learned: false, lastSeen: daysAgo(2) },
  { id: 5, term: 'colleague', translation: 'коллега', learned: true, lastSeen: daysAgo(4) },
  { id: 6, term: 'deadline', translation: 'крайний срок', learned: false, lastSeen: daysAgo(12) },
  { id: 7, term: 'salary', translation: 'зарплата', learned: false, lastSeen: daysAgo(1) },
  { id: 8, term: 'meeting', translation: 'встреча, совещание', learned: true, lastSeen: daysAgo(5) },
  { id: 9, term: 'recipe', translation: 'рецепт', learned: false, lastSeen: daysAgo(7) },
  { id: 10, term: 'delicious', translation: 'вкусный', learned: true, lastSeen: daysAgo(2) },
  { id: 11, term: 'flour', translation: 'мука', learned: false, lastSeen: daysAgo(15) },
  { id: 12, term: 'remember', translation: 'помнить, вспоминать', learned: false, lastSeen: daysAgo(3) },
  { id: 13, term: 'borrow', translation: 'брать взаймы', learned: false, lastSeen: null },
  { id: 14, term: 'neighbour', translation: 'сосед, соседка', learned: true, lastSeen: daysAgo(8) },
];

// Серия дней: сколько дней подряд выполнено задание и когда последний раз
export const initialStreak = { count: 0, lastDay: null };
