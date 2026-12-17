import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { apiMessage } from '../api';
import Logo from '../components/Logo';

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
        const emUso = [
          Number(data.username) > 0 && 'usuário',
          Number(data.email) > 0 && 'e-mail',
          Number(data.phone) > 0 && 'telefone',
        ].filter(Boolean);
        setError(
          emUso.length
            ? `Já existe uma conta com este ${emUso.join(', ')}.`
            : 'Não foi possível cadastrar.',
        );
        return;
      }
      navigate('/login');
    } catch (err) {
      setError(apiMessage(err, 'Confira os dados e tente de novo.'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth">
      <form className="auth-card" onSubmit={submit}>
        <div className="brand">
          <Logo size={52} />
        </div>
        <h1>Criar conta</h1>
        <p className="sub">Cadastro de usuário</p>
        {error && <div className="auth-error">{error}</div>}
        {(
          [
            ['name', 'Nome', 'text', ''],
            ['email', 'E-mail', 'email', 'voce@email.com'],
            ['username', 'Usuário', 'text', 'Mínimo de 6 caracteres'],
            ['password', 'Senha', 'password', 'Mínimo de 6 caracteres'],
            ['phone', 'Telefone', 'tel', 'Com DDD'],
          ] as const
        ).map(([k, label, type, hint]) => (
          <label className="field" key={k}>
            <span>{label}</span>
            <input
              type={type}
              placeholder={hint}
              required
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
