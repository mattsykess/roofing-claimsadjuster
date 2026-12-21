import { useEffect, useState } from "react";

const key = "audit:retryAt";
function read() {
  try {
    return Number(localStorage.getItem(key)) || 0;
  } catch {
    return 0;
  }
}
export function useCooldown() {
  const [until, setUntil] = useState(0);
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    function sync() {
      setUntil(read());
      setNow(Date.now());
    }
    sync();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  const waiting = until > now;
  useEffect(() => {
    if (!waiting) return;
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, [waiting]);
  function start() {
    const deadline = Date.now() + 60000;
    setNow(Date.now());
    setUntil(deadline);
    try {
      localStorage.setItem(key, String(deadline));
    } catch {
      /* Keep the in-memory timer if browser storage is disabled. */
    }
  }
  return { seconds: Math.max(0, Math.ceil((until - now) / 1000)), start };
}
