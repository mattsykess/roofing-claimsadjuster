type WordPress = {
  assets: string;
  urls: Record<string, string>;
  path: string;
  phone: string;
  hours: string;
  address: string;
  privacy: string;
  booking: string;
  endpoint: string;
};
export const wp = (
  globalThis as typeof globalThis & { infiniteClaims?: WordPress }
).infiniteClaims;
export const asset = (path: string) => (wp?.assets ?? "") + path;
export const pageUrl = (path: string) => wp?.urls[path] ?? path;
const phone = wp?.phone || "(847) 807-8668";
const digits = phone.replace(/\D/g, "");
export const site = {
  phone,
  tel: "tel:+" + (digits.length === 10 ? "1" : "") + digits,
  hours: wp?.hours || "Monday–Friday, 9 AM–5 PM · Closed weekends",
  address: wp?.address || "1901 N. Roselle Rd., Schaumburg, IL 60195",
  privacy: wp?.privacy ?? import.meta.env.VITE_PRIVACY_URL,
  booking: wp?.booking ?? import.meta.env.VITE_BOOKING_URL,
  turnstile: wp ? "" : import.meta.env.VITE_TURNSTILE_SITE_KEY?.trim(),
  endpoint:
    wp?.endpoint ??
    import.meta.env.VITE_FORMSPREE_ENDPOINT ??
    "https://formspree.io/f/mbgrrzzy",
};

export const auditUrl = () => pageUrl("/contractors/") + "#claim-audit";
