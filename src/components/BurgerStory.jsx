import { useEffect, useRef } from 'react';
import { createStage, stepScroll } from '../three/stage.js';
import { calm } from '../lib/util.js';
import { sectionTop } from '../lib/travel.js';
import Icon from './Icon.jsx';

const IMG = import.meta.env.BASE_URL + 'img/';
// floating food in the hero. depth: how fast it moves compared to the page
const BITS = [
  { img: 'bit-tomato', depth: 1.5, style: { '--x': '36%', '--y': '81%', '--s': '8vw', '--r': '-12deg' } },
  { img: 'bit-lettuce', depth: 1.1, style: { '--x': '80%', '--y': '17%', '--s': '9vw', '--r': '20deg' } },
  { img: 'bit-onion', depth: 0.7, style: { '--x': '45%', '--y': '15%', '--s': '5vw', '--r': '8deg' } },
  { img: 'bit-tomato', depth: 2.4, style: { '--x': '94%', '--y': '82%', '--s': '12vw', '--r': '24deg', '--b': '3px' } },
  { img: 'bit-lettuce', depth: 0.9, style: { '--x': '1%', '--y': '77%', '--s': '13vw', '--r': '10deg', '--b': '4px' } },
];

// Hero + scroll story. React draws the markup once; the 3D stage then moves it every frame.
export default function BurgerStory({ layers, stageRef, onProgress, onReady }) {
  const pin = useRef(null);

  useEffect(() => {
    let raf = 0, stage = null, dead = false;
    const onResize = () => stage?.resize();
    (async () => {
      try {
        stage = await createStage(pin.current, layers, onProgress);
        if (dead) return stage.dispose();
        stageRef.current = stage;
      } catch (err) {
        console.warn('3D is not available here, showing the simple version.', err);
        document.documentElement.classList.add('no-webgl');
      }
      const id = location.hash.slice(1);
      onReady();
      requestAnimationFrame(() => {
        if (id && document.getElementById(id)) { scrollTo({ top: sectionTop(id), behavior: 'instant' }); if (stage) stage.snap = true; }
      });
      if (!stage) return;
      addEventListener('resize', onResize);
      const loop = (now) => { stage.frame(now); raf = requestAnimationFrame(loop); };
      raf = requestAnimationFrame(loop);
      setTimeout(() => stage.start(), calm ? 0 : 450);
    })();
    return () => { dead = true; cancelAnimationFrame(raf); removeEventListener('resize', onResize); stage?.dispose(); };
  }, []);

  return (
    <section className="stage" id="home" aria-label="Voyager Burger">
      <span className="anchor" id="about" />
      <div className="pin" ref={pin}>
        <div className="disc" />
        <h1 className="title"><span>Voyager</span><span>Burger</span></h1>
        <canvas className="scene" aria-hidden="true" />
        <img className="fallback" src={IMG + 'burger.webp'} alt="Voyager burger with lettuce, tomato, onion, pickles and cheese" loading="lazy" />

        <div className="bits" aria-hidden="true">
          {BITS.map((b, i) => <img key={i} className={`${b.img} b${i}`} src={`${IMG}${b.img}.webp`} alt="" style={b.style} data-d={b.depth} />)}
        </div>

        <div className="hero-sub"><p>Delicious burgers,{' '}<br />made fresh</p></div>
        <div className="hero-cta"><a className="btn" href="#menu">Order now <Icon name="arrow" /></a></div>
        <p className="hint"><i />Scroll to open, drag to turn</p>

        <div className="open-line">
          <h2>Let's open{' '}<br />it up</h2>
          <p>Eight layers, built to order.{' '}<br />Here's what goes into each one.</p>
        </div>

        <svg className="leader" aria-hidden="true"><path /><circle r="5" /></svg>
        <div className="steps">
          {layers.map((l) => (
            <article className="step" key={l.tab} style={{ '--bg': l.bg }}>
              <div className="step-a"><h2>{l.title}</h2><p>{l.text}</p></div>
              <div className="step-b"><h3>How we make it</h3><ol>{l.steps.map((s) => <li key={s}>{s}</li>)}</ol></div>
            </article>
          ))}
        </div>
        <div className="tabs" role="group" aria-label="Burger layers">
          {layers.map((l, i) => (
            <button key={l.tab} onClick={() => scrollTo({ top: stepScroll(i) * innerHeight, behavior: calm ? 'instant' : 'smooth' })}>{l.tab}</button>
          ))}
        </div>

        <div className="explore">
          <h2>That's the build.<br />Now pick yours.</h2>
          <a className="btn btn-lg" href="#menu" data-dive="">Explore the menu <Icon name="down" /></a>
        </div>
      </div>
    </section>
  );
}
