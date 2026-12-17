import { ShoppingBasket } from 'lucide-react';

/** Marca do Mercado: cesta em um quadrado verde (mesma cor dos botões). */
export default function Logo({ size = 36 }: { size?: number }) {
  return (
    <span className="logo-mark" style={{ width: size, height: size }} aria-hidden>
      <ShoppingBasket size={Math.round(size * 0.58)} strokeWidth={2.2} />
    </span>
  );
}
