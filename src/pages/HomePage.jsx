import { Link } from 'react-router-dom';
import { pickTaskWords, today, plural } from '../utils.js';

export default function HomePage({ words, streak }) {
  const learned = words.filter((w) => w.learned).length;
  const percent = words.length ? Math.round((learned / words.length) * 100) : 0;

  // Задание дня: слова, которые дольше всего не повторяли
  const taskWords = pickTaskWords(words);
  const doneToday = streak.lastDay === today();

  return (
    <div className="home">
      <div className="home-top">
        <section className="hero">
          <p className="muted">Личный словарь английских слов</p>
          <h1>Учите слова без лишнего</h1>
          <p>Записывайте новые слова, повторяйте их каждый день и смотрите транскрипцию из онлайн-словаря.</p>
          <div className="actions">
            <Link to="/words" className="btn btn-primary">Открыть словарь</Link>
            <Link to="/words/new" className="btn btn-secondary">Добавить слово</Link>
          </div>
        </section>

        <section className="progress-card">
          <span className="progress-number">{percent}%</span>
          <p>Выучено {learned} из {words.length} слов</p>
          <div className="progress">
            <div className="progress-bar" style={{ width: `${percent}%` }} />
          </div>
        </section>
      </div>

      <section className="task">
        <div className="task-head">
          <h2>Задание на сегодня</h2>
          <span className="streak">
            Серия: {streak.count} {plural(streak.count, 'день', 'дня', 'дней')}
          </span>
        </div>

        {taskWords.length === 0 ? (
          <p>Все слова выучены. Добавьте новые слова, чтобы было что повторять.</p>
        ) : (
          <>
            <p>
              {doneToday
                ? 'Задание на сегодня выполнено. Можно повторить ещё несколько слов.'
                : `Напишите по-английски ${taskWords.length} ${plural(taskWords.length, 'слово', 'слова', 'слов')}, которые вы дольше всего не повторяли:`}
            </p>
            <ul className="task-words">
              {taskWords.map((w) => (
                <li key={w.id}>{w.translation}</li>
              ))}
            </ul>
            <Link to="/practice" className="btn btn-primary task-btn">
              {doneToday ? 'Повторить ещё' : 'Начать задание'}
            </Link>
          </>
        )}
      </section>
    </div>
  );
}
