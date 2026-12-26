import { useCallback, useEffect, useRef, useState } from 'react';

// Measures active play only. Opening a menu or leaving the app stops the clock.
export function useElapsedTime(active: boolean) {
  const elapsed = useRef(0);
  const started = useRef<number | null>(null);
  const [seconds, setSeconds] = useState(0);
  const reset = useCallback(() => {
    elapsed.current = 0;
    if (started.current !== null) started.current = performance.now();
    setSeconds(0);
  }, []);
  useEffect(() => {
    if (!active) { setSeconds(Math.floor(elapsed.current / 1000)); return; }
    started.current = performance.now();
    const interval = window.setInterval(() => {
      if (started.current !== null) setSeconds(Math.floor((elapsed.current + performance.now() - started.current) / 1000));
    }, 200);
    return () => {
      window.clearInterval(interval);
      if (started.current !== null) elapsed.current += performance.now() - started.current;
      started.current = null;
    };
  }, [active]);
  const time = String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');
  return { seconds, time, reset };
}
