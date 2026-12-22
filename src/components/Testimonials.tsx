import { asset } from "../config/site";

import { Count } from "./Motion";
import { useId, useState } from "react";

export const reviews = [
  {
    name: "Darryl Luke",
    photo: "darryl-luke",
    quote:
      "After a hailstorm came through last year, I called a few contractors to see if I had enough roof damage to file a claim. They all said there was some damage, but not enough to hassle with State Farm.",
    more: "Even a year later they came back to fix a piece on the soffit that popped out.",
  },
  {
    name: "Jennifer Atienza",
    photo: "jennifer-atienza",
    quote:
      "Ryan worked hard in getting approval from our insurance to have our sidings, roof and gutters renovated. He didn’t give up and continuously provide proof that our home needs serious renovations.",
    more: "He is very professional and knowledgeable as well.",
  },
  {
    name: "Battle Field",
    photo: "battle-field",
    quote:
      "My wife and I are so happy we chose Infinite Renovations. Ryan was thoughtful, thorough and very professional.",
    more: "He walked me through everything I needed to know about the claim and the repairs needed.",
  },
  {
    name: "Chris Medina",
    photo: "chris-medina",
    quote: "Communication was great",
    context:
      "Chris described the updates he received during a bathroom and hallway renovation.",
  },
  {
    name: "Effie Hubahib",
    photo: null,
    quote: "They were professional, informative, and efficient.",
    context:
      "Effie described a property inspection and an insurance claim involving the roof, gutters and window trim.",
  },
  {
    name: "Lo LoPresto",
    photo: "lo-lopresto",
    quote: "He was polite and professional",
    context:
      "Lo described scheduling a door replacement and getting explanations throughout the project.",
  },
];

type Review = {
  name: string;
  quote: string;
  photo?: string | null;
  more?: string;
  context?: string;
};

function ReviewCard({
  review,
  fullText,
}: {
  review: Review;
  fullText: boolean;
}) {
  const id = useId();
  const [expanded, setExpanded] = useState(false);
  const { name, quote, more, context } = review;
  const photo =
    review.photo ?? reviews.find((item) => item.name === name)?.photo;
  const expandable = fullText ? quote.length > 150 : Boolean(more);
  return (
    <figure className="review-card relative flex flex-col items-center bg-white rounded-2xl border border-blue-100 shadow-brand px-6 pt-12 pb-7">
      <span
        aria-hidden
        className="absolute left-4 top-2 text-6xl leading-none text-blue-100 font-heading"
      >
        “
      </span>
      <figcaption>
        <span
          className="absolute left-1/2 -translate-x-1/2 -top-8 size-16 rounded-xl shadow-lg bg-brand border-2 border-brand overflow-hidden grid place-items-center text-white font-bold text-2xl"
          aria-hidden
        >
          {photo ? (
            <img
              className="size-full object-cover"
              src={asset("/" + photo + ".webp")}
              alt=""
              width="62"
              height="62"
              loading="lazy"
            />
          ) : (
            name[0]
          )}
        </span>
        <span className="block text-xl font-bold text-brand">{name}</span>
        <span className="block uppercase tracking-widest text-xs text-slate-500 mt-1">
          Google review
        </span>
      </figcaption>
      <span className="my-5 h-0.5 w-9 bg-blue-400" />
      <div id={id} className="text-slate-600 leading-8">
        <blockquote
          className={expanded || !expandable ? "italic" : "italic line-clamp-4"}
        >
          {fullText ? (
            quote
          ) : (
            <>
              “{quote}
              {expanded && more && " … " + more}”
            </>
          )}
        </blockquote>
        {context && <p className="mt-3 text-sm leading-6">{context}</p>}
      </div>
      {expandable && (
        <button
          type="button"
          className="my-2 py-2 text-sm text-dark font-bold underline underline-offset-4"
          aria-expanded={expanded}
          aria-controls={id}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? "Show less" : "Read more"}
          <span className="sr-only"> · {name}</span>
        </button>
      )}
      <div
        className="mt-auto pt-4 text-amber-700 tracking-widest"
        role="img"
        aria-label="5 out of 5 stars"
      >
        ★★★★★
      </div>
    </figure>
  );
}

export function Testimonials({ entries }: { entries?: Review[] }) {
  return (
    <section
      id="reviews"
      aria-labelledby="review-heading"
      className="wrap panel pad text-center"
    >
      <div className="tag feature-count mb-2">
        {entries ? (
          "Featured reviews"
        ) : (
          <>
            <Count value={reviews.length} /> featured reviews
          </>
        )}
      </div>
      <h2 id="review-heading" className="mt-0">
        Customer Reviews
      </h2>
      <p className="font-normal text-slate-700 text-lg max-w-3xl mx-auto">
        Selected five-star Google reviews of Infinite Restorations covering
        insurance claims, repairs and customer service.
      </p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-14 mt-16 font-normal">
        {(entries ?? reviews).map((review) => (
          <ReviewCard review={review} fullText={!!entries} key={review.name} />
        ))}
      </div>
    </section>
  );
}
