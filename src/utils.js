// Небольшие функции для работы с датами и выбора слов для задания

// Сегодняшняя дата в виде строки «2026-12-12» (по времени пользователя)
export function today() {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
}

// Дата, которая была n дней назад (для начальных слов)
export function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
}

// Сколько дней прошло от даты до сегодня
export function daysSince(date) {
  return Math.round((new Date(today()) - new Date(date)) / 86400000);
}

// Подпись для пользователя: «сегодня», «вчера», «5 дней назад»
export function lastSeenText(date) {
  if (!date) return 'ещё не повторяли';
  const n = daysSince(date);
  if (n === 0) return 'сегодня';
  if (n === 1) return 'вчера';
  return `${n} ${plural(n, 'день', 'дня', 'дней')} назад`;
}

// Склонение: 1 день, 2 дня, 5 дней
export function plural(n, one, few, many) {
  if (n % 10 === 1 && n % 100 !== 11) return one;
  if (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20)) return few;
  return many;
}

// Сколько слов в задании дня
export const TASK_SIZE = 5;

// Порядок «давно не повторял»: сначала слова со старой датой повтора.
// Слова, которые ещё ни разу не повторяли (lastSeen = null), идут первыми,
// а среди слов с одинаковой датой — сначала добавленные позже
export function byLastSeen(a, b) {
  return (a.lastSeen || '').localeCompare(b.lastSeen || '') || b.id - a.id;
}

// Слова для задания: невыученные, которые дольше всего не повторяли
export function pickTaskWords(words) {
  return words
    .filter((w) => !w.learned)
    .sort(byLastSeen)
    .slice(0, TASK_SIZE);
}
