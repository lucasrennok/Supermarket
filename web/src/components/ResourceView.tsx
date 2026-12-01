import { useEffect, useState } from 'react';
import type { Resource } from '../resources';
import Field, { type FieldDef } from './Field';
import Modal from './Modal';
import { useAuth } from '../auth';

export default function ResourceView({ resource }: { resource: Resource }) {
  const { user } = useAuth();
  const [rows, setRows] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [fields] = useState<FieldDef[]>(() => resource.fields.map((f) => ({ ...f })));
  const [error, setError] = useState('');

  const canManage = resource.canManage(user?.type ?? 'user');
  const isNew = editing && Object.keys(editing).length === 0;

  async function load() {
    setLoading(true);
    try {
      setRows(await resource.list(search));
    } catch {
      setRows([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, resource.key]);

  async function openForm(row?: any) {
    setError('');
    if (resource.loadOptions) await resource.loadOptions(fields);
    const init: Record<string, string> = {};
    fields.forEach((f) => (init[f.name] = row && row[f.name] != null ? String(row[f.name]) : ''));
    setForm(init);
    setEditing(row ?? {});
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    try {
      if (isNew) {
        const res: any = await resource.create?.(form);
        if (res?.data?.error && res.data.error !== 0) {
          setError('Não foi possível criar — verifique os dados ou suas permissões.');
          return;
        }
      } else {
        const pk = editing[resource.pk];
        for (const f of fields) {
          if (f.editable === false) continue;
          if (String(editing[f.name] ?? '') !== form[f.name]) {
            const res: any = await resource.alter?.(String(pk), f.name, form[f.name]);
            if (res?.data?.error && res.data.error !== 0) {
              setError('Não foi possível salvar — sem permissão ou dado inválido.');
              return;
            }
          }
        }
      }
      setEditing(null);
      await load();
    } catch {
      setError('Erro de comunicação com o servidor.');
    }
  }

  async function remove(row: any) {
    if (!window.confirm('Excluir este registro?')) return;
    try {
      const res: any = await resource.remove?.(String(row[resource.pk]));
      if (res?.data?.error && res.data.error !== 0) {
        window.alert('Não foi possível excluir (sem permissão).');
        return;
      }
      load();
    } catch {
      window.alert('Erro ao excluir.');
    }
  }

  const formFields = fields.filter((f) => isNew || f.editable !== false);

  return (
    <div>
      <div className="toolbar">
        <div className="search">
          <input
            placeholder={`Buscar ${resource.label.toLowerCase()}...`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {canManage && resource.create && (
          <button className="btn btn-primary" onClick={() => openForm()}>
            + Novo
          </button>
        )}
      </div>

      <div className="card">
        {loading ? (
          <div className="empty">Carregando...</div>
        ) : rows.length === 0 ? (
          <div className="empty">Nenhum registro encontrado.</div>
        ) : (
          <table>
            <thead>
              <tr>
                {resource.columns.map((c) => (
                  <th key={c.name}>{c.label}</th>
                ))}
                {canManage && !resource.readOnly && <th style={{ width: 1 }}></th>}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr key={row[resource.pk] ?? i}>
                  {resource.columns.map((c) => (
                    <td key={c.name}>{String(row[c.name] ?? '')}</td>
                  ))}
                  {canManage && !resource.readOnly && (
                    <td>
                      <div className="row-actions">
                        {resource.alter && (
                          <button className="btn btn-ghost btn-sm" onClick={() => openForm(row)}>
                            Editar
                          </button>
                        )}
                        {resource.remove && (
                          <button className="btn btn-danger btn-sm" onClick={() => remove(row)}>
                            Excluir
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {editing && (
        <Modal
          title={`${isNew ? 'Novo' : 'Editar'} ${resource.label.toLowerCase()}`}
          onClose={() => setEditing(null)}
        >
          <form onSubmit={submit}>
            {error && <div className="auth-error">{error}</div>}
            {formFields.map((f) => (
              <Field
                key={f.name}
                def={f}
                value={form[f.name] ?? ''}
                onChange={(v) => setForm((prev) => ({ ...prev, [f.name]: v }))}
              />
            ))}
            <div className="modal-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setEditing(null)}>
                Cancelar
              </button>
              <button type="submit" className="btn btn-primary">
                {isNew ? 'Criar' : 'Salvar'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
