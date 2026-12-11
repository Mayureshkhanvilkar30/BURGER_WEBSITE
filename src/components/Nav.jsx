import { useEffect, useState } from 'react';
import { sectionTop } from '../lib/travel.js';
import Icon from './Icon.jsx';

const LINKS = [['home', 'Home'], ['about', "How it's made"], ['menu', 'Menu'], ['reviews', 'Reviews']];

export default function Nav({ ready, count, onBag }) {
  const [active, setActive] = useState('home');
  useEffect(() => {
    const onScroll = () => {
      const y = scrollY + innerHeight * 0.4;
      setActive(y > sectionTop('reviews') ? 'reviews' : y > sectionTop('menu') ? 'menu' : scrollY > innerHeight * 0.8 ? 'about' : 'home');
    };
    addEventListener('scroll', onScroll, { passive: true });
    return () => removeEventListener('scroll', onScroll);
  }, []);
  return (
    <header className={`nav${ready ? '' : ' up'}`}>
      <a className="brand" href="#home"><img src={import.meta.env.BASE_URL + 'logo.svg'} alt="" width="44" height="44" /><span>Voyager Burger</span></a>
      <nav aria-label="Main">
        {LINKS.map(([id, label]) => <a key={id} href={`#${id}`} className={active === id ? 'on' : ''} aria-current={active === id ? 'true' : undefined}>{label}</a>)}
      </nav>
      <button className="bag" onClick={onBag} aria-label={`Open your order, ${count} items`}>
        <Icon name="bag" /><b key={count} className={count ? 'bump' : ''}>{count}</b>
      </button>
    </header>
  );
}
