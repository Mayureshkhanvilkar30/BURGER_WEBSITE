import { useState } from 'react';
import site from '../data/site.js';
import Icon from './Icon.jsx';

function Newsletter() {
  const [note, setNote] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    try {
      const r = await fetch(site.newsletterUrl, { method: 'POST', headers: { Accept: 'application/json' }, body: new URLSearchParams(new FormData(form)) });
      if (!r.ok) throw new Error(r.status);
      form.reset(); setNote("You're subscribed.");
    } catch { setNote("That didn't go through. Please try again."); }
  };
  return (
    <form onSubmit={submit}>
      <label htmlFor="newsMail">Subscribe to our newsletter</label>
      <div><input id="newsMail" name="email" type="email" required placeholder="Your email" autoComplete="email" /><button aria-label="Subscribe"><Icon name="right" /></button></div>
      <p role="status">{note}</p>
    </form>
  );
}

// Only shows what has been filled in inside data/site.js
export default function Footer() {
  const social = Object.entries(site.social).filter(([, url]) => url);
  return (
    <footer className="foot">
      <div className="wrap foot-in">
        <a className="brand" href="#home"><img src={import.meta.env.BASE_URL + 'logo.svg'} alt="" width="64" height="64" /><span>Voyager Burger</span></a>
        {(site.phone || site.email || site.address) && (
          <address>
            {site.phone && <a href={`tel:${site.phone.replace(/[^+\d]/g, '')}`}>{site.phone}</a>}
            {site.email && <a href={`mailto:${site.email}`}>{site.email}</a>}
            {site.address && <span>{site.address}</span>}
          </address>
        )}
        {site.newsletterUrl && <Newsletter />}
        {social.length > 0 && <div className="soc">{social.map(([k, url]) => <a key={k} href={url} target="_blank" rel="noopener" aria-label={k}><Icon name={k} /></a>)}</div>}
        <a className="btn" href="#menu">Order now</a>
      </div>
    </footer>
  );
}
