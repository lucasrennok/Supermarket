import { useAuth } from '../auth';
import { NavLink, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';

const SECTIONS = [
  { to: '/app/catalogo', label: '🛒 Catálogo', roles: ['user', 'admin', 'dev'] },
  { to: '/app/ofertas', label: '🏷️ Ofertas', roles: ['user', 'admin', 'dev'] },
  { to: '/app/produtos', label: '📦 Produtos', roles: ['admin', 'dev'] },
  { to: '/app/categorias', label: '🗂️ Categorias', roles: ['admin', 'dev'] },
  { to: '/app/usuarios', label: '👥 Usuários', roles: ['admin', 'dev'] },
  { to: '/app/historico', label: '🕑 Histórico', roles: ['dev'] },
];

const TITLES: Record<string, string> = {
  catalogo: 'Catálogo',
  ofertas: 'Ofertas',
  produtos: 'Produtos',
  categorias: 'Categorias',
  usuarios: 'Usuários',
  historico: 'Histórico',
};

export default function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const section = location.pathname.split('/')[2] || 'catalogo';

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="logo">🛍️ Mercado</div>
        {SECTIONS.filter((s) => s.roles.includes(user?.type ?? 'user')).map((s) => (
          <NavLink
            key={s.to}
            to={s.to}
            className={({ isActive }) => 'nav-item' + (isActive ? ' active' : '')}
          >
            {s.label}
          </NavLink>
        ))}
      </aside>
      <div className="main">
        <header className="topbar">
          <h2>{TITLES[section] ?? 'Mercado'}</h2>
          <div className="who">
            <span>{user?.name || user?.username}</span>
            <span className="badge">{user?.type}</span>
            <button className="btn btn-ghost btn-sm" onClick={logout}>
              Sair
            </button>
          </div>
        </header>
        <main className="content">{children}</main>
      </div>
    </div>
  );
}
