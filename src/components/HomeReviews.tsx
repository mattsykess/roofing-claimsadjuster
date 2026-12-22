import { asset, pageUrl } from "../config/site";
import { Pause, Play, Star } from "lucide-react";
import { useEffect, useState, useRef } from "react";
import { reviews } from "./Testimonials";
import "./Testimonials.css";

const visible = reviews.slice(0, 3);
const quotes = [
  "All in all I\u2019m really happy with everything Ryan did for me and I highly recommend Infinite Restorations!",
  visible[1].more,
  "Ryan was thoughtful, thorough and very professional. " + visible[2].more,
];

export function HomeReviews() {
  const count = visible.length;
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const touch = useRef<Touch | null>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    setPlaying(!matchMedia("(prefers-reduced-motion: reduce)").matches);
    const observer = new IntersectionObserver(([entry]) =>
      setInView(entry.isIntersecting),
    );
    observer.observe(stage.current!);
    return () => observer.disconnect();
  }, []);
  function move(step: number) {
    setPlaying(false);
    setIndex((i) => (i + step + count) % count);
  }
  return (
    <section
      id="reviews"
      aria-labelledby="review-heading"
      className="wrap panel home-reviews text-center"
    >
      <div className="tag">What clients say</div>
      <h2 id="review-heading">
        Trusted Across Chicagoland: Real Reviews from Local Homeowners
      </h2>
      <p className="text-lg font-normal text-slate-700">
        Straight from Google: Authentic Reviews from Chicagoland
      </p>
      <div
        role="group"
        aria-label="Customer reviews"
        aria-roledescription="carousel"
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") move(-1);
          if (e.key === "ArrowRight") move(1);
        }}
      >
        <div
          className="review-stage font-normal"
          ref={stage}
          data-running={playing && inView}
          onAnimationEnd={(e) => {
            if (e.animationName === "review-time")
              setIndex((i) => (i + 1) % count);
          }}

          onTouchStart={(e) => {
            touch.current = e.nativeEvent.touches[0];
          }}
          onTouchEnd={(e) => {
            if (!touch.current) return;
            const point = e.changedTouches[0];
            const dx = point.clientX - touch.current.clientX;
            const dy = point.clientY - touch.current.clientY;
            touch.current = null;
            if (Math.abs(dx) > Math.max(40, Math.abs(dy)))
              move(dx < 0 ? 1 : -1);
          }}
        >
          {visible.map((review, i) => {
            const offset = (i - index + count) % count;
            const position =
              offset === 0
                ? "center"
                : offset === 1
                  ? "right"
                  : offset === count - 1
                    ? "left"
                    : "hidden";
            return (
              <div
                className="review-slide"
                key={review.name}
                data-position={position}
                onClick={() => {
                  if (offset) move(offset);
                }}
              >
                <figure inert={offset !== 0}>
                  <div className="flex items-center justify-between">
                    <span
                      className="text-amber-500"
                      aria-label="5 out of 5 stars"
                      role="img"
                    >
                      &#9733;&#9733;&#9733;&#9733;&#9733;
                    </span>
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path
                        fill="#4285F4"
                        d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.4a5.5 5.5 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.6-5.2 3.6-8.8"
                      />
                      <path
                        fill="#34A853"
                        d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.9-3a7.2 7.2 0 0 1-10.8-3.8h-4v3.1A12 12 0 0 0 12 24"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.2 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 4.7c1.8 0 3.4.6 4.6 1.8l3.5-3.4A12 12 0 0 0 1.2 6.6l4 3.1a7.2 7.2 0 0 1 6.8-5"
                      />
                    </svg>
                  </div>
                  <blockquote>&ldquo;{quotes[i]}&rdquo;</blockquote>
                  <figcaption>
                    <img
                      src={asset("/" + review.photo + ".webp")}
                      width="40"
                      height="40"
                      alt=""
                      className="rounded-full"
                    />
                    <div>
                      <b className="text-brand">{review.name}</b>
                      <span className="block text-sm">Google review</span>
                    </div>
                  </figcaption>
                </figure>
              </div>
            );
          })}
          <button
            type="button"
            className="review-toggle"
            aria-label={playing ? "Pause reviews" : "Play reviews"}
            onClick={() => setPlaying(!playing)}
          >
            {playing ? <Pause size={14} /> : <Play size={14} />}
          </button>
        </div>
        <div className="review-dots">
          {visible.map((review, i) => (
            <button
              key={review.name}
              type="button"
              aria-label={"Show review by " + review.name}
              aria-current={index === i}
              onClick={() => move(i - index)}
            />
          ))}
        </div>
      </div>
      <div className="review-links">
        <a href={pageUrl("/reviews/")}>
          <Star />
          See all testimonials
        </a>
        <a href="https://www.google.com/search?q=Infinite+Restorations+Schaumburg+IL+reviews">
          <Star />
          Read Google reviews
        </a>
      </div>
    </section>
  );
}
