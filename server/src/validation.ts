// Regras de validação compartilhadas entre criação e alteração.
// Cada função devolve a mensagem de erro, ou null se o valor é válido.

export const OFFER_STATUS = ['ativa', 'pausada', 'esgotada'] as const;
export const QUANTITY_TYPES = ['un', 'kg', 'g'] as const;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function positiveNumber(value: unknown, label: string, integer = false): string | null {
  const n = Number(value);
  if (value === '' || value === null || !Number.isFinite(n) || n <= 0) {
    return `${label} precisa ser um número maior que zero.`;
  }
  if (integer && !Number.isInteger(n)) return `${label} precisa ser um número inteiro.`;
  return null;
}

export function validateOfferField(field: string, value: unknown): string | null {
  switch (field) {
    case 'price':
      return positiveNumber(value, 'Preço');
    case 'quantity':
      return positiveNumber(value, 'Quantidade', true);
    case 'quantity_type':
      return (QUANTITY_TYPES as readonly string[]).includes(String(value))
        ? null
        : 'Unidade inválida.';
    case 'status':
      return (OFFER_STATUS as readonly string[]).includes(String(value))
        ? null
        : 'Status inválido (use ativa, pausada ou esgotada).';
    default:
      return null;
  }
}

export function validateUserField(field: string, value: unknown): string | null {
  const v = String(value ?? '').trim();
  switch (field) {
    case 'username':
      return v.length >= 6 ? null : 'O usuário precisa ter pelo menos 6 caracteres.';
    case 'password':
      return String(value ?? '').length >= 6
        ? null
        : 'A senha precisa ter pelo menos 6 caracteres.';
    case 'name':
      return v.length > 0 ? null : 'Informe o nome.';
    case 'email':
      return EMAIL.test(v) ? null : 'E-mail inválido.';
    case 'phone':
      return v.replace(/\D/g, '').length >= 8 ? null : 'Telefone inválido.';
    case 'image_url':
      return v.length > 0 ? null : 'Informe a URL da imagem.';
    case 'type':
      return ['user', 'admin', 'dev'].includes(v) ? null : 'Tipo inválido.';
    default:
      return null;
  }
}

export function validateText(value: unknown, label: string): string | null {
  return String(value ?? '').trim().length > 0 ? null : `Informe ${label}.`;
}
