import { Expand, BookOpen } from "lucide-react";
import { homeownerGuide as guide } from "../data/content";
import { BrandButton } from "./BrandButton";

export function GuideHero() {
  const full = "/claim-guide-1440.webp";
  return (
    <section
      aria-labelledby="guide-title"
      className="guide-hero blockspace text-white"
    >
      <div className="wrap grid items-center gap-9 min-[851px]:grid-cols-2">
        <div className="max-w-xl justify-self-center">
          <p className="flex items-center gap-3 text-sm uppercase tracking-widest font-extrabold">
            <BookOpen aria-hidden />
            <a
              href="#homeowners"
              className="text-white! underline underline-offset-4"
            >
              Homeowner guide
            </a>
          </p>
          <h2 id="guide-title">{guide.title}</h2>
          <p className="text-lg">{guide.copy}</p>
          <p className="mt-5 mb-3">{guide.contractor}</p>
          <BrandButton href="#contact">Get my free claim audit</BrandButton>
        </div>
        <a
          href={full}
          className="guide-preview block w-full max-w-[440px] justify-self-center rounded-xl"
          aria-label="View the full-size homeowner guide"
          aria-describedby="guide-summary"
        >
          <img
            src={full}
            srcSet={"/claim-guide-720.webp 720w, " + full + " 1440w"}
            sizes="(max-width: 480px) 94vw, 440px"
            width="1440"
            height="1875"
            loading="lazy"
            alt="Infinite Restorations insurance claim flyer"
            className="w-full rounded-xl shadow-brand border-4 border-white"
          />
          <span className="flex justify-center items-center gap-2 pt-3 font-bold text-white underline underline-offset-4">
            <Expand size={18} aria-hidden /> View full-size guide
          </span>
        </a>
        <p className="sr-only" id="guide-summary">
          {guide.summary}
        </p>
      </div>
    </section>
  );
}
