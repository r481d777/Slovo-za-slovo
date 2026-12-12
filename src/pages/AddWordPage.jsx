import WordForm from '../components/WordForm.jsx';

export default function AddWordPage({ words, onAdd }) {
  return (
    <WordForm
      title="Новое слово"
      initial={{ term: '', translation: '' }}
      words={words}
      onSave={onAdd}
    />
  );
}
