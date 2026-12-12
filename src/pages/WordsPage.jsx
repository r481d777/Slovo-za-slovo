import { useState } from 'react';
import { Link } from 'react-router-dom';
import WordList from '../components/WordList.jsx';
import { byLastSeen } from '../utils.js';

export default function WordsPage({ words, onDelete }) {
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('old');
  // По итогам исследования основной вид — список
  const [view, setView] = useState('list');

  // Поиск: ищем и в слове, и в переводе
  const query = search.trim().toLowerCase();
  const found = words.filter(
    (w) => w.term.toLowerCase().includes(query) || w.translation.toLowerCase().includes(query)
  );

  // Сортировка. sort меняет массив, поэтому сортируем копию [...found]
  const shown = [...found].sort((a, b) => {
    if (sort === 'abc') return a.term.localeCompare(b.term);
    if (sort === 'new') return b.id - a.id;
    // 'old' — сначала слова, которые дольше всего не повторяли
    return byLastSeen(a, b);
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
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Сортировка">
          <option value="old">Давно не повторял</option>
          <option value="new">Недавно добавленные</option>
          <option value="abc">По алфавиту</option>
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
