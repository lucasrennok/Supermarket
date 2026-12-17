import api from './api';
import type { FieldDef } from './components/Field';

function firstArray(data: Record<string, unknown>): any[] {
  for (const k of Object.keys(data)) if (Array.isArray(data[k])) return data[k] as any[];
  return [];
}

async function list(path: string, pk: string, search: string): Promise<any[]> {
  const { data } = await api.get(path, {
    params: { filter: 'all', textSearch: search, order: 'asc', columnOrder: pk },
  });
  return firstArray(data);
}

export interface Column {
  name: string;
  label: string;
  format?: (value: any, row: any) => string;
  /** Mostra a coluna como miniatura de imagem (com ícone ou iniciais se não houver). */
  image?: 'product' | 'avatar';
}

export interface Resource {
  key: string;
  label: string;
  /** Gênero do rótulo, para "Nova oferta" / "Novo produto". */
  feminine?: boolean;
  pk: string;
  columns: Column[];
  fields: FieldDef[];
  readOnly?: boolean;
  canManage: (type: string) => boolean;
  /** Se pode criar registros (padrão: igual a canManage). */
  canCreate?: (type: string) => boolean;
  /** Se pode editar/excluir esta linha (padrão: pode, se canManage). */
  canEditRow?: (row: any, me: { username: string; type: string }) => boolean;
  /** Valores iniciais de um registro novo. */
  defaults?: Record<string, string>;
  list: (search: string) => Promise<any[]>;
  create?: (v: Record<string, string>) => Promise<unknown>;
  alter?: (pk: string, change: string, value: string) => Promise<unknown>;
  remove?: (pk: string) => Promise<unknown>;
  loadOptions?: (fields: FieldDef[]) => Promise<void>;
}

const isStaff = (t: string) => t === 'admin' || t === 'dev';

const reais = (v: any) => 'R$ ' + Number(v).toFixed(2).replace('.', ',');
const STATUS_LABEL: Record<string, string> = {
  ativa: 'Ativa',
  pausada: 'Pausada',
  esgotada: 'Esgotada',
};
const UNIT_LABEL: Record<string, string> = { un: 'un', kg: 'kg', g: 'g' };
const TYPE_LABEL: Record<string, string> = { user: 'Usuário', admin: 'Admin', dev: 'Dev' };

