import { asset } from "../config/site";
import { BrandButton } from "./BrandButton";
import { site } from "../config/site";
import { Expand, BookOpen, Phone } from "lucide-react";
import { homeownerGuide as guide } from "../data/content";

export function GuideHero({ hideCaption }: { hideCaption?: boolean }) {
  const full = asset("/claim-guide-1440.webp");
  return (
    <section
      aria-labelledby="guide-title"
      className="guide-hero blockspace text-white"
    >
      <div className="wrap max-w-[1200px] grid items-center gap-9 min-[851px]:grid-cols-2">
        <div className="max-w-xl justify-self-center">
          <p className="flex items-center gap-3 text-sm uppercase tracking-widest font-extrabold">
            <BookOpen aria-hidden />
            Homeowner guide
          </p>
          <h2 id="guide-title">{guide.title}</h2>
          <p className="text-lg">{guide.copy}</p>
          <section
            id="inspection"
            aria-labelledby="inspection-heading"
            className="mt-7 border-t border-white/30 pt-6"
          >
            <h3 id="inspection-heading" className="text-white! text-2xl mb-3">
              Request a Free Inspection
            </h3>
            <p className="max-w-xl mx-auto font-normal">
              Call our office to request a roof inspection. If your adjuster has
              already scheduled a visit, have the date and time handy.
            </p>
            <BrandButton href={site.tel} icon={Phone}>
              {"Call " + site.phone}
            </BrandButton>
            <p className="text-sm text-blue-100">
              Your insurer determines coverage and payment.
            </p>
          </section>
        </div>
        <a
          href={full}
          className="guide-preview block w-full max-w-[440px] justify-self-center rounded-xl"
          aria-label="View full-size guide for homeowners"
          aria-describedby="guide-summary"
        >
          <img
            src={full}
            srcSet={
              asset("/claim-guide-720.webp") + " 720w, " + full + " 1440w"
            }
            sizes="(max-width: 480px) 94vw, 440px"
            width="1440"
            height="1875"
            loading="lazy"
            alt="Infinite Restorations insurance claim flyer"
            className="w-full rounded-xl shadow-brand border-4 border-white"
          />
          {!hideCaption && (
            <span className="flex justify-center items-center gap-2 pt-3 font-bold text-white underline underline-offset-4">
              <Expand size={18} aria-hidden /> View full-size guide
            </span>
          )}
        </a>
        <p className="sr-only" id="guide-summary">
          {guide.summary}
        </p>
      </div>
    </section>
  );
}
