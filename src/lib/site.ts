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
  /** Paste the full profile addresses here to make the icons clickable. WhatsApp uses the number above. */
  socials: { Instagram: "", LinkedIn: "", X: "" } as Record<string, string>,
};

export const nav = [
  { label: "Home", href: "#home" },
  { label: "Services", href: "#services" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
];
