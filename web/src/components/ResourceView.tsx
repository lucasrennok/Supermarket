import { useEffect, useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import type { Resource } from '../resources';
import Field, { type FieldDef } from './Field';
import Modal from './Modal';
import { useAuth } from '../auth';
import { apiMessage } from '../api';
import Thumb from './Thumb';

// Monte com key={resource.key}: cada recurso tem o próprio estado (campos, formulário, busca).
export default function ResourceView({ resource }: { resource: Resource }) {
  const { user } = useAuth();
  const me = { username: user?.username ?? '', type: user?.type ?? 'user' };
  const [rows, setRows] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [editing, setEditing] = useState<any | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  // Cópia dos campos deste recurso (os selects recebem as opções carregadas da API).
  const [fields, setFields] = useState<FieldDef[]>(() => resource.fields.map((f) => ({ ...f })));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const canManage = resource.canManage(me.type);
  const canEditRow = (row: any) =>
    canManage && !resource.readOnly && (resource.canEditRow?.(row, me) ?? true);
  const isNew = editing !== null && Object.keys(editing).length === 0;
  const novo = resource.feminine ? 'Nova' : 'Novo';

  async function load() {
    setLoading(true);
    setLoadError('');
    try {
      setRows(await resource.list(search));
    } catch (err) {
      setRows([]);
      setLoadError(apiMessage(err, 'Não foi possível carregar a lista.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  /** Campos que aparecem no formulário para este usuário e esta situação. */
  function visibleFields(row: any | null): FieldDef[] {
    return fields.filter((f) => {
      if (f.roles && !f.roles.includes(me.type)) return false;
      if (!row) return true; // criação
      if (f.editable === false) return false;
      // ninguém muda o próprio tipo (o backend também recusa)
      if (resource.key === 'usuarios' && f.name === 'type' && row.username === me.username) {
        return false;
      }
      return true;
    });
  }

  async function openForm(row?: any) {
    setError('');
    let current = fields;
    if (resource.loadOptions) {
      current = resource.fields.map((f) => ({ ...f }));
      try {
        await resource.loadOptions(current);
      } catch {
        // sem as opções o select fica vazio; o erro aparece ao salvar
      }
      setFields(current);
    }
    const init: Record<string, string> = {};
    current.forEach((f) => {
      if (row)
        init[f.name] = f.type === 'password' || row[f.name] == null ? '' : String(row[f.name]);
      else init[f.name] = resource.defaults?.[f.name] ?? '';
    });
    setForm(init);
    setEditing(row ?? {});
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      if (isNew) {
        const res: any = await resource.create?.(form);
        if (res?.data?.error && res.data.error !== 0) {
          setError(
            res.data.error === 1 && res.data.username !== undefined
              ? 'Usuário, e-mail ou telefone já está em uso.'
              : apiMessage(res, 'Não foi possível criar. Confira os dados.'),
          );
          return;
        }
      } else {
        const pk = editing[resource.pk];
        for (const f of visibleFields(editing)) {
          const value = form[f.name] ?? '';
          if (f.optionalOnEdit && value === '') continue; // ex.: senha em branco = manter
          if (String(editing[f.name] ?? '') !== value) {
            const res: any = await resource.alter?.(String(pk), f.name, value);
            if (res?.data?.error && res.data.error !== 0) {
              setError(apiMessage(res, `Não foi possível salvar "${f.label}".`));
              return;
            }
          }
        }
      }
      setEditing(null);
      await load();
    } catch (err) {
      setError(apiMessage(err, 'Não foi possível salvar. Confira os dados.'));
    } finally {
      setSaving(false);
    }
  }

  async function remove(row: any) {
    if (
      !window.confirm(`Excluir ${resource.label.toLowerCase()} "${row.name ?? row[resource.pk]}"?`)
    ) {
      return;
    }
    try {
      const res: any = await resource.remove?.(String(row[resource.pk]));
      if (res?.data?.error && res.data.error !== 0) {
        window.alert(apiMessage(res, 'Não foi possível excluir.'));
        return;
      }
      load();
    } catch (err) {
      window.alert(apiMessage(err, 'Não foi possível excluir.'));
    }
  }

  const showActions = canManage && !resource.readOnly && (resource.alter || resource.remove);

  return (
    <div>
      <div className="toolbar">
        <div className="search">
          <Search size={16} className="search-icon" aria-hidden />
          <input
            placeholder={`Buscar ${resource.label.toLowerCase()}...`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {(resource.canCreate ?? resource.canManage)(me.type) && resource.create && (
          <button className="btn btn-primary" onClick={() => openForm()}>
            <Plus size={16} strokeWidth={2.5} /> {novo}
          </button>
        )}
      </div>

      <div className="card">
        {loading ? (
          <div className="empty">Carregando...</div>
        ) : loadError ? (
          <div className="empty">{loadError}</div>
        ) : rows.length === 0 ? (
          <div className="empty">Nenhum registro encontrado.</div>
        ) : (
          <table>
            <thead>
              <tr>
                {resource.columns.map((c) => (
                  <th key={c.name}>{c.label}</th>
                ))}
                {showActions && <th style={{ width: 1 }}></th>}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr key={row[resource.pk] ?? i}>
                  {resource.columns.map((c) => (
                    <td key={c.name} className={c.image ? 'thumb-cell' : undefined}>
                      {c.image ? (
                        <Thumb url={row[c.name]} kind={c.image} name={row.name ?? row.username} />
                      ) : c.format ? (
                        c.format(row[c.name], row)
                      ) : (
                        String(row[c.name] ?? '')
                      )}
                    </td>
                  ))}
                  {showActions && (
                    <td>
                      {canEditRow(row) && (
                        <div className="row-actions">
                          {resource.alter && (
                            <button
                              className="btn btn-ghost btn-sm"
                              onClick={() => openForm(row)}
                              title="Editar"
                            >
                              <Pencil size={14} /> Editar
                            </button>
                          )}
                          {resource.remove &&
                            !(resource.key === 'usuarios' && row.username === me.username) && (
                              <button
                                className="btn btn-danger btn-sm"
                                onClick={() => remove(row)}
                                title="Excluir"
                              >
                                <Trash2 size={14} /> Excluir
                              </button>
                            )}
                        </div>
                      )}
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
          title={
            isNew
              ? `${novo} ${resource.label.toLowerCase()}`
              : `Editar ${resource.label.toLowerCase()}`
          }
          onClose={() => setEditing(null)}
        >
          <form onSubmit={submit}>
            {error && <div className="auth-error">{error}</div>}
            {visibleFields(isNew ? null : editing).map((f) => (
              <Field
                key={f.name}
                def={f}
                editing={!isNew}
                value={form[f.name] ?? ''}
                onChange={(v) => setForm((prev) => ({ ...prev, [f.name]: v }))}
              />
            ))}
            {!isNew && fields.some((f) => f.optionalOnEdit) && (
              <p className="hint">Deixe a senha em branco para manter a atual.</p>
            )}
            <div className="modal-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setEditing(null)}>
                Cancelar
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Salvando...' : isNew ? 'Criar' : 'Salvar'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
