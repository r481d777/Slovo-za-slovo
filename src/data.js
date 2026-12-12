// Начальные слова, чтобы словарь не был пустым при первом запуске
export const TOPICS = ['Путешествия', 'Работа', 'Еда', 'Повседневное'];

export const initialWords = [
  { id: 1, term: 'luggage', translation: 'багаж', topic: 'Путешествия', learned: false },
  { id: 2, term: 'passport', translation: 'паспорт', topic: 'Путешествия', learned: true },
  { id: 3, term: 'journey', translation: 'путешествие, поездка', topic: 'Путешествия', learned: false },
  { id: 4, term: 'destination', translation: 'пункт назначения', topic: 'Путешествия', learned: false },
  { id: 5, term: 'colleague', translation: 'коллега', topic: 'Работа', learned: true },
  { id: 6, term: 'deadline', translation: 'крайний срок', topic: 'Работа', learned: false },
  { id: 7, term: 'salary', translation: 'зарплата', topic: 'Работа', learned: false },
  { id: 8, term: 'meeting', translation: 'встреча, совещание', topic: 'Работа', learned: true },
  { id: 9, term: 'recipe', translation: 'рецепт', topic: 'Еда', learned: false },
  { id: 10, term: 'delicious', translation: 'вкусный', topic: 'Еда', learned: true },
  { id: 11, term: 'flour', translation: 'мука', topic: 'Еда', learned: false },
  { id: 12, term: 'remember', translation: 'помнить, вспоминать', topic: 'Повседневное', learned: false },
  { id: 13, term: 'borrow', translation: 'брать взаймы', topic: 'Повседневное', learned: false },
  { id: 14, term: 'neighbour', translation: 'сосед, соседка', topic: 'Повседневное', learned: true },
];
