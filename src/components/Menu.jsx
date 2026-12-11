import { money } from '../lib/money.js';
import Icon from './Icon.jsx';

const IMG = import.meta.env.BASE_URL + 'img/';
const BURST = Array.from({ length: 36 }, (_, i) => {
  const a = (i / 36) * Math.PI * 2, r = i % 2 ? 43 : 50;
  return `${(50 + r * Math.cos(a)).toFixed(1)},${(50 + r * Math.sin(a)).toFixed(1)}`;
}).join(' ');
// p = parallax speed
const FLYING = [
  ['bit-lettuce', 0.16, '2%', '-9%', '24%', '-20deg'], ['bit-onion', 0.09, '31%', '-12%', '14%', '30deg'],
  ['bit-tomato', 0.22, '50%', '-11%', '17%', '8deg'], ['bit-onion', 0.28, '86%', '10%', '12%', '-24deg'],
  ['bit-tomato', 0.13, '-5%', '16%', '12%', '60deg'],
];

function Card({ item, onAdd }) {
  return (
    <article className="card" data-fx="">
      <div className="card-img"><img src={`${IMG}${item.img}.webp`} width="720" height="660" alt={`${item.name} burger`} data-kb="" /></div>
      {item.badge && <div className="burst"><svg viewBox="0 0 100 100" aria-hidden="true"><polygon points={BURST} /></svg><span>{item.badge}</span></div>}
      <div className="card-b">
        <h3>{item.name}</h3><p>{item.text}</p>
        <div className="buy"><b>{money(item.price)}</b><button className="add" onClick={() => onAdd(item)} aria-label={`Add ${item.name} to your order`}><Icon name="plus" /></button></div>
      </div>
    </article>
  );
}

export default function Menu({ items, combo, onAdd }) {
  return (
    <section className="menu wrap" id="menu" tabIndex={-1}>
      <div className="menu-main">
        <div className="head" data-fx=""><h2>Menu</h2><p>Built fresh when you order.</p></div>
        <div className="cards">{items.map((m) => <Card key={m.id} item={m} onAdd={onAdd} />)}</div>
      </div>
      <aside className="deal" aria-labelledby="dealT">
        <div className="deal-blob" data-p="-0.06" />
        <h2 id="dealT" data-fx="">Hot deals</h2>
        <div className="ribbon" data-p="0.05"><span>Free<br />delivery</span></div>
        <div className="deal-art">
          <div className="deal-disc" data-zoom="" />
          <img className="deal-combo" src={IMG + 'combo.webp'} width="1200" height="1000" alt="Voyager Special with fries" />
          {FLYING.map(([img, p, left, top, width, r]) => <img key={img + left} src={`${IMG}${img}.webp`} alt="" data-p={p} style={{ left, top, width, '--r': r }} />)}
        </div>
        <div className="deal-foot" data-fx="">
          <div><h3>{combo.name}</h3><p>{combo.text}</p></div>
          <button className="btn" onClick={() => onAdd(combo)}>Add for {money(combo.price)}</button>
        </div>
      </aside>
    </section>
  );
}
