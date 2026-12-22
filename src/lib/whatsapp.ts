import { site } from "./site";

export const messages = {
  general: "Hi BeyondTheWeb! I have an idea I would like to discuss.",
  contact: "Hi BeyondTheWeb! I would like to talk about my next big idea.",
};

export function whatsappUrl(message: string = messages.general): string {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
}
