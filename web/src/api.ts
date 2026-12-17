import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3333',
});

// Anexa o token JWT em toda requisição (nada de senha na URL).
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Se o token expirar/for inválido, limpa a sessão e volta pro login.
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && localStorage.getItem('token')) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  },
);

export default api;

/** Mensagem legível a partir da resposta da API (ou do erro do axios). */
export function apiMessage(source: unknown, fallback: string): string {
  const data =
    (source as { response?: { data?: unknown } })?.response?.data ??
    (source as { data?: unknown })?.data;
  if (data && typeof data === 'object') {
    const d = data as { message?: unknown; error?: unknown };
    if (typeof d.message === 'string' && d.message) return d.message;
    if (typeof d.error === 'string' && d.error) return d.error;
    if (d.error === 2) return 'Você não tem permissão para fazer isso.';
  }
  if ((source as { response?: unknown })?.response === undefined && source instanceof Error) {
    return 'Não consegui falar com o servidor. Ele está rodando?';
  }
  return fallback;
}

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3333').replace(/\/$/, '');

/** Endereço para usar no <img>: imagens enviadas ficam na API ("/images/12"). */
export function imageSrc(url: string | null | undefined): string {
  if (!url) return '';
  return url.startsWith('/images/') ? API_URL + url : url;
}
