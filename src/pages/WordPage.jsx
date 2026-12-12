import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Button from '../components/Button.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { lastSeenText } from '../utils.js';

const API_URL = 'https://api.dictionaryapi.dev/api/v2/entries/en/';

export default function WordPage({ words, onDelete, onToggle }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const word = words.find((w) => w.id === Number(id));

  // Данные из словаря: загрузка, успех или ошибка
  const [entry, setEntry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  // GET-запрос к Free Dictionary API, когда открыли страницу слова
  useEffect(() => {
    if (!word) return;
    setLoading(true);
    setError(false);
    fetch(API_URL + word.term)
      .then((res) => {
        if (!res.ok) throw new Error('Слово не найдено');
        return res.json();
      })
      .then((data) => setEntry(data[0]))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [word?.term]);

  if (!word) {
    return (
      <section className="empty">
        <h1>Слово не найдено</h1>
        <Link to="/words">Вернуться в словарь</Link>
      </section>
    );
  }

  function handleDelete() {
    onDelete(word.id);
    navigate('/words');
  }

  // Берём первое определение и первый найденный пример
  const meaning = entry?.meanings[0];
  const example = entry?.meanings
    .flatMap((m) => m.definitions)
    .find((d) => d.example)?.example;

  return (
    <section className="detail">
      <Link to="/words" className="back">← Назад к словарю</Link>

      <div className="detail-head">
        <div>
          <h1 className="detail-term">{word.term}</h1>
          <p className="detail-translation">{word.translation}</p>
        </div>
        <StatusBadge learned={word.learned} />
      </div>
      <p className="muted">Последний повтор: {lastSeenText(word.lastSeen)}</p>

      <div className="dictionary">
        <h2>Из словаря</h2>
        {loading && <p className="muted">Загрузка…</p>}
        {error && <p className="muted">Не удалось найти слово в онлайн-словаре.</p>}
        {!loading && !error && entry && (
          <>
            {entry.phonetic && <p className="phonetic">{entry.phonetic}</p>}
            {meaning && (
              <p>
                <i>{meaning.partOfSpeech}</i> — {meaning.definitions[0].definition}
              </p>
            )}
            {example && <p className="example">«{example}»</p>}
          </>
        )}
      </div>

      <div className="detail-actions">
        <Link to={`/words/${word.id}/edit`} className="btn btn-secondary">Изменить</Link>
        <Button onClick={() => onToggle(word.id)}>
          {word.learned ? 'Вернуть в изучение' : 'Отметить выученным'}
        </Button>
        <Button variant="danger" onClick={handleDelete}>Удалить</Button>
      </div>
    </section>
  );
}
