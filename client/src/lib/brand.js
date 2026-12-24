export const brand = {
  name: "Ink & Oath",
  tagline: "Custom tattoo art, drawn by hand.",
  description:
    "Custom tattoo artist in the United States. Browse the portfolio, chat live, and book your consultation or session online.",
  // Navbar logo: Ink  &  Oath
  logo: { first: "Ink", mark: "&", last: "Oath" },
};

export const SITE_URL =
  import.meta.env.VITE_SITE_URL ||
  (typeof window !== "undefined" ? window.location.origin : "");