export const RESOURCES: Record<string, Resource> = {
  categorias: {
    key: 'categorias',
    label: 'Categoria',
    feminine: true,
    pk: 'name',
    columns: [
      { name: 'name', label: 'Nome' },
      { name: 'description', label: 'Descrição' },
    ],
    fields: [
      { name: 'name', label: 'Nome', required: true },
      { name: 'description', label: 'Descrição', type: 'textarea' },
    ],
    canManage: isStaff,
    list: (s) => list('/getcategory', 'name', s),
    create: (v) => api.post('/createcategory', { name: v.name, description: v.description }),
    alter: (pk, change, value) =>
      api.post('/altercategory', { valuePk: pk, change, valueChange: value }),
    remove: (pk) => api.delete('/deletecategory', { params: { pktodel: pk } }),
  },

  produtos: {
    key: 'produtos',
    label: 'Produto',
    pk: 'id',
    columns: [
      { name: 'image_url', label: '', image: 'product' },
      { name: 'id', label: 'ID' },
      { name: 'name', label: 'Nome' },
      { name: 'category', label: 'Categoria' },
      { name: 'description', label: 'Descrição' },
    ],
    fields: [
      { name: 'name', label: 'Nome', required: true },
      { name: 'category', label: 'Categoria', type: 'select', required: true },
      { name: 'description', label: 'Descrição', type: 'textarea' },
      { name: 'image_url', label: 'Imagem', type: 'image' },
    ],
    canManage: isStaff,
    list: (s) => list('/getproduct', 'id', s),
    create: (v) =>
      api.post('/createproduct', {
        name: v.name,
        description: v.description,
        image_url: v.image_url,
        category: v.category,
      }),
    alter: (pk, change, value) =>
      api.post('/alterproduct', { valuePk: pk, change, valueChange: value }),
    remove: (pk) => api.delete('/deleteproduct', { params: { pktodel: pk } }),
    loadOptions: async (fields) => {
      const cats = await list('/getcategory', 'name', '');
      const f = fields.find((x) => x.name === 'category');
      if (f) f.options = cats.map((c) => ({ value: c.name, label: c.name }));
    },
  },

  ofertas: {
    key: 'ofertas',
    label: 'Oferta',
    feminine: true,
    pk: 'id',
    columns: [
      { name: 'id', label: 'ID' },
      { name: 'product_name', label: 'Produto' },
      { name: 'price', label: 'Preço', format: reais },
      {
        name: 'quantity',
        label: 'Quantidade',
        format: (v, row) => `${v} ${UNIT_LABEL[row.quantity_type] ?? row.quantity_type}`,
      },
      { name: 'provider', label: 'Fornecedor' },
      { name: 'status', label: 'Status', format: (v) => STATUS_LABEL[v] ?? String(v) },
    ],
    fields: [
      { name: 'product_id', label: 'Produto', type: 'select', required: true },
      { name: 'price', label: 'Preço', type: 'number', required: true },
      { name: 'quantity', label: 'Quantidade', type: 'number', required: true },
      {
        name: 'quantity_type',
        label: 'Unidade',
        type: 'select',
        options: [
          { value: 'un', label: 'Unidade' },
          { value: 'kg', label: 'Quilo' },
          { value: 'g', label: 'Grama' },
        ],
        required: true,
      },
      {
        name: 'status',
        label: 'Status',
        type: 'select',
        options: [
          { value: 'ativa', label: 'Ativa (aparece no catálogo)' },
          { value: 'pausada', label: 'Pausada' },
          { value: 'esgotada', label: 'Esgotada' },
        ],
        required: true,
      },
    ],
    defaults: { quantity_type: 'un', status: 'ativa' },
    canManage: () => true,
    // Usuário comum só mexe nas próprias ofertas (o backend também confere).
    canEditRow: (row, me) => me.type !== 'user' || row.provider === me.username,
    list: async (s) => {
      const [offers, products] = await Promise.all([
        list('/getoffer', 'id', s),
        list('/getproduct', 'id', ''),
      ]);
      const names = new Map(products.map((p) => [String(p.id), p.name]));
      return offers.map((o) => ({
        ...o,
        product_name: names.get(String(o.product_id)) ?? `#${o.product_id}`,
      }));
    },
    create: (v) =>
      api.post('/createoffer', {
        price: Number(v.price),
        quantity: Number(v.quantity),
        productId: Number(v.product_id),
        quantityType: v.quantity_type,
        status: v.status,
      }),
    alter: (pk, change, value) =>
      api.post('/alteroffer', { valuePk: pk, change, valueChange: value }),
    remove: (pk) => api.delete('/deleteoffer', { params: { pktodel: pk } }),
    loadOptions: async (fields) => {
      const prods = await list('/getproduct', 'id', '');
      const f = fields.find((x) => x.name === 'product_id');
      if (f) f.options = prods.map((p) => ({ value: String(p.id), label: p.name }));
    },
  },

  usuarios: {
    key: 'usuarios',
    label: 'Usuário',
    pk: 'username',
    columns: [
      { name: 'image_url', label: '', image: 'avatar' },
      { name: 'username', label: 'Usuário' },
      { name: 'name', label: 'Nome' },
      { name: 'email', label: 'E-mail' },
      { name: 'phone', label: 'Telefone' },
      { name: 'type', label: 'Tipo', format: (v) => TYPE_LABEL[v] ?? String(v) },
    ],
    fields: [
      { name: 'username', label: 'Usuário', required: true, editable: false },
      { name: 'name', label: 'Nome', required: true },
      { name: 'email', label: 'E-mail', required: true },
      { name: 'phone', label: 'Telefone', required: true },
      {
        name: 'password',
        label: 'Senha',
        editLabel: 'Nova senha',
        type: 'password',
        required: true,
        optionalOnEdit: true,
        placeholder: 'Mínimo de 6 caracteres',
      },
      {
        name: 'type',
        label: 'Tipo',
        type: 'select',
        roles: ['dev'], // só dev cria admin/dev ou muda o tipo
        options: [
          { value: 'user', label: 'Usuário' },
          { value: 'admin', label: 'Admin' },
          { value: 'dev', label: 'Dev' },
        ],
        required: true,
      },
      { name: 'image_url', label: 'Foto', type: 'image' },
    ],
    defaults: { type: 'user' },
    // Usuário comum vê só o próprio cadastro ("Minha conta") e pode editá-lo.
    canManage: () => true,
    canCreate: isStaff,
    canEditRow: (row, me) => me.type !== 'user' || row.username === me.username,
    list: (s) => list('/getuser', 'username', s),
    create: (v) =>
      api.post('/register', {
        name: v.name,
        email: v.email,
        username: v.username,
        password: v.password,
        phone: v.phone,
        type: v.type,
        image_url: v.image_url,
      }),
    alter: (pk, change, value) =>
      api.post('/alteruser', { valuePk: pk, change, valueChange: value }),
    remove: (pk) => api.delete('/deleteuser', { params: { pktodel: pk } }),
  },

  historico: {
    key: 'historico',
    label: 'Histórico',
    pk: 'id',
    readOnly: true,
    columns: [
      { name: 'id', label: 'ID' },
      {
        name: 'created_at',
        label: 'Data',
        format: (v) => {
          // SQLite devolve "AAAA-MM-DD HH:MM:SS" em UTC, sem fuso; o Postgres devolve ISO.
          const d = new Date(
            /[zZ]|[+-]\d\d:?\d\d$/.test(String(v)) ? v : String(v).replace(' ', 'T') + 'Z',
          );
          return Number.isNaN(d.getTime()) ? String(v) : d.toLocaleString('pt-BR');
        },
      },
      { name: 'username', label: 'Usuário' },
      { name: 'action', label: 'Ação' },
    ],
    fields: [],
    canManage: () => false,
    list: (s) => list('/gethistory', 'id', s),
  },
};
