import { createContext, useContext, useState, type ReactNode } from 'react';
import api from './api';

export interface User {
  username: string;
  name?: string;
  email?: string;
  phone?: string;
  type: 'user' | 'admin' | 'dev';
  image_url?: string;
}

interface AuthState {
  user: User | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthState>({} as AuthState);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const raw = localStorage.getItem('user');
    return raw ? (JSON.parse(raw) as User) : null;
  });

  async function login(username: string, password: string) {
    const { data } = await api.post('/login', { user: username, password });
    if (!data?.token) {
      throw new Error('Usuário ou senha inválidos.');
    }
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    setUser(data.user as User);
  }

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  }

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
