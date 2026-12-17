import { useEffect, useMemo, useState } from 'react';
import { PackageOpen, Search } from 'lucide-react';
import api, { imageSrc } from '../api';

// Ofertas pausadas ou esgotadas não aparecem para quem está comprando.
const HIDDEN_STATUS = ['pausada', 'esgotada'];

function firstArray(data: Record<string, unknown>): any[] {
  for (const k of Object.keys(data)) if (Array.isArray(data[k])) return data[k] as any[];
  return [];
}

export default function Catalog() {
  const [products, setProducts] = useState<any[]>([]);
  const [offers, setOffers] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const params = { filter: 'all', textSearch: '', order: 'asc', columnOrder: 'id' };
        const [p, o] = await Promise.all([
          api.get('/getproduct', { params }),
          api.get('/getoffer', { params }),
        ]);
        setProducts(firstArray(p.data));
        setOffers(firstArray(o.data));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const offersByProduct = useMemo(() => {
    const map: Record<string, any[]> = {};
    for (const o of offers) {
      if (HIDDEN_STATUS.includes(String(o.status))) continue;
      const k = String(o.product_id);
      (map[k] = map[k] || []).push(o);
    }
    return map;
  }, [offers]);

  const filtered = products.filter((p) => {
    const q = search.toLowerCase();
    return (
      !q || String(p.name).toLowerCase().includes(q) || String(p.category).toLowerCase().includes(q)
    );
  });

  return (
    <div>
      <div className="toolbar">
        <div className="search">
          <Search size={16} className="search-icon" aria-hidden />
          <input
            placeholder="Buscar produto ou categoria..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="card">
          <div className="empty">Carregando catálogo...</div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="card">
          <div className="empty">Nenhum produto disponível.</div>
        </div>
      ) : (
        <div className="catalog">
          {filtered.map((p) => {
            const list = offersByProduct[String(p.id)] || [];
            return (
              <div className="product-card" key={p.id}>
                <div className="product-image">
                  <PackageOpen size={40} strokeWidth={1.5} aria-hidden />
                  {p.image_url && (
                    <img
                      src={imageSrc(p.image_url)}
                      alt={p.name}
                      onError={(e) => (e.currentTarget.style.display = 'none')}
                    />
                  )}
                </div>
                <div className="body">
                  <span className="cat">{p.category}</span>
                  <h3>{p.name}</h3>
                  {p.description && <p>{p.description}</p>}
                </div>
                <div className="offers">
                  {list.length === 0 ? (
                    <span style={{ color: 'var(--muted)' }}>Sem ofertas</span>
                  ) : (
                    list.map((o) => (
                      <div className="offer-line" key={o.id}>
                        <span>
                          {o.quantity} {o.quantity_type}
                          <small className="provider"> · {o.provider}</small>
                        </span>
                        <span className="price">
                          R$ {Number(o.price).toFixed(2).replace('.', ',')}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
