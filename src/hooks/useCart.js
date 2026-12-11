import { useStored } from './useStored.js';
export function useCart(items) {
  const [qty, setQty] = useStored('voyager-cart', {});
  const lines = items.filter((m) => qty[m.id] > 0).map((m) => ({ ...m, n: qty[m.id] }));
  return {
    lines,
    count: lines.reduce((s, l) => s + l.n, 0),
    total: lines.reduce((s, l) => s + l.n * l.price, 0),
    change: (id, by) => setQty((q) => ({ ...q, [id]: Math.max(0, (q[id] || 0) + by) })),
  };
}
