import { useEffect, useState } from 'react';
const LAYERS = ['top', 'lettuce', 'tomato', 'onion', 'pickle', 'cheese', 'patty', 'base'];

// Stacks a burger from the base up while the 3D parts are being built
export default function Loader({ done, total, ready }) {
  const [gone, setGone] = useState(false);
  useEffect(() => {
    document.body.style.overflow = ready ? '' : 'hidden';
    if (!ready) return;
    const t = setTimeout(() => setGone(true), 950);
    return () => clearTimeout(t);
  }, [ready]);
  if (gone) return null;
  return (
    <div className={`loader${ready ? ' done' : ''}`} role="status" aria-label="Loading">
      <div className="loader-in">
        <div className="stack" aria-hidden="true">
          {LAYERS.map((l, i) => <i key={l} className={`l-${l}${LAYERS.length - i <= done ? ' in' : ''}`} />)}
        </div>
        <p className="loader-name">Voyager Burger</p>
        <p className="loader-pct">{Math.round((done / total) * 100)}%</p>
      </div>
    </div>
  );
}
