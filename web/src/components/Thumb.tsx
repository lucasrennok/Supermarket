import { useState } from 'react';
import { Package } from 'lucide-react';
import { imageSrc } from '../api';

/** Miniatura da tabela: a imagem, ou um ícone (produto) / iniciais (usuário) se não houver. */
export default function Thumb({
  url,
  kind,
  name,
}: {
  url?: string;
  kind: 'product' | 'avatar';
  name?: string;
}) {
  const [broken, setBroken] = useState(false);
  const cls = 'thumb' + (kind === 'avatar' ? ' avatar' : '');
  if (url && !broken) {
    return <img className={cls} src={imageSrc(url)} alt="" onError={() => setBroken(true)} />;
  }
  if (kind === 'avatar') {
    const iniciais = String(name ?? '?')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]!.toUpperCase())
      .join('');
    return <span className={cls}>{iniciais || '?'}</span>;
  }
  return (
    <span className={cls}>
      <Package size={16} aria-hidden />
    </span>
  );
}
