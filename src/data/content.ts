export const pending = {
  missing: "78%",
  value: "$7,000+",
  lift: "30%",
  email: "sales@infiniterenovations.com",
};
export const hero = {
  audience: "For Illinois roofing contractors",
  title: "Recover what your roof claim missed.",
  copy: "We compare the carrier estimate with your roofing scope and document eligible work that was left out. Pay only if you recover more.",
};
export const assurances = [
  ["Free audit", "One roofing estimate"],
  ["Xactimate", "Line-by-line review"],
  ["$0 upfront", "No initial service fee"],
  ["No recovery", "No service fee"],
];
export const problem =
  "A carrier estimate may cover the shingles but miss the labor to remove and reinstall flashing. When your crew still has to do the work, that gap can cut into your margin. We check roof height and pitch, ice and water protection, applicable code upgrades, overhead and profit, and detach-and-reset work against the job records. Eligibility depends on the project and policy.";
export const steps = [
  [
    "Send the estimate",
    "Share the carrier estimate, roof measurements, site photos and relevant claim records with our team.",
  ],
  [
    "Prepare the supplement",
    "We compare the scope with your documentation and prepare supported line items in Xactimate.",
  ],
  [
    "Review with the carrier",
    "We help organize responses to carrier questions within the authorized scope of service. The carrier reviews the supplement and determines the outcome.",
  ],
];
export const terms = { original: 20000, extra: 6000, rate: 0.1 };
const fee = terms.extra * terms.rate;
export const breakdown = [
  ["Original claim", terms.original],
  ["Additional recovery", terms.extra],
  ["Service fee", fee],
  ["You retain", terms.extra - fee],
];
export const credibility = [
  "We work from the same measurements, job photos and installation details your crews collect.",
  "We match Xactimate line items to documented work and explain the evidence for each change.",
  "We agree on communication and customer contact boundaries with you before the review.",
];
export const benefits = [
  "Pick a current or past estimate you want a second opinion on.",
  "We’ll arrange to review your records and flag potentially missed items.",
  "Walk through the findings before deciding whether to proceed with a supplement.",
];
export const disclaimer =
  "Review is limited to legitimate, documented claim items. Outcomes vary and no recovery is guaranteed. Services are subject to agreed terms, authorization and applicable licensing limits.";
export const consent =
  "By submitting, you request a call or email from Infinite Restorations about your audit. Please omit homeowner and policy details.";

export const homeownerGuide = {
  title: "Help homeowners understand their storm claim",
  copy: "Use this guide to walk a homeowner through an inspection, the records that document damage and the steps from claim review to restoration.",
  contractor:
    "Reviewing a carrier estimate for your roofing job? Request a free contractor audit below.",
  summary:
    "This Farmers homeowner flyer covers a storm damage inspection, NOAA weather reports, photos, measurements, claim management and restoration of roofs, siding, gutters and windows. It lists Illinois public adjuster and roofer licensing and gives (224) 201-1009 for inspection inquiries.",
};
