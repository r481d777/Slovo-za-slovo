// Метка статуса слова
export default function StatusBadge({ learned }) {
  return (
    <span className={learned ? 'badge badge-done' : 'badge'}>
      {learned ? 'Выучено' : 'Учу'}
    </span>
  );
}
