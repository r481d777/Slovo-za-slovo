import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from './Button.jsx';
import { TOPICS } from '../data.js';

// Форма слова: общая для добавления и редактирования
export default function WordForm({ title, initial, words, onSave }) {
  const navigate = useNavigate();
  // Контролируемая форма: все поля в одном объекте состояния
  const [form, setForm] = useState(initial);
  const [error, setError] = useState('');

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  }

  function handleSubmit(e) {
    e.preventDefault(); // чтобы страница не перезагружалась
    const term = form.term.trim().toLowerCase();
    const translation = form.translation.trim();

    if (!term || !translation) {
      setError('Заполните слово и перевод');
      return;
    }
    if (!/^[a-z' -]+$/.test(term)) {
      setError('Слово пишется латинскими буквами');
      return;
    }
    // при редактировании само слово дубликатом не считается
    if (words.some((w) => w.term === term && w.id !== initial.id)) {
      setError('Такое слово уже есть в словаре');
      return;
    }

    onSave({ term, translation, topic: form.topic });
    navigate('/words');
  }

  return (
    <section className="form-page">
      <h1>{title}</h1>
      <form className="form" onSubmit={handleSubmit}>
        <label>
          Слово на английском
          <input name="term" value={form.term} onChange={handleChange} placeholder="например, journey" />
        </label>
        <label>
          Перевод
          <input name="translation" value={form.translation} onChange={handleChange} placeholder="путешествие" />
        </label>
        <label>
          Тема
          <select name="topic" value={form.topic} onChange={handleChange}>
            {TOPICS.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </label>

        {error && <p className="form-error">{error}</p>}

        <div className="form-actions">
          <Button type="submit">Сохранить</Button>
          <Button variant="secondary" onClick={() => navigate(-1)}>Отмена</Button>
        </div>
      </form>
    </section>
  );
}
