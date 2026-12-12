import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/Button.jsx';
import { pickTaskWords } from '../utils.js';

export default function PracticePage({ words, onAnswer, onFinish }) {
  // Слова выбираются один раз при открытии страницы,
  // чтобы список не менялся, пока идёт задание
  const [queue] = useState(() => pickTaskWords(words));
  const [index, setIndex] = useState(0);       // номер текущего слова
  const [answer, setAnswer] = useState('');    // что ввёл пользователь
  const [result, setResult] = useState(null);  // null — ещё не проверяли, true / false — верно / неверно
  const [score, setScore] = useState(0);       // сколько верных ответов

  if (queue.length === 0) {
    return (
      <section className="empty">
        <h1>Повторять нечего</h1>
        <p>Все слова выучены. Добавьте новые слова в словарь.</p>
        <Link to="/words/new">Добавить слово</Link>
      </section>
    );
  }

  // Все слова пройдены — показываем итог
  if (index === queue.length) {
    return (
      <section className="practice">
        <h1>Задание выполнено</h1>
        <p className="practice-score">Верно: {score} из {queue.length}</p>
        <p className="muted">Слова с ошибками попадут в задание и завтра.</p>
        <Link to="/" className="btn btn-primary">На главную</Link>
      </section>
    );
  }

  const word = queue[index];

  function handleCheck(e) {
    e.preventDefault();
    if (!answer.trim()) return;
    const correct = answer.trim().toLowerCase() === word.term;
    setResult(correct);
    if (correct) setScore(score + 1);
    onAnswer(word.id, correct);
  }

  function handleNext() {
    // после последнего слова засчитываем задание
    if (index + 1 === queue.length) onFinish();
    setIndex(index + 1);
    setAnswer('');
    setResult(null);
  }

  return (
    <section className="practice">
      <p className="muted">Слово {index + 1} из {queue.length}</p>
      <div className="progress progress-light">
        <div className="progress-bar" style={{ width: `${(index / queue.length) * 100}%` }} />
      </div>

      <h2>Как по-английски?</h2>
      <p className="practice-word">{word.translation}</p>

      <form className="practice-form" onSubmit={handleCheck}>
        <input
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder="Введите слово"
          disabled={result !== null}
          autoFocus
          aria-label="Ответ"
        />
        {result === null && <Button type="submit">Проверить</Button>}
      </form>

      {result !== null && (
        <div className={result ? 'feedback feedback-ok' : 'feedback feedback-bad'}>
          <p className="feedback-title">{result ? 'Верно!' : 'Неверно'}</p>
          <p>
            {result
              ? 'Слово повторено сегодня.'
              : <>Правильный ответ: <b>{word.term}</b>. Слово попадёт в задание ещё раз.</>}
          </p>
          <Button onClick={handleNext}>
            {index + 1 === queue.length ? 'Завершить' : 'Дальше'}
          </Button>
        </div>
      )}
    </section>
  );
}
