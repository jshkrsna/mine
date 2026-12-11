// Site-wide settings. Fill in the real links before deploying.
export const site = {
  name: "Joshua Kresna",
  handle: "jshkrsna",
  description:
    "Joshua Kresna — transforming complex challenges into elegant digital solutions. Full-stack web, AI integration and CI/CD.",
  email: "jskresna@outlook.com",
  contactUrl: "mailto:jskresna@outlook.com",
  // TODO: replace "#" with your social profile URLs.
  socials: [
    {
      label: "Instagram",
      href: "https://www.instagram.com/jshkrsna_?jplx=MXh0YmhhbGJhZjEyMg==",
    },
    { label: "Bluesky", href: "#" },
    { label: "Twitter", href: "#" },
  ],
} as const;

export const navLinks = [
  { href: "/", label: "Home" },
  { href: "/projects", label: "Projects" },
  { href: "/about", label: "Journey" },
  { href: "/others", label: "Others" },
] as const;
