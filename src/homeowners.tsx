import { useState } from "react";
import {
  Info,
  Plus,
  Camera,
  House,
  MapPin,
  Users,
  CalendarDays,
} from "lucide-react";
import { BrandButton } from "./components/BrandButton";

const services = [
  {
    Icon: House,
    title: "Roof inspection",
    text: "We check the shingles, flashing, vents and gutters for visible signs of hail or wind damage.",
  },
  {
    Icon: Camera,
    title: "Photos and estimates",
    text: "We photograph affected areas and describe the work needed in an itemized repair estimate.",
  },
  {
    Icon: Users,
    title: "Adjuster walkthrough",
    text: "When arranged in advance, we can meet your adjuster at the property to point out damage and explain the proposed repairs.",
  },
];
const steps = [
  [
    "Assess the damage",
    "Tell us when you first noticed a problem. We inspect the property and go through the photos with you.",
  ],
  [
    "Review the findings",
    "If you file a claim, share the estimate with your insurer. Let us know when your adjuster plans to visit.",
  ],
  [
    "Choose the repairs",
    "Compare the insurer’s estimate with our repair plan. We explain the materials and costs before you approve the work.",
  ],
  [
    "Restore your home",
    "Your contractor completes the agreed repairs, cleans up and walks through the finished work with you.",
  ],
];

function ClaimTimeline() {
  const [active, setActive] = useState(0);
  return (
    <div className="mt-12 text-center">
      <p className="tag">Our process</p>
      <h3 className="mt-2 mb-7 text-ink text-2xl md:text-3xl">
        From storm damage to restoration
      </h3>
      <ol className="claim-steps" aria-label="Our process">
        {steps.map(([title, text], i) => (
          <li key={title}>
            <button
              type="button"
              aria-expanded={active === i}
              aria-controls={"step-" + i}
              onClick={() => setActive(active === i ? -1 : i)}
            >
              <span className="step-number">0{i + 1}</span>
              {title}
            </button>
            <p id={"step-" + i} hidden={active !== i}>
              {text}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function ClaimGuide() {
  return (
    <section
      id="homeowners"
      aria-labelledby="homeowner-heading"
      className="blockspace mb-12 bg-sky-50/80"
    >
      <div className="wrap max-w-[1200px]">
        <div className="text-center">
          <p className="tag flex justify-center items-center gap-2">
            <MapPin size={19} aria-hidden />
            For Chicagoland homeowners
          </p>
          <h2 id="homeowner-heading" className="mx-auto max-w-3xl">
            Need Help With Your Roof Insurance Claim?
          </h2>
          <p className="mx-auto mb-3 max-w-2xl text-lg text-slate-700">
            If a storm left you with missing shingles or a new leak, we can help
            you document the damage and understand the repair estimate.
          </p>
          <BrandButton href="#inspection" icon={CalendarDays}>
            Request a Free Inspection
          </BrandButton>
        </div>
        <h3 className="tag text-center mt-6 mb-4 font-sans">How We Help</h3>
        <div className="grid md:grid-cols-3 gap-5">
          {services.map(({ Icon, title, text }) => (
            <article
              className="rounded-xl border border-blue-100 bg-white/90 px-6 py-7 shadow-sm text-center"
              key={title}
            >
              <div className="bg-mist rounded-full grid place-items-center size-14 mx-auto mb-4">
                <Icon className="text-dark" size={28} aria-hidden />
              </div>
              <h4 className="font-heading font-bold text-xl text-dark mb-2">
                {title}
              </h4>
              <p className="text-slate-700">{text}</p>
            </article>
          ))}
        </div>
        <ClaimTimeline />
        <details className="claim-info mx-auto mt-8 max-w-4xl rounded-xl bg-white/90 border border-blue-200">
          <summary className="flex items-center cursor-pointer gap-3 p-5 font-heading text-dark text-lg font-bold">
            <Info aria-hidden className="shrink-0" />
            Understanding Insurance Claims
            <Plus aria-hidden className="ml-auto shrink-0" />
          </summary>
          <div className="px-5 pb-6 md:pl-14 text-slate-700">
            <div className="grid gap-4 font-normal">
              <p>
                A claim is a request for your insurer to pay for damage under
                your policy. You report what happened. An insurance adjuster
                reviews the evidence and may visit your home.
              </p>
              <p>
                Your contractor explains the repairs and their cost. Your
                insurer decides which costs the policy covers. Your deductible
                is the part of a covered loss you pay.
              </p>
            </div>
          </div>
        </details>
      </div>
    </section>
  );
}
