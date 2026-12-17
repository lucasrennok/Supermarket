import { useRef, useState } from 'react';
import { ImageOff, ImagePlus, Link2, Loader2, X } from 'lucide-react';
import api, { apiMessage, imageSrc } from '../api';

const MAX_SIDE = 1024; // px: suficiente para o catálogo e deixa o arquivo pequeno

/** Reduz a imagem no navegador antes de enviar (foto de celular tem 4000px e vários MB). */
async function prepare(file: File): Promise<string> {
  if (file.type === 'image/gif') return readAsDataUrl(file); // mantém a animação
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const webp = canvas.toDataURL('image/webp', 0.85);
  return webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', 0.85);
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export default function ImageInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  const file = useRef<HTMLInputElement>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [broken, setBroken] = useState(false);
  const uploaded = value.startsWith('/images/');

  async function choose(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    if (!/^image\/(jpeg|png|webp|gif)$/.test(f.type)) {
      setError('Use uma imagem JPG, PNG, WebP ou GIF.');
      return;
    }
    setError('');
    setSending(true);
    try {
      const { data } = await api.post('/upload', { data: await prepare(f) });
      setBroken(false);
      onChange(data.url);
    } catch (err) {
      setError(apiMessage(err, 'Não foi possível enviar a imagem.'));
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="image-input">
      <div className="image-preview">
        {value && !broken ? (
          <img src={imageSrc(value)} alt="" onError={() => setBroken(true)} />
        ) : value && broken ? (
          <ImageOff size={22} aria-label="Não foi possível carregar a imagem" />
        ) : (
          <ImagePlus size={22} aria-hidden />
        )}
      </div>
      <div className="image-controls">
        <div className="image-buttons">
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => file.current?.click()}
            disabled={sending}
          >
            {sending ? <Loader2 size={14} className="spin" /> : <ImagePlus size={14} />}
            {sending ? 'Enviando...' : 'Enviar do computador'}
          </button>
          {value && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setBroken(false);
                onChange('');
              }}
            >
              <X size={14} /> Remover
            </button>
          )}
        </div>
        {uploaded ? (
          <span className="image-note">Imagem enviada e guardada no sistema.</span>
        ) : (
          <div className="url-input">
            <Link2 size={14} aria-hidden />
            <input
              placeholder="ou cole o endereço (URL) de uma imagem"
              value={value}
              onChange={(e) => {
                setBroken(false);
                onChange(e.target.value);
              }}
            />
          </div>
        )}
        {error && <span className="image-error">{error}</span>}
      </div>
      <input
        ref={file}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        hidden
        onChange={choose}
      />
    </div>
  );
}
