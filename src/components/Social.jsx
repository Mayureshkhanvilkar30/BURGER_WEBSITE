const PICS = ['Thick burger with pink pickled onions in a shiny brioche bun', 'Patties searing on a smoky grill', 'Bacon cheeseburgers on a wooden board', 'Cheeseburger with red onion, tomato and lettuce'];
export default function Social() {
  return (
    <section className="social wrap" id="social">
      <div className="head" data-fx=""><h2>From the grill</h2><p>Follow us for updates and more.</p></div>
      <div className="social-row">
        {PICS.map((alt, i) => <figure data-fx="" key={alt}><img src={`${import.meta.env.BASE_URL}img/social-${i + 1}.webp`} width="900" height="640" data-kb="" alt={alt} /></figure>)}
      </div>
    </section>
  );
}
