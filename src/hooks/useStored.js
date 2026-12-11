import { useEffect, useState } from 'react';
// useState that survives a refresh
export function useStored(key, initial) {
  const [value, set] = useState(() => { try { return JSON.parse(localStorage.getItem(key)) ?? initial; } catch { return initial; } });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode */ } }, [key, value]);
  return [value, set];
}
