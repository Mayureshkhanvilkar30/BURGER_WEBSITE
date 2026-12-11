import Icon from './Icon.jsx';

export default function Reviews({ reviews, onWrite }) {
  return (
    <section className="reviews wrap" id="reviews">
      <div className="row-head" data-fx=""><h2>Reviews</h2><button className="btn-line" onClick={onWrite}><Icon name="pen" />Write a review</button></div>
      <div className="review-grid">
        {reviews.map((r, i) => (
          <article className="review" data-fx="" key={reviews.length - i}>
            <div className="avatar" aria-hidden="true">{(r.name.trim()[0] || 'V').toUpperCase()}</div>
            <h3>{r.name}</h3>
            <div className="stars"><i style={{ '--w': `${r.stars * 20}%` }} aria-hidden="true">★★★★★</i><span aria-label={`${r.stars} out of 5`}>{r.stars.toFixed(1)}</span></div>
            <p>{r.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
