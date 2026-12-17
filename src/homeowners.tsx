import {
  Camera,
  House,
  MapPin,
  Users,
  CalendarDays,
  Phone,
} from "lucide-react";
import { BrandButton } from "./components/BrandButton";
import { site } from "./config/site";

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
export function ClaimGuide() {
  return (
    <section
      id="homeowners"
      aria-labelledby="homeowner-heading"
      className="wrap blockspace"
    >
      <div className="grid items-center gap-8 lg:grid-cols-2">
        <div>
          <p className="tag flex items-center gap-2">
            <MapPin size={20} aria-hidden />
            For Chicagoland homeowners
          </p>
          <h2 id="homeowner-heading">
            Need Help With Your Roof Insurance Claim?
          </h2>
          <p className="max-w-xl text-lg md:text-xl">
            If a storm left you with missing shingles or a new leak, we can help
            you document the damage and understand the repair estimate.
          </p>
          <BrandButton href="#inspection" icon={CalendarDays}>
            Request a Free Inspection
          </BrandButton>
        </div>
        <div className="panel p-7">
          <h2>Understanding Insurance Claims</h2>
          <div className="grid gap-4 font-normal">
            <p>
              A claim is a request for your insurer to pay for damage under your
              policy. You report what happened. An insurance adjuster reviews
              the evidence and may visit your home.
            </p>
            <p>
              Your contractor explains the repairs and their cost. Your insurer
              decides which costs the policy covers. Your deductible is the part
              of a covered loss you pay.
            </p>
          </div>
        </div>
      </div>
      <div className="grid lg:grid-cols-2 gap-9 mt-10 border-t border-dark/25 pt-9">
        <div>
          <h2>How We Help</h2>
          {services.map(({ Icon, title, text }) => (
            <div className="flex gap-4 mt-6" key={title}>
              <Icon className="text-dark shrink-0" size={30} aria-hidden />
              <div>
                <h3 className="mb-2">{title}</h3>
                <p>{text}</p>
              </div>
            </div>
          ))}
        </div>
        <div>
          <p className="tag">Our process</p>
          <h2>From storm damage to restoration</h2>
          <ol className="grid gap-5">
            {steps.map(([title, text], i) => (
              <li key={title} className="flex gap-4">
                <span className="text-white bg-dark rounded-full size-9 flex items-center justify-center shrink-0 font-bold">
                  {i + 1}
                </span>
                <div>
                  <h3 className="mb-1">{title}</h3>
                  <p>{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
export function Inspection() {
  return (
    <section id="inspection" className="panel p-7">
      <h2>Request a Free Inspection</h2>
      <p className="max-w-xl mx-auto font-normal">
        Call our office to request a roof inspection. If your adjuster has
        already scheduled a visit, have the date and time handy.
      </p>
      <BrandButton href={site.tel} icon={Phone}>
        {"Call " + site.phone}
      </BrandButton>
      <p className="text-sm mt-2">
        Your insurer determines coverage and payment.
      </p>
    </section>
  );
}
