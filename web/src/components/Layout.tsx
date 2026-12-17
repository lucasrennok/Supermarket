import { useAuth } from '../auth';
import { NavLink, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import {
  CircleUser,
  FolderOpen,
  History,
  LogOut,
  Package,
  ShoppingCart,
  Tag,
  Users,
  type LucideIcon,
} from 'lucide-react';
import Logo from './Logo';

const SECTIONS: { to: string; label: string; icon: LucideIcon; roles: string[] }[] = [
  { to: '/app/catalogo', label: 'Catálogo', icon: ShoppingCart, roles: ['user', 'admin', 'dev'] },
  { to: '/app/ofertas', label: 'Ofertas', icon: Tag, roles: ['user', 'admin', 'dev'] },
  { to: '/app/produtos', label: 'Produtos', icon: Package, roles: ['admin', 'dev'] },
  { to: '/app/categorias', label: 'Categorias', icon: FolderOpen, roles: ['admin', 'dev'] },
  { to: '/app/usuarios', label: 'Usuários', icon: Users, roles: ['admin', 'dev'] },
  { to: '/app/usuarios', label: 'Minha conta', icon: CircleUser, roles: ['user'] },
  { to: '/app/historico', label: 'Histórico', icon: History, roles: ['dev'] },
];

const TYPE_LABEL: Record<string, string> = { user: 'Usuário', admin: 'Admin', dev: 'Dev' };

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
        <div className="logo">
          <Logo size={34} />
          Mercado
        </div>
        {SECTIONS.filter((s) => s.roles.includes(user?.type ?? 'user')).map((s) => (
          <NavLink
            key={s.to + s.label}
            to={s.to}
            className={({ isActive }) => 'nav-item' + (isActive ? ' active' : '')}
          >
            <s.icon size={18} className="nav-icon" />
            {s.label}
          </NavLink>
        ))}
      </aside>
      <div className="main">
        <header className="topbar">
          <h2>
            {section === 'usuarios' && user?.type === 'user'
              ? 'Minha conta'
              : (TITLES[section] ?? 'Mercado')}
          </h2>
          <div className="who">
            <span>{user?.name || user?.username}</span>
            <span className="badge">{TYPE_LABEL[user?.type ?? 'user'] ?? user?.type}</span>
            <button className="btn btn-ghost btn-sm" onClick={logout}>
              <LogOut size={14} /> Sair
            </button>
          </div>
        </header>
        <main className="content">{children}</main>
      </div>
    </div>
  );
}
