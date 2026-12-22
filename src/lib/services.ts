export type ServiceId = "web" | "mobile" | "automation" | "chatbots" | "crm" | "marketing" | "social";

export type Service = {
  id: ServiceId;
  number: string;
  title: string;
  short: string;
  kicker: string;
  description: string;
  detail: string;
  capabilities: string[];
  message: string;
  cta: string;
};

export const services: Service[] = [
  {
    id: "web",
    number: "01",
    title: "Website Development",
    short: "Websites",
    kicker: "Fast. Precise. Unmistakably yours.",
    description:
      "Websites that do more than exist. We design and engineer fast, search-friendly experiences that turn attention into enquiries.",
    detail:
      "We start with what your visitor needs to decide, then shape structure, design and code around it. You get a responsive build with clean SEO foundations and content you can grow.",
    capabilities: ["Business websites", "E-commerce websites", "Custom web applications", "Landing pages", "Next.js development"],
    message: "Hi BeyondTheWeb! I am interested in website development.",
    cta: "Enquire about websites",
  },
  {
    id: "mobile",
    number: "02",
    title: "Mobile Application Development",
    short: "Applications",
    kicker: "Your business, in their pocket.",
    description:
      "Mobile products that feel natural on every device, from a focused first release to a platform your customers return to daily.",
    detail:
      "We map the core journeys first, prototype them, then build and test on real devices. Cross-platform where it saves you time and money, native where the experience demands it.",
    capabilities: ["Android applications", "iOS applications", "Cross-platform applications", "Custom mobile solutions"],
    message: "Hi BeyondTheWeb! I would like to develop a mobile application.",
    cta: "Enquire about apps",
  },
  {
    id: "automation",
    number: "03",
    title: "AI Automation",
    short: "AI Automation",
    kicker: "Let the busywork run itself.",
    description:
      "We connect your tools and put AI to work on repetitive processes, so your team can spend its time on decisions that matter.",
    detail:
      "We audit how work moves today, pick the steps worth automating and build workflows with clear hand-offs to people wherever judgement is needed.",
    capabilities: ["AI-powered workflows", "Business process automation", "AI agents", "Intelligent integrations"],
    message: "Hi BeyondTheWeb! I am interested in AI automation solutions.",
    cta: "Enquire about automation",
  },
  {
    id: "chatbots",
    number: "04",
    title: "AI Chatbots",
    short: "Chatbots",
    kicker: "Answers at any hour.",
    description:
      "Conversational assistants that greet, answer and qualify on WhatsApp and your website, then hand over to your team when it counts.",
    detail:
      "Each assistant is shaped around your services, tone and most common questions, with a clear route to a real person and a record of every lead it captures.",
    capabilities: ["WhatsApp chatbots", "Website chatbots", "Customer support automation", "Lead generation chatbots"],
    message: "Hi BeyondTheWeb! I am interested in an AI chatbot for my business.",
    cta: "Enquire about chatbots",
  },
  {
    id: "crm",
    number: "05",
    title: "CRM & Business Solutions",
    short: "CRM Solutions",
    kicker: "One clear view of your business.",
    description:
      "Custom systems for leads, bookings and daily operations, built around the way you actually work instead of the other way round.",
    detail:
      "We model your pipeline, roles and approvals, then replace scattered spreadsheets and chats with one dependable system your team will want to use.",
    capabilities: ["Custom CRM systems", "Business management software", "Booking management", "Workflow management"],
    message: "Hi BeyondTheWeb! I am interested in a CRM or business management solution.",
    cta: "Enquire about CRM",
  },
  {
    id: "marketing",
    number: "06",
    title: "Digital Marketing",
    short: "Digital Marketing",
    kicker: "Be found by the right people.",
    description:
      "Search, ads and content working together to bring relevant visitors to your business and give them a reason to get in touch.",
    detail:
      "We agree what a good lead looks like, set up honest tracking, then improve campaigns and content based on what the data really shows.",
    capabilities: ["Search engine optimisation", "Google Ads", "Performance marketing", "Content strategy"],
    message: "Hi BeyondTheWeb! I would like to discuss digital marketing services.",
    cta: "Enquire about marketing",
  },
  {
    id: "social",
    number: "07",
    title: "Social Media Management",
    short: "Social Media",
    kicker: "Show up with intent.",
    description:
      "A consistent, recognisable presence on Instagram and Facebook, with creative that sounds like your brand and nobody else's.",
    detail:
      "We plan themes and a calendar, produce the creative, publish on schedule and review with you what resonated and what to try next.",
    capabilities: ["Instagram management", "Facebook management", "Creative content", "Social media strategy"],
    message: "Hi BeyondTheWeb! I would like to discuss social media management.",
    cta: "Enquire about social",
  },
];
