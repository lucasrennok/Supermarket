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

export interface Resource {
  key: string;
  label: string;
  pk: string;
  columns: { name: string; label: string }[];
  fields: FieldDef[];
  readOnly?: boolean;
  canManage: (type: string) => boolean;
  list: (search: string) => Promise<any[]>;
  create?: (v: Record<string, string>) => Promise<unknown>;
  alter?: (pk: string, change: string, value: string) => Promise<unknown>;
  remove?: (pk: string) => Promise<unknown>;
  loadOptions?: (fields: FieldDef[]) => Promise<void>;
}

const isStaff = (t: string) => t === 'admin' || t === 'dev';

export const RESOURCES: Record<string, Resource> = {
  categorias: {
    key: 'categorias',
    label: 'Categoria',
    pk: 'name',
    columns: [
      { name: 'name', label: 'Nome' },
      { name: 'description', label: 'Descrição' },
    ],
    fields: [
      { name: 'name', label: 'Nome', required: true },
      { name: 'description', label: 'Descrição', type: 'textarea', required: true },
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
      { name: 'id', label: 'ID' },
      { name: 'name', label: 'Nome' },
      { name: 'category', label: 'Categoria' },
      { name: 'description', label: 'Descrição' },
    ],
    fields: [
      { name: 'name', label: 'Nome', required: true },
      { name: 'description', label: 'Descrição', type: 'textarea', required: true },
      { name: 'image_url', label: 'URL da imagem', required: true },
      { name: 'category', label: 'Categoria', type: 'select', required: true },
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
    pk: 'id',
    columns: [
      { name: 'id', label: 'ID' },
      { name: 'product_id', label: 'Produto' },
      { name: 'price', label: 'Preço' },
      { name: 'quantity', label: 'Qtd.' },
      { name: 'quantity_type', label: 'Unid.' },
      { name: 'provider', label: 'Fornecedor' },
      { name: 'status', label: 'Status' },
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
      { name: 'status', label: 'Status', required: true },
    ],
    canManage: () => true, // o backend garante que user só mexe nas próprias
    list: (s) => list('/getoffer', 'id', s),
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
      if (f) f.options = prods.map((p) => ({ value: String(p.id), label: `${p.id} — ${p.name}` }));
    },
  },

  usuarios: {
    key: 'usuarios',
    label: 'Usuário',
    pk: 'username',
    columns: [
      { name: 'username', label: 'Usuário' },
      { name: 'name', label: 'Nome' },
      { name: 'email', label: 'E-mail' },
      { name: 'phone', label: 'Telefone' },
      { name: 'type', label: 'Tipo' },
    ],
    fields: [
      { name: 'username', label: 'Usuário', required: true, editable: false },
      { name: 'name', label: 'Nome', required: true },
      { name: 'email', label: 'E-mail', required: true },
      { name: 'phone', label: 'Telefone', required: true },
      { name: 'password', label: 'Senha', type: 'password', required: true, editable: false },
      {
        name: 'type',
        label: 'Tipo',
        type: 'select',
        options: [
          { value: 'user', label: 'Usuário' },
          { value: 'admin', label: 'Admin' },
          { value: 'dev', label: 'Dev' },
        ],
        required: true,
      },
      { name: 'image_url', label: 'URL da imagem', required: true },
    ],
    canManage: isStaff,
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
      { name: 'created_at', label: 'Data' },
      { name: 'username', label: 'Usuário' },
      { name: 'action', label: 'Ação' },
    ],
    fields: [],
    canManage: () => false,
    list: (s) => list('/gethistory', 'id', s),
  },
};
