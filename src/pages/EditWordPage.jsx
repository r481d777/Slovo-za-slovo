import { useParams, Link } from 'react-router-dom';
import WordForm from '../components/WordForm.jsx';

export default function EditWordPage({ words, onUpdate }) {
  const { id } = useParams();
  const word = words.find((w) => w.id === Number(id));

  if (!word) {
    return (
      <section className="empty">
        <h1>Слово не найдено</h1>
        <Link to="/words">Вернуться в словарь</Link>
      </section>
    );
  }

  return (
    <WordForm
      title="Изменить слово"
      initial={word}
      words={words}
      onSave={(changes) => onUpdate(word.id, changes)}
    />
  );
}
