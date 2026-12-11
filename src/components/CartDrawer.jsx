import { useState } from 'react';
import site from '../data/site.js';
import { money } from '../lib/money.js';
import Dialog from './Dialog.jsx';

export default function CartDrawer({ open, onClose, cart }) {
  const [warn, setWarn] = useState(false);
  const send = () => {
    if (!site.whatsapp) return setWarn(true);
    const msg = `Hi Voyager Burger! I'd like to order:\n${cart.lines.map((l) => `${l.n} x ${l.name}`).join('\n')}\nTotal: ${money(cart.total)}`;
    window.open(`https://wa.me/${site.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  };
  return (
    <Dialog open={open} onClose={onClose} className="drawer" title="Your order">
      {!cart.count ? (
        <><p className="empty">Nothing here yet. Add a burger from the menu and it will show up here.</p><a className="btn" href="#menu">See the menu</a></>
      ) : (
        <>
          {cart.lines.map((l) => (
            <div className="line" key={l.id}>
              <div><h3>{l.name}</h3><small>{money(l.price)} each</small></div>
              <div className="qty">
                <button onClick={() => cart.change(l.id, -1)} aria-label={`One less ${l.name}`}>−</button><span>{l.n}</span>
                <button onClick={() => cart.change(l.id, 1)} aria-label={`One more ${l.name}`}>+</button>
              </div>
              <b>{money(l.n * l.price)}</b>
            </div>
          ))}
          <div className="total"><span>Total</span><span>{money(cart.total)}</span></div>
          <button className="btn" onClick={send}>Send order on WhatsApp</button>
          <p className="note" role="status">{warn ? "Ordering isn't switched on yet: add your WhatsApp number in src/data/site.js." : 'WhatsApp opens with your order typed out. Press send there to confirm it.'}</p>
        </>
      )}
    </Dialog>
  );
}
