import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge.jsx';
import { lastSeenText } from '../utils.js';

// Два варианта отображения слова из исследования собраны в одном файле,
// чтобы их было удобно сравнивать

// Вариант А: слово в виде карточки
function WordCard({ word, onDelete }) {
  return (
    <article className="card">
      <div className="card-top">
        <span className="seen">Повтор: {lastSeenText(word.lastSeen)}</span>
        <StatusBadge learned={word.learned} />
      </div>
      <Link to={`/words/${word.id}`} className="card-term">{word.term}</Link>
      <p className="card-translation">{word.translation}</p>
      <button className="link-danger" onClick={() => onDelete(word.id)}>Удалить</button>
    </article>
  );
}

// Вариант Б: слово в виде строки компактного списка (выбран по итогам исследования)
function WordRow({ word, onDelete }) {
  return (
    <li className="row">
      <Link to={`/words/${word.id}`} className="row-term">{word.term}</Link>
      <span className="row-translation">{word.translation}</span>
      <span className="seen">{lastSeenText(word.lastSeen)}</span>
      <StatusBadge learned={word.learned} />
      <button className="icon-btn" onClick={() => onDelete(word.id)} aria-label={`Удалить ${word.term}`}>
        ✕
      </button>
    </li>
  );
}

// Выводит слова списком или карточками в зависимости от view
export default function WordList({ words, view, onDelete }) {
  if (words.length === 0) {
    return <p className="empty">Ничего не найдено. Попробуйте изменить поиск или фильтр.</p>;
  }

  if (view === 'cards') {
    return (
      <div className="cards">
        {words.map((word) => (
          <WordCard key={word.id} word={word} onDelete={onDelete} />
        ))}
      </div>
    );
  }

  return (
    <ul className="rows">
      {words.map((word) => (
        <WordRow key={word.id} word={word} onDelete={onDelete} />
      ))}
    </ul>
  );
}
