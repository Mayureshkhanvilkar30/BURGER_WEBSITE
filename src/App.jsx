import { useCallback, useEffect, useRef, useState } from 'react';
import site from './data/site.js';
import { useCart } from './hooks/useCart.js';
import { useStored } from './hooks/useStored.js';
import { refreshScrollFx, useScrollFx } from './hooks/useScrollFx.js';
import { travelTo } from './lib/travel.js';
import Loader from './components/Loader.jsx';
import Nav from './components/Nav.jsx';
import BurgerStory from './components/BurgerStory.jsx';
import Menu from './components/Menu.jsx';
import Reviews from './components/Reviews.jsx';
import Social from './components/Social.jsx';
import Footer from './components/Footer.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import ReviewDialog from './components/ReviewDialog.jsx';
import Toast from './components/Toast.jsx';

export default function App() {
  const [layersReady, setLayersReady] = useState(0); // how many burger layers are built, drives the loader
  const [ready, setReady] = useState(false);
  const [dialog, setDialog] = useState(null); // 'cart' | 'review' | null
  const [toast, setToast] = useState(null);
  const [ownReviews, setOwnReviews] = useStored('voyager-reviews', []);
  const cart = useCart([...site.menu, site.combo]);
  const stage = useRef(null); // the running 3D scene

  useScrollFx();
  useEffect(() => { refreshScrollFx(); }, [ready, ownReviews]);

  const say = useCallback((text) => setToast({ text, key: Date.now() }), []);
  const add = (item) => { cart.change(item.id, 1); say(`${item.name} added to your order.`); };

  // every in-page link goes through one place, so far jumps get the zoom wipe
  const onClick = (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    e.preventDefault();
    setDialog(null);
    const id = a.hash.slice(1), r = a.getBoundingClientRect();
    travelTo(id, { from: [r.x + r.width / 2, r.y + r.height / 2], dive: 'dive' in a.dataset, stage: stage.current });
    history.replaceState(null, '', a.hash);
    if (a.classList.contains('skip')) document.getElementById(id).focus({ preventScroll: true });
  };

  return (
    <div onClick={onClick}>
      <Loader done={layersReady} total={site.layers.length} ready={ready} />
      <a className="skip" href="#menu">Skip to the menu</a>
      <Nav ready={ready} count={cart.count} onBag={() => setDialog('cart')} />
      <main>
        <BurgerStory layers={site.layers} stageRef={stage} onProgress={setLayersReady} onReady={() => setReady(true)} />
        <Menu items={site.menu} combo={site.combo} onAdd={add} />
        <Reviews reviews={[...ownReviews, ...site.reviews]} onWrite={() => setDialog('review')} />
        <Social />
      </main>
      <Footer />
      <CartDrawer open={dialog === 'cart'} onClose={() => setDialog(null)} cart={cart} />
      <ReviewDialog
        open={dialog === 'review'}
        onClose={() => setDialog(null)}
        onSave={(r) => { setOwnReviews([r, ...ownReviews].slice(0, 6)); setDialog(null); say('Thanks! Your review is saved on this device.'); }}
      />
      <div className="wipe" id="wipe" aria-hidden="true" />
      <Toast message={toast} />
    </div>
  );
}
