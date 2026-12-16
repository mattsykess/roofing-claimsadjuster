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
  socials: [
    "https://www.facebook.com/infiniterestorationsinc/",
    "https://www.instagram.com/infiniterenovations",
    "https://www.google.com/maps/place/Infinite+Renovations/@42.0669311,-88.085152,14.76z/data=!4m16!1m9!3m8!1s0x880f0d5fcdbee935:0x6c18d3ab39e95b7b!2sInfinite+Renovations!8m2!3d42.0619798!4d-88.0782437!9m1!1b1!16s%2Fg%2F11gxjy0qsn!3m5!1s0x880f0d5fcdbee935:0x6c18d3ab39e95b7b!8m2!3d42.0619798!4d-88.0782437!16s%2Fg%2F11gxjy0qsn",
    "https://www.yelp.com/biz/infinite-renovations-schaumburg-4",
  ],
};
