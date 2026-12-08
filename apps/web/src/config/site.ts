export const siteConfig = {
  name: "Notify",
  tagline: "Every memo. Right on time.",
  description:
    "Notify delivers institution memos straight to the right people's phones: targeted by role and department, with instant push alerts.",
  // Replace with the real store and portal links at launch.
  links: {
    download: "/#download",
    adminPortal: "#",
    contactEmail: "mailto:hello@example.com",
  },
} as const;

export const navItems = [
  { label: "Features", href: "/#features" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "Who it's for", href: "/#roles" },
  { label: "FAQ", href: "/#faq" },
  { label: "How it's built", href: "/how-its-built" },
] as const;
