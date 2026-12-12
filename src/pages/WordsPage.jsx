import { useState } from 'react';
import { Link } from 'react-router-dom';
import WordList from '../components/WordList.jsx';
import { TOPICS } from '../data.js';

export default function WordsPage({ words, onDelete }) {
  const [search, setSearch] = useState('');
  const [topic, setTopic] = useState('all');
  // По итогам исследования основной вид — список
  const [view, setView] = useState('list');

  // Фильтрация: по теме и по тексту (ищем и в слове, и в переводе)
  const query = search.trim().toLowerCase();
  const shown = words.filter((w) => {
    const matchTopic = topic === 'all' || w.topic === topic;
    const matchSearch =
      w.term.toLowerCase().includes(query) || w.translation.toLowerCase().includes(query);
    return matchTopic && matchSearch;
  });

  return (
    <section className="page">
      <div className="page-head">
        <h1>Мой словарь</h1>
        <Link to="/words/new" className="btn btn-primary">+ Новое слово</Link>
      </div>

      <div className="toolbar">
        <input
          type="search"
          placeholder="Поиск по слову или переводу"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={topic} onChange={(e) => setTopic(e.target.value)}>
          <option value="all">Все темы</option>
          {TOPICS.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
        <div className="switch" role="group" aria-label="Вид списка">
          <button className={view === 'list' ? 'active' : ''} onClick={() => setView('list')}>
            Список
          </button>
          <button className={view === 'cards' ? 'active' : ''} onClick={() => setView('cards')}>
            Карточки
          </button>
        </div>
      </div>

      <p className="muted">Показано: {shown.length} из {words.length}</p>
      <WordList words={shown} view={view} onDelete={onDelete} />
    </section>
  );
}
