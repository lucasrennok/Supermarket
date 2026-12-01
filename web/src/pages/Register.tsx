import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', username: '', password: '', phone: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function set(k: string, v: string) {
    setForm((p) => ({ ...p, [k]: v }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/register', {
        ...form,
        type: 'user',
        image_url: 'https://cdn-icons-png.flaticon.com/512/3135/3135715.png',
      });
      if (data.error && data.error !== 0) {
        setError('Não foi possível cadastrar. Usuário, e-mail ou telefone já em uso.');
        return;
      }
      navigate('/login');
    } catch {
      setError('Verifique os dados: usuário/senha com 6+, telefone com 8+, e-mail válido.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth">
      <form className="auth-card" onSubmit={submit}>
        <div className="brand">🛍️</div>
        <h1>Criar conta</h1>
        <p className="sub">Cadastro de usuário</p>
        {error && <div className="auth-error">{error}</div>}
        {(
          [
            ['name', 'Nome', 'text'],
            ['email', 'E-mail', 'email'],
            ['username', 'Usuário', 'text'],
            ['password', 'Senha', 'password'],
            ['phone', 'Telefone', 'text'],
          ] as const
        ).map(([k, label, type]) => (
          <label className="field" key={k}>
            <span>{label}</span>
            <input
              type={type}
              value={form[k as keyof typeof form]}
              onChange={(e) => set(k, e.target.value)}
            />
          </label>
        ))}
        <button className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
          {loading ? 'Cadastrando...' : 'Cadastrar'}
        </button>
        <div className="auth-foot">
          Já tem conta? <Link to="/login">Entrar</Link>
        </div>
      </form>
    </div>
  );
}
