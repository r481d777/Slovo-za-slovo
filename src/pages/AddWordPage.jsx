import WordForm from '../components/WordForm.jsx';
import { TOPICS } from '../data.js';

export default function AddWordPage({ words, onAdd }) {
  return (
    <WordForm
      title="Новое слово"
      initial={{ term: '', translation: '', topic: TOPICS[0] }}
      words={words}
      onSave={onAdd}
    />
  );
}
