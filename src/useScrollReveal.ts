import { useEffect } from "react";

export function useScrollReveal() {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        // Skip content already visible on load or reached by a jump link.
        if (
          entry.boundingClientRect.top > window.innerHeight * 0.6 &&
          !entry.target.matches(":focus-within") &&
          window.matchMedia("(prefers-reduced-motion: no-preference)").matches
        ) {
          const clear = () => entry.target.classList.remove("scroll-reveal");
          entry.target.addEventListener("animationend", clear, { once: true });
          entry.target.addEventListener("animationcancel", clear, {
            once: true,
          });
          entry.target.classList.add("scroll-reveal");
        }
      }
    });
    document
      .querySelectorAll(
        "#main section:not(#contact) h2, #main .grid4 > *, #how-it-works article, #homeowners li, #projects figure, #reviews figure, #main .split > img",
      )
      .forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);
}
