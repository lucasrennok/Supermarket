import ImageInput from './ImageInput';

export interface Option {
  value: string;
  label: string;
}

export interface FieldDef {
  name: string;
  label: string;
  type?: 'text' | 'password' | 'number' | 'select' | 'textarea' | 'image';
  options?: Option[];
  required?: boolean;
  editable?: boolean; // false => não aparece na edição
  /** Na edição o campo é opcional (ex.: senha: em branco mantém a atual). */
  optionalOnEdit?: boolean;
  /** Rótulo diferente na edição (ex.: "Nova senha"). */
  editLabel?: string;
  /** Só aparece para estes tipos de usuário. */
  roles?: string[];
  placeholder?: string;
}

export default function Field({
  def,
  value,
  onChange,
  editing = false,
}: {
  def: FieldDef;
  value: string;
  onChange: (v: string) => void;
  editing?: boolean;
}) {
  const required = def.required && !(editing && def.optionalOnEdit);
  // O campo de imagem tem botões dentro: com <label>, clicar no título abriria o seletor de arquivo.
  const Wrapper = def.type === 'image' ? 'div' : 'label';
  return (
    <Wrapper className="field">
      <span>
        {editing && def.editLabel ? def.editLabel : def.label}
        {!required && def.type !== 'password' && <small className="optional"> (opcional)</small>}
      </span>
      {def.type === 'image' ? (
        <ImageInput value={value} onChange={onChange} />
      ) : def.type === 'select' ? (
        <select value={value} required={required} onChange={(e) => onChange(e.target.value)}>
          <option value="">Selecione...</option>
          {def.options?.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      ) : def.type === 'textarea' ? (
        <textarea
          rows={3}
          value={value}
          required={required}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <input
          type={def.type === 'number' ? 'number' : def.type === 'password' ? 'password' : 'text'}
          step={def.type === 'number' ? 'any' : undefined}
          min={def.type === 'number' ? 0 : undefined}
          required={required}
          placeholder={def.placeholder}
          autoComplete={def.type === 'password' ? 'new-password' : undefined}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </Wrapper>
  );
}
