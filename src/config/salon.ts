/**
 * Everything the owner may want to change lives here and in src/content/.
 * What still needs the owner's word is listed in README.md.
 */
export const salon = {
  name: "Hair Point",
  nameHindi: "हेयर पॉइंट",

  /**
   * DEMO SWITCH. While true, "Send on WhatsApp" only shows the finished message
   * and every page asks search engines not to index it. Set to false at launch.
   */
  demo: true,

  /** Country code and number, digits only. Needs the owner's confirmation. */
  whatsapp: "919811332955",
  phones: [
    { label: "+91 98113 32955", tel: "+919811332955" },
    { label: "+91 98732 16878", tel: "+919873216878" },
  ],

  address: {
    /** Each part stays on one line in the large address. */
    lines: ["D-30, Bhatia Chowk,", "Kamla Nagar"],
    street: "D-30, Bhatia Chowk, Kamla Nagar",
    city: "New Delhi",
    postcode: "110007",
  },

  /** 24-hour clock, India time. The last bookable slot starts an hour before closing. */
  hours: { open: 9, close: 23, label: "9 AM to 11 PM", confirmed: false },
  /** Days ahead shown in the booking form, today included. */
  bookingDays: 10,
  /** Weekdays that usually have the most free slots, marked green in the booking form. 0 is Sunday. A sample until the owner confirms it. */
  freeDays: { weekdays: [1, 2, 3], confirmed: false },

  links: {
    instagram: "https://www.instagram.com/hair_point_kamla_nagar/",
    directions: "https://www.google.com/maps/search/?api=1&query=Hair+Point+D-30+Bhatia+Chowk+Kamla+Nagar+Delhi+110007",
    reviews: "https://www.google.com/search?q=hair+point+kamla+nagar+reviews",
  },

  /** Checked by hand on Google. Re-check before launch, then set confirmed to true. */
  google: { rating: "4.3", reviews: 311, confirmed: false },
} as const;

/** Public address of the site. Set NEXT_PUBLIC_SITE_URL when a domain exists. */
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
