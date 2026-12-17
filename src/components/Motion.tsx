import { useEffect, useRef, useState } from "react";

export function ReadingProgress() {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const update = () => {
      const distance =
        document.documentElement.scrollHeight - window.innerHeight;
      const fraction =
        distance > 0 ? Math.min(1, Math.max(0, window.scrollY / distance)) : 0;
      if (bar.current) bar.current.style.transform = "scaleX(" + fraction + ")";
    };
    const resize = new ResizeObserver(update);
    resize.observe(document.body);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
    return () => {
      resize.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return (
    <div
      aria-hidden
      ref={bar}
      className="fixed top-0 inset-x-0 h-1 z-50 origin-left pointer-events-none bg-gradient-to-r from-dark via-brand to-sky-400"
    />
  );
}

export function Count({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(value);
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return;
    let timer: number;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      let n = 0;
      setDisplay(0);
      timer = window.setInterval(() => {
        n++;
        setDisplay(n);
        if (n >= value) window.clearInterval(timer);
      }, 90);
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      window.clearInterval(timer);
    };
  }, [value]);
  return (
    <>
      <span ref={ref} className="tabular-nums" aria-hidden>
        {display}
      </span>
      <span className="sr-only">{value}</span>
    </>
  );
}
