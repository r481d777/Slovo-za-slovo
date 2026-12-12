import { useEffect, useState } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import HomePage from './pages/HomePage.jsx';
import WordsPage from './pages/WordsPage.jsx';
import WordPage from './pages/WordPage.jsx';
import AddWordPage from './pages/AddWordPage.jsx';
import EditWordPage from './pages/EditWordPage.jsx';
import PracticePage from './pages/PracticePage.jsx';
import { initialWords, initialStreak } from './data.js';
import { today, daysSince } from './utils.js';

export default function App() {
  // Список слов хранится в состоянии главного компонента
  // и передаётся на страницы через props.
  // При первом запуске берутся начальные слова, потом — сохранённые в браузере
  const [words, setWords] = useState(
    () => JSON.parse(localStorage.getItem('words')) || initialWords
  );
  // Серия дней подряд с выполненным заданием
  const [streak, setStreak] = useState(
    () => JSON.parse(localStorage.getItem('streak')) || initialStreak
  );

  // после каждого изменения данные сохраняются в localStorage
  useEffect(() => {
    localStorage.setItem('words', JSON.stringify(words));
  }, [words]);

  useEffect(() => {
    localStorage.setItem('streak', JSON.stringify(streak));
  }, [streak]);

  function addWord(word) {
    setWords([...words, { ...word, id: Date.now(), learned: false, lastSeen: null }]);
  }

  function updateWord(id, changes) {
    setWords(words.map((w) => (w.id === id ? { ...w, ...changes } : w)));
  }

  function deleteWord(id) {
    setWords(words.filter((w) => w.id !== id));
  }

  // Отметить слово выученным или вернуть в изучение
  function toggleLearned(id) {
    setWords(words.map((w) => (w.id === id ? { ...w, learned: !w.learned } : w)));
  }

  // Ответ в задании: если слово вспомнили верно, запоминаем сегодняшнюю дату.
  // Если ошиблись — дата не меняется, и слово снова попадёт в задание завтра
  function answerWord(id, correct) {
    if (correct) updateWord(id, { lastSeen: today() });
  }

  // Задание выполнено: серия растёт, если вчера тоже занимались
  function finishTask() {
    if (streak.lastDay === today()) return;
    const continues = streak.lastDay && daysSince(streak.lastDay) === 1;
    setStreak({ count: continues ? streak.count + 1 : 1, lastDay: today() });
  }

  return (
    <div className="app">
      <Header />
      <main className="main">
        <Routes>
          <Route path="/" element={<HomePage words={words} streak={streak} />} />
          <Route path="/words" element={<WordsPage words={words} onDelete={deleteWord} />} />
          <Route path="/words/new" element={<AddWordPage words={words} onAdd={addWord} />} />
          <Route
            path="/words/:id"
            element={<WordPage words={words} onDelete={deleteWord} onToggle={toggleLearned} />}
          />
          <Route
            path="/words/:id/edit"
            element={<EditWordPage words={words} onUpdate={updateWord} />}
          />
          <Route
            path="/practice"
            element={<PracticePage words={words} onAnswer={answerWord} onFinish={finishTask} />}
          />
          <Route
            path="*"
            element={
              <section className="empty">
                <h1>Страница не найдена</h1>
                <Link to="/">На главную</Link>
              </section>
            }
          />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
