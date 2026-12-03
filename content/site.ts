export const site = {
  name: "Rohith Kannan",
  fullName: "S. Rohith Kannan",
  first: "Rohith",
  last: "Kannan",
  heroName: "Rohith Kannan S",
  title: "AI-Native GTM & Full-Stack Product Builder",
  roles: ["AI-Native GTM", "Lead Generation", "Full-Stack Product Builder", "Biotechnologist"],
  city: "Madurai",
  region: "Tamil Nadu, India",
  positioning: "I build AI-native go-to-market engines and ship full-stack health and AI products, with a biotechnologist's rigour.",
  email: "rohithkannan362@gmail.com",
  phone: "+91 80724 93945",
  phoneHref: "tel:+918072493945",
  whatsapp: "https://wa.me/918072493945",
  resume: "/resume.pdf",
  url: "https://rohith-portfolio-lovat-three.vercel.app",
  socials: [
    { label: "GitHub", href: "https://github.com/rohithkannan362-rk" },
    { label: "LinkedIn", href: "https://linkedin.com/in/rohith-kannan-535712288" },
  ],
  about: {
    heading: "Science-trained. *Product-minded.*",
    intro:
      "I run AI-driven B2B outbound at ThoughtSeed, from ICP research and market sizing to AI-agent lead pipelines, cold-email deliverability and multi-step sequences. Alongside, I ship full-stack web and AI products, from hospital tools like Uyiriva to client websites.",
    body: [
      "I'm a B.Tech Biotechnology student at Sethu Institute of Technology. Lab internships in food analysis and clinical diagnostics taught me to be rigorous with data and careful with the people it describes.",
      "On the product side I own the whole loop: React and TypeScript front ends, Firebase and Supabase back ends, LLM features with Gemini and Groq, end-to-end testing with Playwright, and the go-to-market that follows.",
    ],
    focus: ["AI-native GTM & outbound", "B2B lead generation", "Full-stack product engineering", "Health-tech & applied AI"],
  },
  stats: [
    { value: 5, label: "Personal products" },
    { value: 4, label: "Client builds" },
    { value: 13, label: "Market segments sized" },
  ],
} as const;

export type Site = typeof site;
