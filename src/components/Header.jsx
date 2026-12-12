import { NavLink } from 'react-router-dom';

export default function Header() {
  return (
    <header className="header">
      <div className="header-inner">
        <NavLink to="/" className="logo">
          <img src="favicon.svg" alt="" width="32" height="32" />
          Слово за слово
        </NavLink>
        {/* NavLink сам добавляет класс active текущей странице.
            На телефоне это меню становится нижней панелью */}
        <nav className="nav">
          <NavLink to="/" end>Главная</NavLink>
          <NavLink to="/words" end>Словарь</NavLink>
          <NavLink to="/words/new">Добавить</NavLink>
        </nav>
      </div>
    </header>
  );
}
