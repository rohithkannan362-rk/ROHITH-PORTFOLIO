export type Project = {
  slug: string;
  title: string;
  kind: string;
  role: string;
  year: string;
  summary: string;
  tools: string[];
  live?: string;
  cover: string;
  media: string[];
  mobile?: string;
  /** personal product, or client work built as a freelancer */
  category: "personal" | "freelance";
  /** the client, for freelance work */
  client?: string;
  tint: string; // pastel used for the hover glow and case-study accents
  challenge: string;
  process: string[];
  outcome: string;
};

export const projects: Project[] = [
  {
    slug: "uyiriva",
    category: "personal",
    title: "Uyiriva",
    kind: "Hospital AMR surveillance",
    role: "Founder & full-stack engineer",
    year: "2026",
    summary:
      "Turns the culture and sensitivity reports a hospital lab already produces into a live picture of antibiotic resistance: which drugs still work, where resistance is worst, and what to prescribe first.",
    tools: ["Python analytics engine", "React", "TypeScript", "CLSI M39 / WHO GLASS", "LLM assistant", "Vercel"],
    live: "https://uyiriva-amr.vercel.app",
    cover: "/media/uyiriva-cover.jpg",
    media: ["/media/uyiriva-2.jpg", "/media/uyiriva-3.jpg"],
    mobile: "/media/uyiriva-mobile.jpg",
    tint: "#CFE8E0",
    challenge:
      "Hospital labs report every culture for one patient and then the data is forgotten. Building a local antibiogram by hand takes microbiologists days, so doctors often choose antibiotics from habit instead of local evidence, and rising resistance is spotted late.",
    process: [
      "Built an upload-clean-analyse pipeline: labs export Excel or CSV, the app normalises names, drops \"no growth\" reports and counts each patient's organism once, following CLSI M39.",
      "Wrote a Python engine for resistance rates, significance tests, monthly trends and 6-month forecasts, checked by 65 automated tests.",
      "Designed 13 pages for every role: an overview of the six WHO priority resistance types against India's national data, a colour-coded antibiogram and heatmap, ward and ICU hotspots, testing patterns and automatic alerts with an e-mail digest.",
      "Added stewardship tools: a plain-English \"Ask Uyiriva\" assistant, an empiric guide ranked by WHO AWaRe group, and a phone-sized bedside card with the top three antibiotics.",
      "Shipped PDF and Excel reports plus a WHO GLASS export, grounded in CLSI M39, WHO GLASS, AWaRe, the WHO priority pathogen list, EUCAST and Magiorakos.",
    ],
    outcome:
      "Routine lab data becomes timely local evidence in seconds instead of days, helping doctors, microbiologists, infection-control and stewardship teams make better antibiotic choices. Live on phone and desktop and tested on synthetic and real hospital data.",
  },
  {
    slug: "nutritamil",
    category: "personal",
    title: "NutriTamil AI",
    kind: "AI nutrition coach",
    role: "Founder & CTO",
    year: "2026",
    summary:
      "A Tamil-first health coach that understands idli, dosa and Siddha recipes, built on React, Firebase and Gemini.",
    tools: ["React", "Vite", "Firebase Auth / Firestore / Storage", "Gemini API"],
    live: "https://nutri-ai-lemon.vercel.app",
    cover: "/media/nutritamil-1.jpg",
    media: ["/media/nutritamil-2.jpg", "/media/nutritamil-3.jpg"],
    mobile: "/media/nutritamil-mobile.jpg",
    tint: "#F4E7C5",
    challenge:
      "Nutrition apps are built around Western meal plans and English. People in Tamil Nadu eat differently, and many would rather be coached in Tamil.",
    process: [
      "Started NutriTamil as a Naan Mudhalvan hackathon project and kept going.",
      "Designed a three-pillar wellness framework (nutrition, lifestyle, movement) that adapts to the user's health conditions, rooted in Tamil Siddha nutrition philosophy.",
      "Architected the app on React, Vite and Firebase with Gemini, and engineered a 7-day response cache that cut redundant API calls and recurring quota failures.",
      "Modelled a four-tier business: Free, Pro, Family and Corporate, with unit economics and break-even projections.",
    ],
    outcome:
      "A bilingual coach for meal tracking, diet plans, medicines, lab reports, symptoms and diabetes-reversal progress, with recipes that fit local eating habits.",
  },
  {
    slug: "adolescent-health",
    category: "personal",
    title: "Adolescent Health 360",
    kind: "AI clinical screening platform",
    role: "Sole technical founder",
    year: "2026",
    summary:
      "Adolescent health screening, risk assessment and referral management across Tamil Nadu, with portals for clinicians, guardians, teens and administrators.",
    tools: ["React", "Firebase Cloud Functions", "Firestore", "Groq LLM", "Recharts", "Tailwind CSS"],
    live: "https://adolescent-health-ai-lgwf.vercel.app",
    cover: "/media/adolescent-health-1.jpg",
    media: ["/media/adolescent-health-2.jpg", "/media/adolescent-health-3.jpg"],
    mobile: "/media/adolescent-health-mobile.jpg",
    tint: "#F2D6D9",
    challenge:
      "Adolescent health screening is spread across paper forms and disconnected tools, so risk patterns surface late.",
    process: [
      "Mapped the clinical workflow into seven modules: screening, risk classification, well-being tracking, nutrition and more.",
      "Built 26 features in a single React front end backed by Firebase and Firestore.",
      "Enforced role-based access with Firebase custom claims and Firestore security rules across the four portals.",
      "Added a population-level analytics dashboard with Groq-powered insights for risk prediction and nutrition guidance.",
    ],
    outcome:
      "A complete product taken from concept to an AI-integrated platform, built solo.",
  },
  {
    slug: "myco-larvae",
    category: "personal",
    title: "Myco-Larvae",
    kind: "Hybrid waste converter",
    role: "Research & system design lead",
    year: "2025",
    summary:
      "Black soldier fly larvae, fungi and IoT sensors working together to turn organic waste into feed and compost.",
    tools: ["Bioconversion", "Mycology", "IoT sensing", "Pitching"],
    cover: "/media/myco-larvae-1.svg",
    media: [],
    tint: "#F4E7C5",
    challenge:
      "Organic waste is usually landfilled or burned, even though it is a feedstock for animal feed and compost.",
    process: [
      "Led the literature review on black soldier fly larvae and fungal bioconversion.",
      "Designed a hybrid system where IoT sensors monitor the conditions both organisms need.",
      "Built and delivered the pitch presentation.",
    ],
    outcome: "Selected for the MSME Idea Hackathon.",
  },
  {
    slug: "oliva",
    category: "personal",
    title: "OLIVA",
    kind: "Gym management SaaS",
    role: "Co-founder & engineer",
    year: "2026",
    summary:
      "A multi-tenant platform for independent gyms with separate worlds for owners, trainers and members.",
    tools: ["React", "Firebase", "Node.js", "Tailwind CSS"],
    live: "https://gymapp-two-kohl.vercel.app",
    cover: "/media/oliva-1.jpg",
    media: ["/media/oliva-mobile.jpg"],
    tint: "#DCD5F2",
    challenge:
      "Independent gyms in Madurai run on notebooks, spreadsheets and WhatsApp, which costs owners hours every week.",
    process: [
      "Designed an Owner / Trainer / Member role architecture with a dashboard for each.",
      "Built member management, subscription billing, workout and diet planning, attendance tracking and real-time chat.",
      "Led brand identity and go-to-market, writing outreach scripts and marketing collateral for local gyms.",
    ],
    outcome:
      "A working SaaS ecosystem aimed at 400+ independent gyms, run under a signed 50/50 co-founder partnership.",
  },
  {
    slug: "elvara",
    category: "freelance",
    client: "ELVARA",
    title: "ELVARA",
    kind: "Material innovation showroom",
    role: "Freelance developer · client build",
    year: "2026",
    summary:
      "A compostable food film made from agricultural waste that changes colour as food spoils, presented as a scroll-driven, interactive showroom.",
    tools: ["Biomaterials research", "WebGL", "Scroll storytelling", "Data visualisation"],
    live: "https://elvara007.vercel.app/",
    cover: "/media/elvara-1.jpg",
    media: ["/media/elvara-2.jpg", "/media/elvara-3.jpg"],
    mobile: "/media/elvara-mobile.jpg",
    tint: "#CFE3D6",
    challenge:
      "Plastic packaging protects food for days and then outlives it by centuries, while failing to tell anyone when the food inside has actually turned. Explaining a three-layer biopolymer with a pH-responsive indicator to brands and investors usually takes a lab visit.",
    process: [
      "Framed the material around two jobs: return to the soil in about 90 days, and signal freshness with a natural anthocyanin indicator that shifts from purple to green as spoilage amines raise the pH.",
      "Grounded the story in India-specific data: plastic packaging waste, supply-chain food loss and the ban on single-use plastics under 120 µm.",
      "Built the showroom as a sequence of hands-on moments: a 90-day versus five-century decomposition clock, a film you can drag and ripple, and a freshness strip you can slide through 72 hours.",
    ],
    outcome:
      "A showroom that lets a visitor understand the lignin-cellulose film, its indicator layer and its closed loop from agro-waste back to soil in a few minutes, without a lab.",
  },
  {
    slug: "fitzone",
    category: "freelance",
    client: "FitZone gym",
    title: "FitZone",
    kind: "Gym management & payments platform",
    role: "Freelance developer · client build",
    year: "2026",
    summary:
      "Member and admin portals, a full payment flow and automated fee reminders for a gym, built on Supabase and covered by 12 Playwright test suites.",
    tools: ["React", "TypeScript", "Supabase Edge Functions", "PostgreSQL", "Tailwind CSS", "Playwright"],
    live: "https://fit-zone-7d3n.vercel.app",
    cover: "/media/fitzone-1.jpg",
    media: ["/media/fitzone-2.jpg", "/media/fitzone-3.jpg"],
    mobile: "/media/fitzone-mobile.jpg",
    tint: "#D4E6F1",
    challenge:
      "Members needed to browse packages, buy and renew memberships, and pay by UPI, while staff needed full control without exposing anyone else's data.",
    process: [
      "Built member and admin portals with Supabase Auth (including OAuth), role-based routing and profile storage, backed by 11 versioned SQL migrations.",
      "Implemented the payment flow: order creation, webhook handling, an atomic payment-success transaction and manual UPI verification, plus PDF receipts with jsPDF.",
      "Wrote an automated fee-reminder engine on Supabase Edge Functions.",
      "Wrote 12 Playwright end-to-end suites (auth, payments, admin verification, mobile, edge cases) and fixed production deep-link routing on Vercel.",
    ],
    outcome:
      "A secure, typed, full-stack platform where members manage their own plans and owners see everything in one place.",
  },
  {
    slug: "arsh-construction",
    category: "freelance",
    client: "ARSH Construction, Madurai",
    title: "ARSH Construction",
    kind: "Architecture & design-build website",
    role: "Freelance developer · client build",
    year: "2026",
    summary:
      "A cinematic website for an architecture and design-build firm founded in 2005, told as a building rising from bare ground to a finished home.",
    tools: ["GSAP ScrollTrigger", "Lenis", "Scroll-driven frames", "Responsive design", "Vercel"],
    live: "https://construction-mu-ashen.vercel.app/",
    cover: "/media/arsh-construction-1.jpg",
    media: ["/media/arsh-construction-2.jpg"],
    mobile: "/media/arsh-construction-mobile.jpg",
    tint: "#EBD9B8",
    challenge:
      "A Madurai firm with 20 years, 250+ projects and three design awards needed a site that felt as considered as its buildings, and that explained its process to families and institutions choosing a builder.",
    process: [
      "Structured the story in four chapters (the ground, the frame, the envelope, the life), each tied to a stage of the firm's process.",
      "Built a 180-frame scroll-driven construction time-lapse with a live \"site log\" day counter, plus a project film reel and a portfolio gallery, using GSAP ScrollTrigger and Lenis.",
      "Laid out services, team and contact details so a visitor can go from first impression to \"Start a project\" in a few scrolls, on phone and desktop.",
    ],
    outcome:
      "A fast, cinematic site, deployed on Vercel, that shows the firm's work and track record and turns visitors into project enquiries.",
  },
  {
    slug: "mathesh-portfolio",
    category: "freelance",
    client: "Matheshwaran A S",
    title: "Developer Portfolio",
    kind: "WebGL portfolio for a full-stack developer",
    role: "Freelance developer · client build",
    year: "2026",
    summary:
      "A dark, cinematic portfolio for a full-stack and AI product engineer, with a Three.js particle sculpture, an adaptive hero video and scroll-driven animation.",
    tools: ["Three.js", "React Three Fiber", "GSAP", "Adaptive video", "Vercel"],
    live: "https://mathesh-portfolio-gold.vercel.app",
    cover: "/media/mathesh-portfolio-1.jpg",
    media: ["/media/mathesh-portfolio-2.jpg"],
    mobile: "/media/mathesh-portfolio-mobile.jpg",
    tint: "#D9D2C2",
    challenge:
      "A computer-science student looking for SDE roles needed a portfolio that stood out to recruiters in the first few seconds, while still presenting projects, skills and experience clearly.",
    process: [
      "Opened with a full-screen hero video that serves 1080p, 1440p or 4K depending on the screen.",
      "Built a Three.js particle sculpture and scroll-driven sections for about, skills, projects and journey.",
      "Kept the content scannable for recruiters: live-project, internship and CGPA highlights, a skills wall and a one-click résumé.",
    ],
    outcome:
      "A memorable, recruiter-ready portfolio shipped on Vercel that works on phone and desktop.",
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
export const personalProjects = projects.filter((p) => p.category === "personal");
export const freelanceProjects = projects.filter((p) => p.category === "freelance");
/** the next project in the same group, so personal and client work stay separate */
export const nextProject = (slug: string) => {
  const p = getProject(slug);
  const list = p?.category === "freelance" ? freelanceProjects : personalProjects;
  const i = list.findIndex((x) => x.slug === slug);
  return list[(i + 1) % list.length];
};
