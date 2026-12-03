export type Role = {
  id: string;
  role: string;
  company: string;
  location: string;
  period: string;
  summary: string;
  caseTitle?: string;
  challenge?: string;
  built: { title: string; text: string }[];
  impact?: { value: string; label: string }[];
  stack: string[];
  tags: string[];
};

export const experience: Role[] = [
  {
    id: "thoughtseed",
    role: "AI-Native GTM & Lead Generation",
    company: "ThoughtSeed Private Limited",
    location: "Remote · Bengaluru",
    period: "Oct 2026 – Present",
    summary:
      "I run AI-driven B2B outbound for Ecoled Europe, a French LED-lighting manufacturer, from defining who to target to getting the first reply. I've built AI-agent lead pipelines, cold-email infrastructure and multi-step campaigns that can grow to 40,000 leads.",
    caseTitle: "An AI-native outbound engine for a European B2B brand",
    challenge:
      "A French LED-lighting manufacturer with 3,400+ products wanted to reach the right buyers across France. They had no lead database and no outbound system, and the budget for paid data was limited.",
    built: [
      {
        title: "Targeting",
        text: "Defined the Tier-1 customer profile from the French business register: electrical contractors, 10–199 staff, Île-de-France, 3,285 companies. Sized 12 more segments covering 70,000+ companies.",
      },
      {
        title: "AI lead pipeline",
        text: "An AI-agent workflow that collects and enriches 200 decision-maker contacts every working day (company, role, email, phone, LinkedIn) into one master database, with built-in data-quality checks.",
      },
      {
        title: "Email infrastructure",
        text: "Set up lemlist with SPF, DKIM and DMARC authentication, an 8-week mailbox warm-up plan and a capacity model of about 108,000 sends.",
      },
      {
        title: "Campaigns",
        text: "Multi-step email and LinkedIn sequences, first-touch copy frameworks and a reply-handling playbook, packaged as reusable AI workflows.",
      },
      {
        title: "Messaging",
        text: "Turned a 262-page technical catalogue into simple value propositions for contractors, facility managers and wholesalers.",
      },
    ],
    impact: [
      { value: "200", label: "Leads collected and enriched per day" },
      { value: "70K+", label: "Companies mapped across 13 segments" },
      { value: "~200K", label: "Paid data credits avoided" },
      { value: "40K", label: "Lead capacity the pipeline is built for" },
    ],
    stack: ["lemlist", "AI agents (Claude, Kimi)", "Prompt engineering", "Google Sheets", "Excel", "SPF / DKIM / DMARC"],
    tags: ["GTM Engineering", "Lead Generation", "Outbound", "AI Automation", "B2B"],
  },
  {
    id: "freelance",
    role: "Freelance Web Developer",
    company: "Independent",
    location: "Madurai, Tamil Nadu",
    period: "2026",
    summary:
      "Design and build cinematic, scroll-driven websites for clients, from WebGL product showrooms to studio sites, shipped on Vercel.",
    built: [
      {
        title: "ELVARA",
        text: "A scroll-driven 3D WebGL showroom (React Three Fiber, Three.js, GSAP, Lenis) for a compostable food-packaging film made from agricultural waste that changes colour as food spoils.",
      },
      {
        title: "ARSH Construction",
        text: "A cinematic website for an architecture and design-build firm (est. 2005), with a 180-frame scroll-driven construction time-lapse, a project film reel and a portfolio gallery using GSAP ScrollTrigger and Lenis.",
      },
      {
        title: "Developer portfolio",
        text: "A WebGL portfolio with a Three.js particle sculpture, an adaptive 1080p / 1440p / 4K hero video and scroll-driven animation.",
      },
    ],
    stack: ["React Three Fiber", "Three.js", "GSAP ScrollTrigger", "Lenis", "Vercel"],
    tags: ["Client work", "WebGL", "Scroll storytelling"],
  },
];
