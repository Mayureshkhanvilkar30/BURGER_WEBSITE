import { useEffect, useState } from 'react';
export default function Toast({ message }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!message) return;
    setOn(true);
    const t = setTimeout(() => setOn(false), 3400);
    return () => clearTimeout(t);
  }, [message]);
  return <div className={`toast${on ? ' on' : ''}`} role="status">{message?.text}</div>;
}
