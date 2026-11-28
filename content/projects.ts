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
  tint: string; // pastel used for the hover glow and case-study accents
  challenge: string;
  process: string[];
  outcome: string;
};

export const projects: Project[] = [
  {
    slug: "elvara",
    title: "ELVARA",
    kind: "Material innovation showroom",
    role: "Concept, research & build",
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
    slug: "nutritamil",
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
    title: "Adolescent Health",
    kind: "Clinical management platform",
    role: "Sole technical founder",
    year: "2026",
    summary:
      "A hospital-facing platform with 26 features across 7 clinical modules, using AI for risk prediction and nutrition guidance.",
    tools: ["React", "Firebase", "Firestore", "Groq AI"],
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
      "Integrated Groq for risk prediction and personalised nutrition guidance.",
    ],
    outcome:
      "A complete product taken from concept to an AI-integrated platform, built solo.",
  },
  {
    slug: "oliva",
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
    slug: "fitzone",
    title: "FITZONE",
    kind: "Membership platform",
    role: "Full-stack engineer",
    year: "2026",
    summary:
      "Membership, packages and payments for a gym, secured with Supabase Auth and Postgres row-level security.",
    tools: ["React", "TypeScript", "Supabase", "PostgreSQL", "RLS", "Framer Motion"],
    live: "https://fit-zone-7d3n.vercel.app",
    cover: "/media/fitzone-1.jpg",
    media: ["/media/fitzone-2.jpg", "/media/fitzone-3.jpg"],
    mobile: "/media/fitzone-mobile.jpg",
    tint: "#D4E6F1",
    challenge:
      "Members needed to browse packages, buy and renew memberships, and pay by UPI, while staff needed full control without exposing anyone else's data.",
    process: [
      "Modelled members, packages and payments in PostgreSQL with row-level security and role-based access.",
      "Built a manual UPI payment-verification workflow that fits how small gyms actually take money.",
      "Gave admins one dashboard for complete operational control.",
    ],
    outcome:
      "A secure, typed, full-stack platform where members manage their own plans and owners see everything in one place.",
  },
  {
    slug: "myco-larvae",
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
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
export const nextProject = (slug: string) => {
  const i = projects.findIndex((p) => p.slug === slug);
  return projects[(i + 1) % projects.length];
};
