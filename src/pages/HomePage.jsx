import { Link } from 'react-router-dom';
import { TOPICS } from '../data.js';

// Цвет плитки для каждой темы
const COLORS = ['coral', 'orange', 'yellow', 'green'];

export default function HomePage({ words }) {
  const learned = words.filter((w) => w.learned).length;
  const percent = words.length ? Math.round((learned / words.length) * 100) : 0;

  return (
    <>
      <div className="home-top">
        <section className="hero">
          <p className="muted">Личный словарь английских слов</p>
          <h1>Учите слова без лишнего</h1>
          <p>Записывайте новые слова, отмечайте выученные и смотрите транскрипцию из онлайн-словаря.</p>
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

      <h2 className="section-title">Слова по темам</h2>
      <div className="tiles">
        {TOPICS.map((topic, i) => (
          <div key={topic} className={`tile tile-${COLORS[i]}`}>
            <span className="tile-number">{words.filter((w) => w.topic === topic).length}</span>
            <span className="tile-label">{topic}</span>
          </div>
        ))}
      </div>
    </>
  );
}
