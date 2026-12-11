const PATHS = {
  arrow: 'M7 17 17 7M9 7h8v8',
  down: 'M12 5v14M6 13l6 6 6-6',
  right: 'M5 12h14M13 6l6 6-6 6',
  plus: 'M12 5v14M5 12h14',
  pen: 'm4 20 1-5L16 4l4 4L9 19l-5 1Z',
  bag: 'M5 8h14l1 12H4L5 8ZM8.5 10V7a3.5 3.5 0 0 1 7 0v3',
  instagram: 'M9 4h6a5 5 0 0 1 5 5v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9a5 5 0 0 1 5-5ZM8.5 12a3.5 3.5 0 1 0 7 0 3.5 3.5 0 1 0-7 0M16.7 7.3h.01',
  facebook: 'M15 5h-1.5C11.8 5 11 6 11 7.5V20M8 12h6.5',
  x: 'm5 5 14 14M19 5 5 19',
};
export default function Icon({ name }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d={PATHS[name]} /></svg>;
}
