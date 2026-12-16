export const site = {
  home: "https://www.infiniterestorations.com/",
  phone: "(847) 807-8668",
  tel: "tel:+18478078668",
  hours: "Monday–Friday, 9 AM–5 PM · Closed weekends",
  address: "1901 N. Roselle Rd., Schaumburg, IL 60195",
  privacy: import.meta.env.VITE_PRIVACY_URL,
  booking: import.meta.env.VITE_BOOKING_URL,
  turnstile: import.meta.env.VITE_TURNSTILE_SITE_KEY?.trim(),
  endpoint:
    import.meta.env.VITE_FORMSPREE_ENDPOINT ??
    "https://formspree.io/f/mbgrrzzy",
};
