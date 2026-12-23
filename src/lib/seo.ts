import { services, type ServiceId } from "./services";
import { site } from "./site";

/** Search-facing address and title for each service page. */
const search: Record<ServiceId, { slug: string; title: string }> = {
  web: { slug: "website-development", title: "Website Development Services" },
  mobile: { slug: "mobile-app-development", title: "Mobile App Development (Android & iOS)" },
  automation: { slug: "ai-automation", title: "AI Automation Services for Business" },
  chatbots: { slug: "ai-chatbot-development", title: "WhatsApp & Website AI Chatbot Development" },
  crm: { slug: "crm-development", title: "Custom CRM Development & Business Software" },
  marketing: { slug: "digital-marketing", title: "Digital Marketing, SEO & Google Ads" },
  social: { slug: "social-media-management", title: "Social Media Management Services" },
};

export const servicePages = services.map((service) => ({ ...service, ...search[service.id], path: `/services/${search[service.id].slug}` }));

export const homeTitle = `Website, App & AI Automation Agency | ${site.name}`;

export const ogImage = { url: "/opengraph-image", width: 1200, height: 630, alt: `${site.name}: ${site.tagline}` };

export const organizationId = `${site.url}/#organization`;

const hasNumber = /^\d{10,15}$/.test(site.whatsapp);

export const organization = {
  "@type": "ProfessionalService",
  "@id": organizationId,
  name: site.name,
  alternateName: ["BTW", "Beyond The Web"],
  url: site.url,
  logo: `${site.url}/logo.png`,
  image: `${site.url}/opengraph-image`,
  slogan: site.tagline,
  description: site.description,
  ...(hasNumber && { telephone: `+${site.whatsapp}` }),
  sameAs: Object.values(site.socials).filter(Boolean),
};

/** Serialised so that no value can close the script tag early. */
export const jsonLd = (graph: object[]) => JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
