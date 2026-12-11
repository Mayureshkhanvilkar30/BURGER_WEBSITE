import Dialog from './Dialog.jsx';

export default function ReviewDialog({ open, onClose, onSave }) {
  const submit = (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    onSave({ name: f.get('name'), text: f.get('text'), stars: +f.get('stars') });
  };
  return (
    <Dialog open={open} onClose={onClose} className="modal" title="Write a review">
      <form onSubmit={submit}>
        <fieldset className="rate"><legend>Your rating</legend>
          <div>{[5, 4, 3, 2, 1].map((n) => [
            <input key={`i${n}`} type="radio" name="stars" id={`s${n}`} value={n} defaultChecked={n === 5} />,
            <label key={`l${n}`} htmlFor={`s${n}`} aria-label={`${n} star${n > 1 ? 's' : ''}`}>★</label>,
          ])}</div>
        </fieldset>
        <label>Name<input name="name" required maxLength={40} autoComplete="name" /></label>
        <label>Review<textarea name="text" required maxLength={160} rows={3} /></label>
        <button className="btn">Post review</button>
      </form>
    </Dialog>
  );
}
