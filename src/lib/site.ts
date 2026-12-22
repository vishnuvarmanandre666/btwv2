export const site = {
  name: "BeyondTheWeb",
  short: "BTW.",
  url: "https://beyondtheweb.in",
  domain: "beyondtheweb.in",
  tagline: "Beyond Websites. Beyond Possibilities.",
  positioning: "Digital Innovation & Technology Agency",
  description:
    "BeyondTheWeb (BTW.) is a digital innovation and technology agency building websites, mobile apps, AI automation, chatbots, CRM systems and digital marketing that move businesses forward.",
  /** Set NEXT_PUBLIC_WHATSAPP_NUMBER in .env.local (see .env.example). */
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "91XXXXXXXXXX",
  /** Add real company profiles here; the footer shows them automatically. */
  socials: [] as { label: string; href: string }[],
};

export const nav = [
  { label: "Home", href: "#home" },
  { label: "Services", href: "#services" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
];
